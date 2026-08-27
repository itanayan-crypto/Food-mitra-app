import prisma from "../config/prisma.js";
import { analyzeMood, getMoodRecommendations } from "../services/moodAi.service.js";
import { chatWithMitraAI } from "../services/ai.service.js";

// POST /api/gemini/chat — open-ended MitraAI assistant, backed by Gemini
// (primary) with automatic fallback to Grok if Gemini is unavailable —
// with real tool-calling into the DB (menu/restaurant/coupon/order/app-info
// lookup).
// { messages: [{role, content}] } -> { text }
// Runs behind optionalCustomerAuth + chatLimiter (see gemini.routes.js), so
// req.customer is populated for logged-in users and undefined for guests —
// either way the request is served, but order-data tools require it.
export const geminiChat = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ success: false, message: "messages array is required" });
    }
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage?.content || typeof lastMessage.content !== "string") {
      return res.status(400).json({ success: false, message: "Last message must have text content" });
    }
    if (lastMessage.content.length > 2000) {
      return res.status(400).json({ success: false, message: "Message is too long" });
    }

    const text = await chatWithMitraAI(messages, { customer: req.customer || null });

    return res.json({ success: true, text });
  } catch (error) {
    console.error("[geminiChat]", error);
    if (error.status === 503) {
      return res.status(503).json({ success: false, message: "AI assistant is not configured" });
    }
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// POST /api/gemini/generate — AI "mood plate" recommendation generator.
// Kept as the main endpoint the existing frontend (MoodAgent) calls.
// { feeling, dietPreference, maxCalories } -> MoodResult shape
// Internally delegates to the shared mood pipeline (see /api/gemini/mood/recommend).
export const geminiGenerate = async (req, res) => {
  return generateMoodRecommendations(req, res);
};

// ---------------------------------------------------------------------------
// AI Mood-Based Recommendation APIs
// ---------------------------------------------------------------------------

// POST /api/gemini/mood/analyze
// Lightweight, DB-free endpoint that just classifies the user's mood from
// free text — useful for instant UI feedback (e.g. showing a mood chip)
// before the heavier recommendation call runs.
// Body: { feeling: string }
export const analyzeMoodText = async (req, res) => {
  try {
    const { feeling } = req.body;
    if (!feeling || !feeling.trim()) {
      return res.status(400).json({ success: false, message: "feeling is required" });
    }

    const profile = analyzeMood(feeling);
    return res.json({
      success: true,
      mood: profile.mood,
      tags: profile.tags,
      sentiment: profile.sentiment,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// POST /api/gemini/mood/recommend
// Full AI mood -> dish recommendation pipeline (Gemini-powered, with a
// deterministic local fallback). Works for guests and logged-in customers;
// if a valid customer Bearer token is supplied, the query + result is saved
// to that customer's mood history.
// Body: { feeling, dietPreference?, maxCalories?, count? }
export const generateMoodRecommendations = async (req, res) => {
  try {
    const { feeling, dietPreference, maxCalories, count } = req.body;

    if (!feeling || !feeling.trim()) {
      return res.status(400).json({ success: false, message: "feeling is required" });
    }

    const result = await getMoodRecommendations({
      feelingText: feeling,
      dietPreference,
      maxCalories: maxCalories ? Number(maxCalories) : undefined,
      count: count ? Math.min(Number(count), 10) : 5,
    });

    // Best-effort persistence for history/analytics/feedback. Never let a
    // logging failure break the user-facing recommendation response.
    let moodQueryId = null;
    try {
      const saved = await prisma.moodQuery.create({
        data: {
          customerId: req.customer?.id || null,
          feelingText: feeling,
          detectedMood: result.detectedMood,
          moodTags: result.moodTags || [],
          dietPreference: dietPreference || null,
          maxCalories: maxCalories ? Number(maxCalories) : null,
          source: result.source,
          textDescription: result.textDescription,
          recommendations: result.recommendations,
        },
      });
      moodQueryId = saved.id;
    } catch (persistErr) {
      console.error("Failed to persist MoodQuery:", persistErr.message);
    }

    return res.json({
      success: true,
      moodQueryId,
      detectedMood: result.detectedMood,
      moodTags: result.moodTags,
      source: result.source, // "GEMINI" or "HEURISTIC"
      textDescription: result.textDescription,
      recommendations: result.recommendations,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// POST /api/gemini/mood/feedback
// Lets a customer mark whether a given mood recommendation was helpful, so
// the signal can be used for future tuning / admin analytics.
// Body: { moodQueryId: string, helpful: boolean }
export const submitMoodFeedback = async (req, res) => {
  try {
    const { moodQueryId, helpful } = req.body;
    if (!moodQueryId || typeof helpful !== "boolean") {
      return res.status(400).json({ success: false, message: "moodQueryId and helpful (boolean) are required" });
    }

    const query = await prisma.moodQuery.findUnique({ where: { id: moodQueryId } });
    if (!query) {
      return res.status(404).json({ success: false, message: "Mood query not found" });
    }
    // Customers may only rate their own queries; guest-originated queries
    // (customerId null) can be rated by anyone since they aren't attributed.
    if (query.customerId && req.customer?.id !== query.customerId) {
      return res.status(403).json({ success: false, message: "You can only rate your own recommendations" });
    }

    const updated = await prisma.moodQuery.update({
      where: { id: moodQueryId },
      data: { helpful, feedbackAt: new Date() },
    });

    return res.json({ success: true, moodQueryId: updated.id, helpful: updated.helpful });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/gemini/mood/history
// A logged-in customer's past mood queries + recommendations, most recent first.
// Query params: page (default 1), limit (default 10, max 50)
export const getMoodHistory = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 10);

    const [items, total] = await Promise.all([
      prisma.moodQuery.findMany({
        where: { customerId: req.customer.id },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.moodQuery.count({ where: { customerId: req.customer.id } }),
    ]);

    return res.json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      history: items,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// GET /api/gemini/mood/trending  (admin only)
// Aggregated view of which moods are most common recently, to help admins /
// vendors understand demand patterns.
// Query params: days (default 7)
export const getTrendingMoods = async (req, res) => {
  try {
    const days = Math.max(1, Number(req.query.days) || 7);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const queries = await prisma.moodQuery.findMany({
      where: { createdAt: { gte: since }, detectedMood: { not: null } },
      select: { detectedMood: true, moodTags: true, source: true, helpful: true },
    });

    const moodCounts = {};
    const tagCounts = {};
    let helpfulYes = 0;
    let helpfulTotal = 0;

    for (const q of queries) {
      if (q.detectedMood) {
        moodCounts[q.detectedMood] = (moodCounts[q.detectedMood] || 0) + 1;
      }
      for (const tag of q.moodTags || []) {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      }
      if (typeof q.helpful === "boolean") {
        helpfulTotal += 1;
        if (q.helpful) helpfulYes += 1;
      }
    }

    const topMoods = Object.entries(moodCounts)
      .map(([mood, count]) => ({ mood, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const topTags = Object.entries(tagCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return res.json({
      success: true,
      windowDays: days,
      totalQueries: queries.length,
      helpfulRate: helpfulTotal ? Math.round((helpfulYes / helpfulTotal) * 100) : null,
      topMoods,
      topTags,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
