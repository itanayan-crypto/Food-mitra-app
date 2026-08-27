import prisma from "../config/prisma.js";

// ==========================================
// MitraAI — open-ended FoodMitra chatbot service.
//
// Answers ANYTHING the user asks about the app by handing the message to
// an LLM with a small set of tools that pull *real* data out of Postgres
// (menus, restaurants, coupons, orders) instead of guessing. Nothing about
// what the user can ask is hardcoded.
//
// Provider strategy: Gemini is primary. If Gemini isn't configured, or the
// call fails for any reason (network, quota, bad response), it falls back
// to Grok (xAI) automatically — the caller never sees the difference.
// ==========================================

const GEMINI_MODEL = process.env.GEMINI_CHAT_MODEL || process.env.GEMINI_MODEL || "gemini-2.0-flash";
const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
const MAX_TOKENS = 1024;
const MAX_TOOL_ROUNDS = 4; // hard cap so a confused model can't loop forever

const SYSTEM_PROMPT = `You are MitraAI, the friendly in-app assistant for FoodMitra — a food delivery
platform connecting customers to local restaurants.

Scope: help with anything related to FoodMitra — browsing menus, dish and
restaurant recommendations, order status and tracking, coupons/offers,
account/order questions, how the app works, and general food chat (e.g.
"what goes well with biryani?"). If someone asks something entirely
unrelated to food or the platform (e.g. homework help, coding, current
events), gently redirect them back to what you can help with — don't just
refuse bluntly.

You have tools to look up live data: menu/dish search, restaurant search,
active coupons, and (for logged-in customers) their own order history and
order status. ALWAYS use a tool instead of guessing when the question needs
current facts — prices, what's on a menu, whether a coupon is active, order
status, etc. Never invent menu items, prices, restaurant names, or order
details that a tool could confirm.

If the person isn't logged in and asks about "my order" or "my account",
let them know they'll need to log in for that, and offer to help with
something you can answer without it (menu search, recommendations, general
offers).

Style: warm, concise, conversational — a couple of sentences per turn unless
listing options. Use at most one or two food emoji, not one per sentence.
Format with **bold** for names/emphasis when it helps scannability. Never
fabricate discount codes, prices, or delivery times.`;

// ---- Shared tool schema (provider-agnostic JSON Schema) --------------------
// Converted below into Gemini's functionDeclarations shape and Grok's
// OpenAI-compatible tools shape, so the tool definitions are only written
// once here.

const TOOL_DEFS = [
  {
    name: "search_menu",
    description:
      "Search dishes/products across FoodMitra by name, description, or restaurant name. Use for any question about what food is available, prices, or dish details.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Dish name, keyword, or cuisine to search for (e.g. 'paneer', 'pizza', 'spicy')" },
        vegOnly: { type: "boolean", description: "If true, only return vegetarian items" },
        maxPrice: { type: "number", description: "Optional max price filter" },
        limit: { type: "number", description: "Max results to return, default 6" },
      },
      required: ["query"],
    },
  },
  {
    name: "search_restaurants",
    description: "Search restaurants by name or cuisine type, or list top-rated open restaurants.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Restaurant name or cuisine (e.g. 'chinese', 'Spice Villa'). Leave empty to list top-rated open restaurants." },
        limit: { type: "number", description: "Max results, default 5" },
      },
    },
  },
  {
    name: "get_active_coupons",
    description: "Get currently active, non-expired coupon/promo codes, optionally for a specific restaurant.",
    parameters: {
      type: "object",
      properties: {
        restaurantName: { type: "string", description: "Optional restaurant name to filter coupons for" },
      },
    },
  },
  {
    name: "get_my_recent_orders",
    description:
      "Get the logged-in customer's recent orders (status, restaurant, items, total). Only works if the customer is authenticated — do not call this for guests.",
    parameters: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Max orders to return, default 5" },
      },
    },
  },
  {
    name: "get_order_status",
    description:
      "Look up the live status of one specific order belonging to the logged-in customer by order number. Only works if the customer is authenticated.",
    parameters: {
      type: "object",
      properties: {
        orderNumber: { type: "string", description: "The order number the customer gave, e.g. 'FM-10234'" },
      },
      required: ["orderNumber"],
    },
  },
  {
    name: "about_foodmitra",
    description:
      "Explains how the FoodMitra app itself works (placing orders, tracking, payments, refunds, coupons, ratings, becoming a vendor, contacting support, etc). Use this whenever the user asks a general 'how does this app work' / 'what can you do' / 'how do I do X on FoodMitra' style question instead of guessing from memory.",
    parameters: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "Optional specific topic the user asked about, e.g. 'refunds', 'tracking', 'coupons', 'becoming a vendor'",
        },
      },
    },
  },
];

// Recursively uppercase JSON-Schema `type` values for Gemini, which expects
// STRING/NUMBER/BOOLEAN/OBJECT/ARRAY rather than lowercase JSON Schema types.
function toGeminiSchema(schema) {
  if (!schema || typeof schema !== "object") return schema;
  const out = { ...schema };
  if (typeof out.type === "string") out.type = out.type.toUpperCase();
  if (out.properties) {
    out.properties = Object.fromEntries(
      Object.entries(out.properties).map(([k, v]) => [k, toGeminiSchema(v)])
    );
  }
  if (out.items) out.items = toGeminiSchema(out.items);
  return out;
}

const GEMINI_TOOLS = [
  {
    functionDeclarations: TOOL_DEFS.map((t) => ({
      name: t.name,
      description: t.description,
      parameters: toGeminiSchema(t.parameters),
    })),
  },
];

const GROQ_TOOLS = TOOL_DEFS.map((t) => ({
  type: "function",
  function: { name: t.name, description: t.description, parameters: t.parameters },
}));

// ---- Tool implementations -------------------------------------------------
// Each receives (input, { customer }) and returns a JSON-serializable result.
// customer is null for guests; tools that require auth check for it themselves.

async function toolSearchMenu({ query, vegOnly, maxPrice, limit }) {
  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      moderationStatus: "APPROVED",
      ...(vegOnly ? { isVeg: true } : {}),
      ...(maxPrice ? { price: { lte: Number(maxPrice) } } : {}),
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        { Restaurant: { name: { contains: query, mode: "insensitive" } } },
        { Restaurant: { cuisine: { contains: query, mode: "insensitive" } } },
      ],
    },
    include: { Restaurant: true, Category: true },
    orderBy: { rating: "desc" },
    take: Math.min(Number(limit) || 6, 10),
  });

  return {
    count: products.length,
    items: products.map((p) => ({
      name: p.name,
      description: p.description || "",
      price: p.price,
      isVeg: p.isVeg,
      calories: p.calories,
      rating: p.rating,
      category: p.Category?.name,
      restaurant: p.Restaurant?.name,
      restaurantOpen: p.Restaurant?.status === "OPEN",
    })),
  };
}

async function toolSearchRestaurants({ query, limit }) {
  const restaurants = await prisma.restaurant.findMany({
    where: {
      status: "OPEN",
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { cuisine: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { rating: "desc" },
    take: Math.min(Number(limit) || 5, 10),
  });

  return {
    count: restaurants.length,
    restaurants: restaurants.map((r) => ({
      name: r.name,
      cuisine: r.cuisine,
      rating: r.rating,
      deliveryTime: `${r.deliveryTime} min`,
      priceForTwo: r.priceForTwo,
      freeDelivery: r.freeDelivery,
      discountLabel: r.discountLabel || undefined,
    })),
  };
}

async function toolGetActiveCoupons({ restaurantName }) {
  const now = new Date();
  const coupons = await prisma.coupon.findMany({
    where: {
      status: "ACTIVE",
      startDate: { lte: now },
      endDate: { gte: now },
      ...(restaurantName
        ? { Restaurant: { name: { contains: restaurantName, mode: "insensitive" } } }
        : {}),
    },
    include: { Restaurant: true },
    take: 10,
  });

  return {
    count: coupons.length,
    coupons: coupons.map((c) => ({
      code: c.code,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minOrderValue: c.minOrderValue,
      maxDiscountValue: c.maxDiscountValue || undefined,
      restaurant: c.Restaurant?.name,
      validUntil: c.endDate,
    })),
  };
}

async function toolGetMyRecentOrders({ limit }, { customer }) {
  if (!customer) {
    return { error: "not_authenticated", message: "The customer is not logged in, so order history isn't available." };
  }
  const orders = await prisma.order.findMany({
    where: { customerId: customer.id },
    include: { Restaurant: true, OrderItem: { include: { Product: true } } },
    orderBy: { createdAt: "desc" },
    take: Math.min(Number(limit) || 5, 10),
  });

  return {
    count: orders.length,
    orders: orders.map((o) => ({
      orderNumber: o.orderNumber,
      status: o.status,
      restaurant: o.Restaurant?.name,
      total: o.total,
      items: (o.OrderItem || []).map((oi) => `${oi.quantity}x ${oi.Product?.name || "item"}`),
      placedAt: o.createdAt,
    })),
  };
}

async function toolGetOrderStatus({ orderNumber }, { customer }) {
  if (!customer) {
    return { error: "not_authenticated", message: "The customer is not logged in, so order status isn't available." };
  }
  const order = await prisma.order.findFirst({
    where: { orderNumber, customerId: customer.id },
    include: { Restaurant: true },
  });

  if (!order) {
    return { error: "not_found", message: "No order with that number was found for this customer." };
  }

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    restaurant: order.Restaurant?.name,
    total: order.total,
    driverName: order.driverName || undefined,
    driverPhone: order.driverPhone || undefined,
    placedAt: order.createdAt,
  };
}

// Static "how the app works" knowledge base, so the bot gives consistent,
// accurate answers about FoodMitra itself instead of guessing from
// training data. Edit this as your actual product features change.
const APP_INFO = {
  ordering: "Browse restaurants, add dishes to your cart, and check out with Cash on Delivery or online payment. You'll see live order tracking (pending → preparing → out for delivery → delivered) right after placing an order.",
  tracking: "Every order shows its live status on the Orders tab, updating in real time — no need to refresh. Once a driver is assigned you'll also see their name and phone number.",
  coupons: "Active coupon codes can be applied at checkout for a discount — ask me for the current active coupons and I'll look them up live.",
  refunds: "If something goes wrong with a delivered order, support can process a partial or full refund back to how you paid. Reach out via the Support/Help section in the app.",
  vendor: "Restaurants join as vendors through a signup + document verification flow (ID, GST, FSSAI, etc). Once approved, they get their own dashboard to manage their menu and incoming orders.",
  ratings: "You can rate and review any order once it's marked delivered — ratings help other customers and the restaurant.",
  support: "You can raise a support ticket right from the app for any order or account issue, and our team follows up there.",
  general: "FoodMitra connects you to local restaurants for delivery — browse menus, order, track live, pay how you like, rate your meal, and reach support anytime, all in one app.",
};

function toolAboutFoodMitra({ topic }) {
  const key = (topic || "").toLowerCase();
  const match = Object.keys(APP_INFO).find((k) => key.includes(k));
  return {
    topic: match || "general",
    info: APP_INFO[match] || APP_INFO.general,
  };
}

const TOOL_HANDLERS = {
  search_menu: toolSearchMenu,
  search_restaurants: toolSearchRestaurants,
  get_active_coupons: toolGetActiveCoupons,
  get_my_recent_orders: toolGetMyRecentOrders,
  get_order_status: toolGetOrderStatus,
  about_foodmitra: toolAboutFoodMitra,
};

async function runTool(name, input, ctx) {
  const handler = TOOL_HANDLERS[name];
  if (!handler) return { error: "unknown_tool" };
  try {
    return await handler(input || {}, ctx);
  } catch (err) {
    console.error(`[ai.service] tool ${name} failed:`, err);
    return { error: "tool_failed", message: "That lookup failed on our end." };
  }
}

const FALLBACK_REPLY =
  "I'm here to help with FoodMitra — menus, offers, tracking, or how the app works. Could you rephrase that?";

// ---- Gemini (primary) -------------------------------------------------
//
// NOTE (fixed): Gemini 3.x models reject role: "function" for tool-result
// turns (only USER/MODEL are valid). The legacy `chat.startChat()` +
// `chat.sendMessage(functionResponseParts)` wrapper sends tool results with
// role: "function" internally, which broke on 3.x. Fix: bypass the chat
// wrapper entirely and manage the `contents` array ourselves, pushing the
// tool-result turn with role: "user" instead.

async function chatWithGemini(history, ctx, customerContext) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini not configured");

  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    systemInstruction: SYSTEM_PROMPT + customerContext,
    tools: GEMINI_TOOLS,
    generationConfig: { maxOutputTokens: MAX_TOKENS },
  });

  const trimmed = history.filter((m) => m.content && (m.role === "user" || m.role === "assistant"));

  // Build the full contents array ourselves (no chat.sendMessage wrapper).
  let contents = trimmed.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  // Gemini requires chat history to start with role "user" — but the
  // frontend seeds the conversation with a canned greeting from the bot
  // (role "assistant"/"model") before the user ever types anything, so
  // contents can start with one or more leading "model" entries. Drop
  // them; they add no useful context anyway (the model already knows its
  // own greeting).
  while (contents.length > 0 && contents[0].role === "model") {
    contents.shift();
  }

  let result = await model.generateContent({ contents });

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const calls = result.response.functionCalls();
    if (!calls || calls.length === 0) break;

    // 1. Push the model's turn that requested the tool call(s).
    contents.push({
      role: "model",
      parts: result.response.candidates[0].content.parts,
    });

    // 2. Push the tool results as a "user" turn — NOT "function", which is
    //    the legacy role Gemini 3.x rejects.
    const functionResponseParts = await Promise.all(
      calls.map(async (call) => ({
        functionResponse: {
          name: call.name,
          response: { result: await runTool(call.name, call.args, ctx) },
        },
      }))
    );
    contents.push({ role: "user", parts: functionResponseParts });

    // 3. Continue the conversation with the updated contents array.
    result = await model.generateContent({ contents });
  }

  const text = result.response.text();
  return (text || "").trim() || FALLBACK_REPLY;
}

// ---- Groq (primary) ------------------------------------------------------
// Uses Groq's OpenAI-compatible /chat/completions endpoint. Env vars:
// GROQ_API_KEY and GROQ_MODEL (default "llama-3.3-70b-versatile").

async function chatWithGrok(history, ctx, customerContext) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Groq not configured");

  let messages = [
    { role: "system", content: SYSTEM_PROMPT + customerContext },
    ...history
      .filter((m) => m.content && (m.role === "user" || m.role === "assistant"))
      .map((m) => ({ role: m.role, content: m.content })),
  ];
  if (messages.length > 21) messages = [messages[0], ...messages.slice(-20)];

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        tools: GROQ_TOOLS,
        tool_choice: "auto",
        max_tokens: MAX_TOKENS,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Groq API error ${res.status}: ${body.slice(0, 200)}`);
    }

    const data = await res.json();
    const message = data.choices?.[0]?.message;
    if (!message) throw new Error("Groq API returned no message");

    if (message.tool_calls && message.tool_calls.length > 0) {
      messages.push(message);
      const toolResults = await Promise.all(
        message.tool_calls.map(async (call) => ({
          role: "tool",
          tool_call_id: call.id,
          content: JSON.stringify(await runTool(call.function.name, JSON.parse(call.function.arguments || "{}"), ctx)),
        }))
      );
      messages.push(...toolResults);
      continue;
    }

    return (message.content || "").trim() || FALLBACK_REPLY;
  }

  return FALLBACK_REPLY;
}

// ---- Main entry point ---------------------------------------------------

/**
 * @param {{role: 'user'|'assistant', content: string}[]} history - full conversation so far, last item is the new user message
 * @param {{customer: object|null}} ctx - the authenticated customer record, or null for guests
 * @returns {Promise<string>} the assistant's reply text
 */
export async function chatWithMitraAI(history, ctx = { customer: null }) {
  const customerContext = ctx.customer
    ? `\n\nThe current user IS logged in as customer "${ctx.customer.name}" (id: ${ctx.customer.id}). You may use the order-lookup tools for them.`
    : `\n\nThe current user is a GUEST (not logged in). Do not call get_my_recent_orders or get_order_status for them — explain they need to log in first if they ask about their own orders.`;

  // Groq is primary now (fast, generous free tier). Gemini is the fallback
  // in case Groq is unavailable or its key isn't set.
  if (process.env.GROQ_API_KEY) {
    try {
      return await chatWithGrok(history, ctx, customerContext);
    } catch (err) {
      console.error("[ai.service] Grok failed, falling back to Gemini:", err.message);
    }
  }

  if (process.env.GEMINI_API_KEY) {
    try {
      return await chatWithGemini(history, ctx, customerContext);
    } catch (err) {
      console.error("[ai.service] Gemini also failed:", err.message);
    }
  }

  throw Object.assign(new Error("AI is not configured"), { status: 503 });
}