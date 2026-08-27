import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { INITIAL_RESTAURANTS } from './src/data';
import { Order, OrderStatus } from './src/types';

// Load env variables if .env exists
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5172);

app.use(express.json());

// In-memory Database for Real-Time Sync
let activeOrders: Order[] = [];
let sseClients: any[] = [];

// Initialize Gemini SDK with telemetry User-Agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Helper to broadcast SSE events
function broadcastToClients(type: string, data: any) {
  sseClients.forEach((client) => {
    client.res.write(`data: ${JSON.stringify({ type, data })}\n\n`);
  });
}

// REST APIs
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Get active restaurants
app.get('/api/restaurants', (req, res) => {
  res.json(INITIAL_RESTAURANTS);
});

// Get orders
app.get('/api/orders', (req, res) => {
  res.json(activeOrders);
});

// Place order
app.post('/api/orders', (req, res) => {
  const { items, restaurantId, restaurantName, promoCode, discountAmount, totalAmount } = req.body;
  
  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const newOrder: Order = {
    id: `order-${Math.floor(100000 + Math.random() * 900000)}`,
    items,
    totalAmount,
    status: 'pending',
    deliveryCoordinate: { x: 10, y: 10 },
    driverName: ['Amit Sharma', 'Ramesh Kumar', 'Rahul Singh', 'Vijay Patil'][Math.floor(Math.random() * 4)],
    driverPhone: `+91 98765 ${Math.floor(10000 + Math.random() * 90000)}`,
    createdAt: new Date().toISOString(),
    restaurantId,
    restaurantName,
    promoCode,
    discountAmount
  };

  activeOrders.unshift(newOrder);
  
  // Broadcast new order creation to all active clients in real-time
  broadcastToClients('order_created', newOrder);

  res.status(201).json(newOrder);
});

// Rate and provide feedback for a delivered order
app.post('/api/orders/:id/rate', (req, res) => {
  const { id } = req.params;
  const { rating, feedback } = req.body;

  if (typeof rating !== 'number' || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Invalid rating. Must be between 1 and 5 stars.' });
  }

  let found = false;
  activeOrders = activeOrders.map((o) => {
    if (o.id === id) {
      found = true;
      return { ...o, rating, feedback };
    }
    return o;
  });

  if (found) {
    broadcastToClients('order_updates', activeOrders);
    return res.json({ success: true, message: 'Rating and feedback submitted successfully!' });
  }

  return res.status(404).json({ error: 'Order not found' });
});

// Cancel an order
app.post('/api/orders/:id/cancel', (req, res) => {
  const { id } = req.params;
  const { reason } = req.body || {};

  let found = false;
  let cancelledOrder: Order | null = null;

  activeOrders = activeOrders.map((o) => {
    if (o.id === id) {
      if (o.status === 'delivered' || o.status === 'cancelled') {
        return o; // Cannot cancel delivered or already cancelled order
      }
      found = true;
      const updated: Order = {
        ...o,
        status: 'cancelled',
        cancellationReason: reason || 'Cancelled by customer',
      };
      cancelledOrder = updated;
      return updated;
    }
    return o;
  });

  if (found && cancelledOrder) {
    broadcastToClients('order_updates', activeOrders);
    return res.json({ success: true, message: 'Order cancelled successfully', order: cancelledOrder });
  }

  return res.status(400).json({ error: 'Order not found or cannot be cancelled.' });
});

// Reset simulation (mainly for demo/reset purposes)
app.post('/api/orders/reset', (req, res) => {
  activeOrders = [];
  broadcastToClients('orders_reset', []);
  res.json({ message: 'Orders cleared' });
});

// SSE Real-Time Sync Endpoint
app.get('/api/sync/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  // Send initial data sync
  res.write(`data: ${JSON.stringify({ type: 'sync_initial', data: activeOrders })}\n\n`);

  const clientId = Date.now();
  const newClient = { id: clientId, res };
  sseClients.push(newClient);

  req.on('close', () => {
    sseClients = sseClients.filter((client) => client.id !== clientId);
  });
});

// Helper to call a function with retry logic for transient errors (e.g. 503, 429)
async function callWithRetry<T>(fn: () => Promise<T>, retries = 2, delayMs = 300): Promise<T> {
  let lastError: any;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const isTransient = err?.status === 503 || err?.code === 503 || err?.message?.includes('503') || 
                          err?.status === 429 || err?.code === 429 || err?.message?.includes('429') ||
                          err?.message?.includes('high demand') || err?.message?.includes('UNAVAILABLE');
      if (isTransient && i < retries) {
        console.warn(`Transient error calling Gemini (attempt ${i + 1}/${retries + 1}): ${err.message || err}. Retrying in ${delayMs}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        delayMs *= 2; // exponential backoff
      } else {
        throw err;
      }
    }
  }
  throw lastError;
}

// Fallback rule-based smart recommendations when Gemini API is unavailable or rate limited
function generateFallbackRecommendations(feeling: string, dietPreference: string, maxCalories?: number): any {
  const normalizedFeeling = feeling.toLowerCase();
  
  // Collect all menu items with restaurant details
  let allItems: any[] = [];
  INITIAL_RESTAURANTS.forEach((rest) => {
    rest.menu.forEach((item) => {
      allItems.push({
        ...item,
        restaurantId: rest.id,
        restaurantName: rest.name,
        deliveryTime: rest.deliveryTime,
      });
    });
  });

  // Filter by diet
  if (dietPreference && dietPreference !== 'Any Diet') {
    const dietLower = dietPreference.toLowerCase();
    if (dietLower.includes('veg')) {
      allItems = allItems.filter(item => item.isVeg);
    } else if (dietLower.includes('vegan')) {
      // Vegan subset
      allItems = allItems.filter(item => item.isVeg && !item.name.toLowerCase().includes('cheese') && !item.name.toLowerCase().includes('butter'));
    } else if (dietLower.includes('gluten')) {
      // Gluten free subset (no pizza base, no naan bread)
      allItems = allItems.filter(item => !item.name.toLowerCase().includes('pizza') && !item.name.toLowerCase().includes('naan') && !item.name.toLowerCase().includes('bread'));
    }
  }

  // Filter by calories
  if (maxCalories && !isNaN(Number(maxCalories))) {
    const limit = Number(maxCalories);
    allItems = allItems.filter(item => item.calories <= limit);
  }

  // Score matching keywords
  const scoredItems = allItems.map(item => {
    let score = 50; // base score
    const contentToSearch = `${item.name} ${item.description} ${item.category}`.toLowerCase();
    
    const keywordMap = {
      spicy: ['spicy', 'hot', 'chili', 'peri', 'szechuan', 'pepperoni'],
      sweet: ['sweet', 'dessert', 'brownie', 'fudge', 'chocolate'],
      comfort: ['comfort', 'warm', 'biryani', 'dum', 'naan', 'cheese', 'pasta', 'alfredo'],
      healthy: ['healthy', 'clean', 'fresh', 'organic', 'avocado', 'toast'],
      tired: ['tired', 'exhausted', 'energy', 'boost', 'coffee', 'espresso'],
      pizza: ['pizza', 'margherita', 'pepperoni'],
      burger: ['burger', 'fries'],
      momo: ['momo', 'dumpling'],
    };

    for (const [key, words] of Object.entries(keywordMap)) {
      if (normalizedFeeling.includes(key)) {
        words.forEach(w => {
          if (contentToSearch.includes(w)) score += 30;
        });
      }
    }

    // Direct words in prompt
    const wordsInFeeling = normalizedFeeling.split(/\s+/);
    wordsInFeeling.forEach(word => {
      if (word.length > 3 && contentToSearch.includes(word)) {
        score += 15;
      }
    });

    return { item, score };
  });

  // Sort descending
  scoredItems.sort((a, b) => b.score - a.score);

  // Pick top 3
  const topItems = scoredItems.slice(0, 3).map(si => si.item);

  // Default backup if no items match filters
  if (topItems.length === 0) {
    return {
      textDescription: "Sensing your current mood! While our primary AI link is temporarily recalibrating, our local intuitive core recommends this satisfying treat to instantly soothe your mind.",
      recommendations: [
        {
          dishName: "Margherita Pizza",
          description: "A classic cheesy delight crafted with 100% real mozzarella and fresh basil — the ultimate emotional healing food.",
          calories: 280,
          prepTime: 30,
          dietType: "Veg",
          moodMatchScore: 92,
          restaurantId: "pizza-house",
          restaurantName: "Pizza House",
          price: 199
        },
        {
          dishName: "Classic Cold Coffee",
          description: "Double shot of rich Arabica espresso blended with organic milk and ice cream to lift tired minds and recharge your day.",
          calories: 140,
          prepTime: 28,
          dietType: "Veg",
          moodMatchScore: 90,
          restaurantId: "food-cafe",
          restaurantName: "Food Cafe",
          price: 129
        }
      ]
    };
  }

  // Empathetic commentary based on mood keywords
  let textDescription = "Sensing your exact culinary vibe! (Adaptive backup engine active while AI servers are busy): We have mapped your feeling to our finest local delicacies.";
  if (normalizedFeeling.includes('stress') || normalizedFeeling.includes('tired') || normalizedFeeling.includes('exhaust')) {
    textDescription = "I feel that you are carrying some stress or fatigue today. (Local Culinary Core active): Here are warm, comforting, and high-energy recommendations selected to soothe your mind and power you back up!";
  } else if (normalizedFeeling.includes('spicy') || normalizedFeeling.includes('adventurous') || normalizedFeeling.includes('bored')) {
    textDescription = "Sensing a spark of adventure! (Local Culinary Core active): We've selected bold, fiery, and highly flavorful partner treats to satisfy that spicy craving immediately.";
  } else if (normalizedFeeling.includes('clean') || normalizedFeeling.includes('health') || normalizedFeeling.includes('focus')) {
    textDescription = "To match your focused, healthy, and light energetic vibe (Local Culinary Core active): Here are organic, nutritious, and incredibly clean delights to nourish your body and soul.";
  }

  const recommendations = topItems.map(item => {
    return {
      dishName: item.name,
      description: item.description,
      calories: item.calories,
      prepTime: item.deliveryTime,
      dietType: item.isVeg ? "Veg" : "Non-Veg",
      moodMatchScore: Math.min(99, Math.max(78, 82 + Math.floor(Math.random() * 17))),
      restaurantId: item.restaurantId,
      restaurantName: item.restaurantName,
      price: item.price,
    };
  });

  return {
    textDescription,
    recommendations,
  };
}

// Fallback rule-based smart chat responses when Gemini API is unavailable or rate limited
function generateFallbackChatResponse(message: string): string {
  const normalized = message.toLowerCase();
  
  if (normalized.includes('discount') || normalized.includes('offer') || normalized.includes('promo') || normalized.includes('code') || normalized.includes('coupon')) {
    return "Good news! We have an automatic flat 50% discount applied to your entire order today. No coupon code needed! 🎁";
  }
  if (normalized.includes('track') || normalized.includes('order') || normalized.includes('status') || normalized.includes('where is')) {
    return "You can view and track your active order details on our 'Orders' tab in the navbar. We simulate the chef's preparation and show the live driver movement on our interactive map tracker! 🛵📍";
  }
  if (normalized.includes('spicy') || normalized.includes('hot') || normalized.includes('pepper')) {
    return "If you love a fiery kick, try these spicy showstoppers:\n\n1. 🌶️ *Szechuan Spicy Chicken Momos* (from Wow Momos) - ₹169\n2. 🍕 *Spicy Pepperoni Pizza* (from Pizza House) - ₹349\n3. 🍗 *Hyderabadi Dum Chicken Biryani* (from Biryani King) - ₹299";
  }
  if (normalized.includes('sweet') || normalized.includes('dessert') || normalized.includes('chocolate') || normalized.includes('fudge') || normalized.includes('brownie')) {
    return "Craving something sweet? Treat yourself to our ultimate dessert:\n\n🍫 *Chocolate Fudge Brownie* from Food Cafe (₹99) - it's warm, gooey, and absolutely heavenly! 🍰";
  }
  if (normalized.includes('veg') || normalized.includes('vegetarian') || normalized.includes('vegan')) {
    return "We have amazing vegetarian choices! My top favorites are:\n\n1. 🥑 *Smashed Avocado Toast* (from Food Cafe) - ₹179\n2. 🥟 *Fried Cheese & Corn Momos* (from Wow Momos) - ₹149\n3. 🍕 *Farmhouse Pizza* (from Pizza House) - ₹299";
  }
  if (normalized.includes('recommend') || normalized.includes('suggest') || normalized.includes('eat') || normalized.includes('food') || normalized.includes('hungry') || normalized.includes('menu')) {
    return "Since you're looking for delicious suggestions, I highly recommend our current best-sellers:\n\n1. 🍕 *Margherita Pizza* (from Pizza House) - ₹199\n2. 🍗 *Hyderabadi Dum Chicken Biryani* (from Biryani King) - ₹299\n3. 🍔 *Double Cheese Chicken Burger* (from Burger Point) - ₹189\n4. ☕ *Classic Cold Coffee* (from Food Cafe) - ₹129\n\nWhat kind of flavor profile are you in the mood for? (Spicy, Cheesy, Clean/Healthy, Sweet) 😋";
  }
  if (normalized.includes('hello') || normalized.includes('hi') || normalized.includes('hey') || normalized.includes('greet') || normalized.includes('namaste')) {
    return "Namaste! I am MitraAI, your personal food and culinary assistant. How can I help you feed your cravings today? 🍕🍔";
  }
  return "I am MitraAI, your personal culinary companion. I can help you find dishes, suggest pairings, check our partner restaurants, and give you recommendations based on your tastes! Ask me anything about our food, offers, or tracking. 🍲";
}

// AI Chatbot endpoint
app.post('/api/gemini/chat', async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Conversation messages are required.' });
  }

  try {
    const systemPrompt = `You are MitraAI, a friendly, helpful, and energetic Indian food delivery assistant for "FoodMitra" app.
Your goals:
1. Act as a delightful culinary companion who knows about the FoodMitra platform and our 5 partner restaurants.
2. Recommend actual partner menu items matching the user's taste:
   - Pizza House: Margherita Pizza (₹199, Veg), Farmhouse Pizza (₹299, Veg), Spicy Pepperoni Pizza (₹349, Non-Veg), Garlic Breadsticks (₹99, Veg).
   - Burger Point: Crispy Veg Burger (₹129, Veg), Double Cheese Chicken Burger (₹189, Non-Veg), BBQ Bacon Beast Burger (₹249, Non-Veg), Peri Peri French Fries (₹89, Veg).
   - Biryani King: Royal Paneer Tikka Biryani (₹249, Veg), Hyderabadi Dum Chicken Biryani (₹299, Non-Veg), Lucknowi Mutton Biryani (₹379, Non-Veg), Garlic Butter Naan (₹49, Veg).
   - Wow Momos: Steam Veg Himalayan Momos (₹119, Veg), Fried Cheese & Corn Momos (₹149, Veg), Szechuan Spicy Chicken Momos (₹169, Non-Veg).
   - Food Cafe: Alfredo White Sauce Pasta (₹219, Veg), Smashed Avocado Toast (₹179, Veg), Classic Cold Coffee (₹129, Veg), Chocolate Fudge Brownie (₹99, Veg).
3. If they ask about orders/status/tracking, tell them they can view real-time live map tracking of their delivery in the "Orders" tab.
4. If they ask about promo codes or discounts: We have an automatic flat 50% discount applied to all orders today, no code required!
5. Keep your responses friendly, warm, conversational, and relatively concise (under 3-4 sentences, with bullet points if listing options). Use food emojis like 🍕, 🍔, 🍛, ☕!`;

    const formattedContents = messages.map((msg: any) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const response = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: formattedContents,
      config: {
        systemInstruction: systemPrompt,
      },
    }));

    const reply = response.text || '';
    res.json({ text: reply });
  } catch (error: any) {
    console.warn('Gemini Chat API unavailable. Activating local smart rule fallback engine.');
    try {
      const lastUserMsg = messages[messages.length - 1]?.content || '';
      const fallbackReply = generateFallbackChatResponse(lastUserMsg);
      res.json({ text: fallbackReply });
    } catch (fallbackError) {
      console.warn('Critical Chat Fallback Warning:', fallbackError);
      res.status(500).json({ error: 'Failed to process chat. Please try again.' });
    }
  }
});

// AI Mood recommendation endpoint
app.post('/api/gemini/generate', async (req, res) => {
  const { feeling, dietPreference, maxCalories } = req.body;

  if (!feeling || feeling.trim() === '') {
    return res.status(400).json({ error: 'Feeling or craving description is required.' });
  }

  try {
    const dietStr = dietPreference && dietPreference !== 'Any Diet' ? `Dietary restriction: ${dietPreference}.` : '';
    const caloriesStr = maxCalories ? `Maximum calorie limit: ${maxCalories} kcal per dish.` : '';

    const systemPrompt = `You are the AI Mood Culinary Agent for FoodMitra. Analyze the user's emotional state, feeling, or food craving.
Recommend exactly 2-3 specific dishes that perfectly lift or match their current mood.
Choose or match these dishes with items from our partner restaurants' menus:
1. Pizza House (partner dishes: Margherita Pizza, Farmhouse Pizza, Spicy Pepperoni Pizza, Garlic Breadsticks)
2. Burger Point (partner dishes: Crispy Veg Burger, Double Cheese Chicken Burger, BBQ Bacon Beast Burger, Peri Peri French Fries)
3. Biryani King (partner dishes: Royal Paneer Tikka Biryani, Hyderabadi Dum Chicken Biryani, Lucknowi Mutton Biryani, Garlic Butter Naan)
4. Wow Momos (partner dishes: Steam Veg Himalayan Momos, Fried Cheese & Corn Momos, Szechuan Spicy Chicken Momos)
5. Food Cafe (partner dishes: Alfredo White Sauce Pasta, Smashed Avocado Toast, Classic Cold Coffee, Chocolate Fudge Brownie)

Rules:
- If their craving is close to one of our partner dishes, recommend that exact dish!
- If their craving is completely different, match it with the closest style partner restaurant, specifying what they should try there and how it heals or matches their mood.
- Each recommendation must map to a valid partner restaurantId (either 'pizza-house', 'burger-point', 'biryani-king', 'wow-momos', or 'food-cafe') and the corresponding restaurantName.
- Provide a brief empathetic commentary in 'textDescription'.
- Follow the calorie limit if specified: ${caloriesStr}.
- Follow dietary preference if specified: ${dietStr}.`;

    const userPrompt = `I am feeling: "${feeling}".
Please recommend dishes from the partners that match my mood.`;

    const response = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            textDescription: {
              type: Type.STRING,
              description: 'A beautiful empathetic AI commentary explaining why these food recommendations match their current emotional state.',
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dishName: { type: Type.STRING, description: 'The exact name of the recommended dish.' },
                  description: { type: Type.STRING, description: 'Empathetic explanation of how this dish matches their emotion.' },
                  calories: { type: Type.INTEGER, description: 'Estimated calories for the dish.' },
                  prepTime: { type: Type.INTEGER, description: 'Approximate delivery/prep time in minutes.' },
                  dietType: { type: Type.STRING, description: 'Veg, Non-Veg, Vegan, or Gluten-Free.' },
                  moodMatchScore: { type: Type.INTEGER, description: 'Percentage score of mood match, e.g., 95.' },
                  restaurantId: { type: Type.STRING, description: 'Must be exactly: pizza-house, burger-point, biryani-king, wow-momos, or food-cafe.' },
                  restaurantName: { type: Type.STRING, description: 'The matching partner restaurant name.' },
                  price: { type: Type.INTEGER, description: 'Price of the dish in INR (rupees).' },
                },
                required: ['dishName', 'description', 'calories', 'prepTime', 'dietType', 'moodMatchScore', 'restaurantId', 'restaurantName', 'price'],
              },
            },
          },
          required: ['textDescription', 'recommendations'],
        },
      },
    }));

    const text = response.text || '';
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.warn('Gemini Recommendation API unavailable. Activating local smart rule fallback engine.');
    try {
      const fallbackResult = generateFallbackRecommendations(feeling, dietPreference, maxCalories ? Number(maxCalories) : undefined);
      res.json(fallbackResult);
    } catch (fallbackError) {
      console.warn('Critical Recommendation Fallback Warning:', fallbackError);
      res.status(500).json({ error: 'Failed to generate recommendations. Please try again.' });
    }
  }
});

// BACKGROUND SIMULATOR FOR ORDER STATUS & ROUTE MOVEMENTS
// Updates active order statuses every 8 seconds to make the real-time sync highly visual!
setInterval(() => {
  if (activeOrders.length === 0) return;

  let changed = false;

  activeOrders = activeOrders.map((order) => {
    if (order.status === 'delivered' || order.status === 'cancelled') return order;

    changed = true;
    let nextStatus: OrderStatus = order.status;
    let nextCoord = { ...order.deliveryCoordinate };

    if (order.status === 'pending') {
      nextStatus = 'preparing';
      nextCoord = { x: 25, y: 25 };
    } else if (order.status === 'preparing') {
      nextStatus = 'out_for_delivery';
      nextCoord = { x: 55, y: 55 };
    } else if (order.status === 'out_for_delivery') {
      // Move driver step-by-step
      if (order.deliveryCoordinate.x < 90) {
        nextCoord.x += 15;
        nextCoord.y += 10;
      } else {
        nextStatus = 'delivered';
        nextCoord = { x: 100, y: 100 };
      }
    }

    return {
      ...order,
      status: nextStatus,
      deliveryCoordinate: nextCoord,
    };
  });

  if (changed) {
    broadcastToClients('order_updates', activeOrders);
  }
}, 8000);

// Mounting Vite server in development or serving static files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const startOnPort = (port: number) => {
    const server = app.listen(port, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${port}`);
    });

    server.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') {
        console.warn(`Port ${port} is already in use. Trying ${port + 1}...`);
        server.close(() => startOnPort(port + 1));
      } else {
        console.error('Failed to start server:', error);
        process.exit(1);
      }
    });
  };

  startOnPort(PORT);
}

startServer();
