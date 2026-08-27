// src/services/moodAi.service.js
//
// Core "AI Mood Culinary Agent" engine.
//
// Strategy (RAG-style, so the AI can never hallucinate a dish that doesn't
// exist on the platform):
//   1. Understand the user's free-text feeling/craving -> a mood profile
//      (mood label, tags, sentiment, suggested diet/spice/calorie leanings).
//   2. Retrieve a shortlist of *real* candidate products from Postgres that
//      roughly match the user's diet/calorie constraints.
//   3. Ask Gemini to rank/select the best candidates for the detected mood
//      and to write a short empathetic description + per-dish reasoning.
//   4. If GEMINI_API_KEY is not configured, or the Gemini call fails for any
//      reason (network, quota, bad JSON, etc.), fall back to a deterministic
//      local heuristic so the feature always keeps working.
//
// Every function here is side-effect free w.r.t. the DB except for reading
// candidate products - persistence of the query/result happens in the
// controller so it stays testable.

import prisma from "../config/prisma.js";

let genAI = null;
let modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";

async function getGeminiModel() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    if (!genAI) {
      const { GoogleGenerativeAI } = await import("@google/generative-ai");
      genAI = new GoogleGenerativeAI(apiKey);
    }
    return genAI.getGenerativeModel({
      model: modelName,
      generationConfig: { responseMimeType: "application/json" },
    });
  } catch (err) {
    // SDK not installed or failed to init - caller falls back to heuristic.
    console.error("Gemini init failed:", err.message);
    return null;
  }
}

// ---------------------------------------------------------------------------
// 1. Local mood keyword map - used both as a fallback classifier and to seed
//    the candidate DB query with sensible defaults (spice level, protein,
//    sweet, etc.) before Gemini even runs.
// ---------------------------------------------------------------------------
const MOOD_LEXICON = [
  {
    mood: "Stressed / Seeking Comfort",
    tags: ["comfort", "warm", "rich", "cheesy"],
    keywords: ["stress", "anxious", "overwhelm", "comfort", "sad", "down", "upset", "cry"],
    calorieBias: "high",
    spicy: false,
  },
  {
    mood: "Exhausted / Low Energy",
    tags: ["quick", "energy", "carbs", "caffeine"],
    keywords: ["tired", "exhaust", "sleepy", "low energy", "fatigue", "drained"],
    calorieBias: "medium",
    spicy: false,
  },
  {
    mood: "Adventurous / Spicy Craving",
    tags: ["spicy", "bold", "adventurous"],
    keywords: ["spicy", "spice", "hot", "adventurous", "bored", "fiery", "chilli", "chili"],
    calorieBias: "medium",
    spicy: true,
  },
  {
    mood: "Clean & Focused",
    tags: ["healthy", "fresh", "light", "organic"],
    keywords: ["healthy", "clean", "focus", "fresh", "light", "detox", "salad"],
    calorieBias: "low",
    spicy: false,
  },
  {
    mood: "Post-Workout Fuel",
    tags: ["protein", "muscle-recovery", "high-protein"],
    keywords: ["workout", "gym", "protein", "post-workout", "training", "muscle"],
    calorieBias: "high-protein",
    spicy: false,
  },
  {
    mood: "Sweet Tooth Craving",
    tags: ["sweet", "dessert", "indulgent"],
    keywords: ["sweet", "dessert", "chocolate", "pastry", "sugar", "cake"],
    calorieBias: "high",
    spicy: false,
  },
  {
    mood: "Happy / Celebratory",
    tags: ["festive", "indulgent", "shareable"],
    keywords: ["happy", "celebrat", "party", "excited", "great mood", "good mood"],
    calorieBias: "medium",
    spicy: false,
  },
];

function classifyMoodHeuristically(feelingText = "") {
  const text = feelingText.toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const entry of MOOD_LEXICON) {
    const score = entry.keywords.reduce(
      (acc, kw) => (text.includes(kw) ? acc + 1 : acc),
      0,
    );
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  if (!best) {
    return {
      mood: "Hungry / Open to Suggestions",
      tags: ["popular", "highly-rated"],
      sentiment: "neutral",
      calorieBias: "medium",
      spicy: false,
    };
  }

  return {
    mood: best.mood,
    tags: best.tags,
    sentiment: /sad|stress|tired|exhaust|down|upset|anxious/.test(text) ? "negative" : "positive",
    calorieBias: best.calorieBias,
    spicy: best.spicy,
  };
}

// ---------------------------------------------------------------------------
// 2. Candidate retrieval - real menu items only, from Postgres via Prisma.
// ---------------------------------------------------------------------------
function normalizeDiet(dietPreference) {
  const d = (dietPreference || "").toLowerCase();
  if (["veg", "vegetarian"].includes(d)) return "veg";
  if (["vegan"].includes(d)) return "vegan";
  return null; // "Any Diet", keto, halal, gluten free etc. are not directly modeled -> handled via text search
}

async function fetchCandidateProducts({ dietPreference, maxCalories, moodProfile, limit = 25 }) {
  const dietNormalized = normalizeDiet(dietPreference);

  const where = {
    status: "ACTIVE",
    stock: { gt: 0 },
    ...(dietNormalized === "veg" || dietNormalized === "vegan" ? { isVeg: true } : {}),
    ...(maxCalories ? { calories: { lte: Number(maxCalories) } } : {}),
  };

  let products = await prisma.product.findMany({
    where,
    include: { Restaurant: true, Category: true },
    orderBy: { rating: "desc" },
    take: limit,
  });

  // If a mood/diet-tight filter starved the results, relax progressively
  // rather than returning nothing.
  if (products.length < 5 && maxCalories) {
    products = await prisma.product.findMany({
      where: { status: "ACTIVE", stock: { gt: 0 }, ...(dietNormalized ? { isVeg: true } : {}) },
      include: { Restaurant: true, Category: true },
      orderBy: { rating: "desc" },
      take: limit,
    });
  }
  if (products.length === 0) {
    products = await prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: { Restaurant: true, Category: true },
      orderBy: { rating: "desc" },
      take: limit,
    });
  }

  return products;
}

// ---------------------------------------------------------------------------
// 3a. Heuristic ranking/selection (fallback, and also used for "analyze"-only
//     requests where hitting the LLM would be overkill).
// ---------------------------------------------------------------------------
function scoreProductForMood(product, moodProfile) {
  let score = 60;
  const name = `${product.name} ${product.description || ""} ${product.Category?.name || ""}`.toLowerCase();

  for (const tag of moodProfile.tags) {
    if (name.includes(tag)) score += 8;
  }
  if (moodProfile.spicy && /spicy|chilli|chili|hot|pepper/.test(name)) score += 12;
  if (moodProfile.calorieBias === "low" && (product.calories || 300) <= 400) score += 8;
  if (moodProfile.calorieBias === "high-protein" && /protein|chicken|paneer|egg|grill/.test(name)) score += 10;
  if (moodProfile.calorieBias === "high" && (product.calories || 300) >= 450) score += 6;

  score += Math.round((product.rating || 4) * 3);
  score += Math.random() * 6; // small jitter so ties don't look robotic

  return Math.max(55, Math.min(99, Math.round(score)));
}

function heuristicRecommendations(products, moodProfile, feelingText, count = 5) {
  const ranked = products
    .map((p) => ({ product: p, score: scoreProductForMood(p, moodProfile) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count);

  const recommendations = ranked.map(({ product, score }) => ({
    dishName: product.name,
    description:
      product.description ||
      `A great pick for a "${moodProfile.mood.toLowerCase()}" moment.`,
    calories: product.calories || 300,
    prepTime: 20,
    dietType: product.isVeg ? "Vegetarian" : "Non-Vegetarian",
    moodMatchScore: score,
    restaurantId: product.restaurantId,
    restaurantName: product.Restaurant?.name || "",
    price: product.price,
    productId: product.id,
  }));

  return {
    source: "HEURISTIC",
    detectedMood: moodProfile.mood,
    moodTags: moodProfile.tags,
    textDescription: `Feeling ${feelingText ? `"${feelingText}"` : "hungry"}? Based on a "${moodProfile.mood}" vibe, here's what I'd recommend! ✨`,
    recommendations,
  };
}

// ---------------------------------------------------------------------------
// 3b. Gemini-powered ranking - grounded strictly in the candidate list so the
//     model can only pick real dishes/restaurants, never invent them.
// ---------------------------------------------------------------------------
async function geminiRecommendations(products, moodProfile, feelingText, { dietPreference, maxCalories, count = 5 } = {}) {
  const model = await getGeminiModel();
  if (!model || products.length === 0) return null;

  const catalog = products.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description || "",
    category: p.Category?.name || "",
    calories: p.calories || 300,
    isVeg: p.isVeg,
    rating: p.rating,
    price: p.price,
    restaurantId: p.restaurantId,
    restaurantName: p.Restaurant?.name || "",
  }));

  const prompt = `You are FoodMitra's empathetic AI food-mood assistant.
A user described how they feel / what they're craving: "${feelingText}"
Diet preference: ${dietPreference || "Any"}
Max calories: ${maxCalories || "No limit"}

Choose the ${count} best-matching dishes ONLY from this JSON catalog (never invent a dish that isn't listed, never change its id):
${JSON.stringify(catalog)}

Respond with ONLY valid JSON in this exact shape:
{
  "detectedMood": "short mood label, e.g. 'Stressed / Seeking Comfort'",
  "moodTags": ["tag1", "tag2"],
  "textDescription": "one warm, empathetic sentence (max 200 chars) addressed to the user",
  "picks": [
    { "id": "catalog id", "reason": "short reason this fits the mood (max 120 chars)", "moodMatchScore": 0-100 }
  ]
}`;

  try {
    const result = await model.generateContent(prompt);
    const raw = result.response.text();
    const parsed = JSON.parse(raw);

    const byId = new Map(products.map((p) => [p.id, p]));
    const recommendations = (parsed.picks || [])
      .map((pick) => {
        const product = byId.get(pick.id);
        if (!product) return null;
        return {
          dishName: product.name,
          description: pick.reason || product.description || "A great match for your mood.",
          calories: product.calories || 300,
          prepTime: 20,
          dietType: product.isVeg ? "Vegetarian" : "Non-Vegetarian",
          moodMatchScore: Math.max(0, Math.min(100, Math.round(pick.moodMatchScore ?? 80))),
          restaurantId: product.restaurantId,
          restaurantName: product.Restaurant?.name || "",
          price: product.price,
          productId: product.id,
        };
      })
      .filter(Boolean)
      .slice(0, count);

    if (recommendations.length === 0) return null;

    return {
      source: "GEMINI",
      detectedMood: parsed.detectedMood || moodProfile.mood,
      moodTags: parsed.moodTags?.length ? parsed.moodTags : moodProfile.tags,
      textDescription: parsed.textDescription || `Here's what I'd recommend for how you're feeling! ✨`,
      recommendations,
    };
  } catch (err) {
    console.error("Gemini mood recommendation failed, falling back to heuristic:", err.message);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

// Quick, DB-free mood analysis - used by /mood/analyze
export function analyzeMood(feelingText) {
  return classifyMoodHeuristically(feelingText || "");
}

// Full pipeline: analyze -> retrieve candidates -> rank (Gemini w/ fallback)
export async function getMoodRecommendations({ feelingText, dietPreference, maxCalories, count = 5 }) {
  const moodProfile = classifyMoodHeuristically(feelingText || "");
  const products = await fetchCandidateProducts({ dietPreference, maxCalories, moodProfile });

  const geminiResult = await geminiRecommendations(products, moodProfile, feelingText, {
    dietPreference,
    maxCalories,
    count,
  });

  return geminiResult || heuristicRecommendations(products, moodProfile, feelingText, count);
}

export default {
  analyzeMood,
  getMoodRecommendations,
};
