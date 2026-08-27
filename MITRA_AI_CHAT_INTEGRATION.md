# MitraAI Chat Integration — Gemini (primary) + Grok (fallback)

Upgrades `/api/gemini/chat` from a hardcoded keyword-matching stand-in to a
real LLM-powered assistant with tool-calling into Postgres — using
**Gemini as the primary provider**, automatically falling back to
**Grok (xAI)** only if Gemini is unconfigured or a call fails (network,
quota, bad response). The Mood AI feature (`/api/gemini/generate`,
`/api/gemini/mood/*`) is a separate, untouched part of the same file.

## Files touched

| File | Change |
|---|---|
| `src/services/ai.service.js` | Gemini-primary / Grok-fallback chat engine. Same 5 data tools as before (menu, restaurants, coupons, my orders, order status) **plus a new `about_foodmitra` tool** so the bot can answer general "how does this app work" questions accurately instead of guessing. |
| `src/controllers/gemini.controller.js` | Only the `geminiChat` doc comment updated to reflect Gemini/Grok (the function body already just calls `chatWithMitraAI`, unchanged). Mood AI exports untouched. |
| `src/routes/gemini.routes.js` | `/chat` runs `optionalCustomerAuth` + `chatLimiter` (unchanged from prior setup). |
| `src/middleware/rateLimiter.js` | `chatLimiter` (unchanged from prior setup). |
| `.env.example` | Replaced `ANTHROPIC_*` vars with `GEMINI_CHAT_MODEL`, `GROK_API_KEY`, `GROK_MODEL`. |
| `package.json` | Removed `@anthropic-ai/sdk` (no longer used) — no new dependency needed, `@google/generative-ai` was already present for Mood AI. |

No schema changes, no migration needed, no frontend changes — `Chatbot.tsx`
still just posts `{ messages }` and reads `data.text`.

## How the fallback works

1. If `GEMINI_API_KEY` is set, try Gemini first (function-calling loop via
   `@google/generative-ai`, same package already used by Mood AI).
2. If Gemini isn't configured, or the call throws for any reason, log it
   and fall back to Grok via `GROK_API_KEY` (plain OpenAI-compatible REST
   call to `https://api.x.ai/v1/chat/completions` — no extra SDK needed).
3. If neither key is configured, `/chat` returns a clean 503 ("AI
   assistant is not configured") instead of crashing.

## Verified

- `node --check` on the service, controller, routes, and rate limiter.
- Real `npm install` + existing Jest suite — **11/11 tests still pass**.
- Isolated logic test (prisma import stubbed): confirms the 503 fallback
  fires correctly when no keys are set.
- Isolated logic test with mocked `fetch`: confirms the Grok request hits
  the right URL/model with all 6 tools in correct OpenAI tool format, and
  that a full tool-call round-trip (model asks for `about_foodmitra` →
  tool result fed back → final answer) works end-to-end.
- Confirmed `geminiGenerate` and the whole `/mood/*` pipeline remain
  byte-for-byte unchanged.

## To activate

1. `npm install` (no new dependency needed).
2. Add to your real `.env`:
   ```
   GEMINI_API_KEY=your-gemini-key
   GEMINI_CHAT_MODEL=gemini-2.0-flash
   GROK_API_KEY=your-xai-key       # optional — only used if Gemini fails
   GROK_MODEL=grok-4-fast
   ```
3. Restart the server.

## About the app info the bot gives

`about_foodmitra` in `ai.service.js` has a small hardcoded `APP_INFO` map
(ordering, tracking, coupons, refunds, vendor signup, ratings, support).
Edit that object directly as your actual product features evolve — it's
the source of truth the bot uses instead of guessing.
