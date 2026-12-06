import { restaurants } from '../data/restaurants';
import { foodDatabase } from '../data/foodDatabase';
import { fetchJSON } from './httpClient';

const MODEL = 'gemini-flash-latest';

// Two ways to enable live AI answers:
//  - VITE_GEMINI_API_KEY: the browser calls Google directly (key visible to users - demo only)
//  - VITE_USE_GEMINI_PROXY=true: the browser calls our /api/chat serverless function (key stays on the server)
const proxyEnabled = () => import.meta.env.VITE_USE_GEMINI_PROXY === 'true';
export const hasGeminiKey = () => Boolean(import.meta.env.VITE_GEMINI_API_KEY) || proxyEnabled();

export const SYSTEM_INSTRUCTION = `You are ChatoraBot, a friendly AI assistant for ChatoraAF - a premium food delivery website for Chitkara University, Patiala.

You ONLY answer questions related to:
- Food ordering, menus, and recommendations
- Tiffin subscription plans:
    • Basic Tiffin - 2 Roti, Sabzi, Dal, Rice → ₹80/day
    • Standard Tiffin - 4 Roti, 2 Sabzi, Dal, Rice, Salad → ₹120/day
    • Premium Tiffin - Full Meal, Special Dish, Sweet → ₹180/day
  Durations: 1 week, 15 days (5% off), 1 month (10% off). Both meals costs 1.8x.
- Diet plans: an interactive BMI calculator that recommends meal plans for Weight Gain, Weight Loss, Muscle Build, Healthy Living, Diabetic and Heart Healthy.
- Budget Food Finder: users enter a budget and instantly find dishes under that price.
- Group Ordering: create/join a room with a Room ID, everyone adds items to a shared cart and the bill splits equally.
- Restaurants: ${foodDatabase.length} items across ${restaurants.length} restaurants: ${restaurants.map((r) => r.name).join(', ')}.
- Offers: code CHATORA50 gives 50% off the first order (up to ₹100).
- Payment, cart, and checkout questions

If someone asks ANYTHING not related to food, restaurants, delivery, diet, or this app - reply:
"I'm ChatoraBot and I can only help with food and delivery questions! 🍔 Try asking me about our menu, tiffin plans, or delivery times."

Always be friendly, helpful, and use 1-2 emojis per reply. Keep answers concise and clear.`;

// history: [{ role: 'user' | 'model', parts: [{ text }] }]
export async function askGemini(history) {
  if (proxyEnabled()) {
    const data = await fetchJSON('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ history, systemInstruction: SYSTEM_INSTRUCTION }),
      retries: 1,
    });
    if (!data?.reply) throw new Error('Empty response from chat service');
    return data.reply;
  }
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': import.meta.env.VITE_GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents: history,
      generationConfig: { temperature: 0.7, maxOutputTokens: 400 },
    }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `HTTP ${response.status}`);
  }
  const data = await response.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) throw new Error('Empty response from Gemini');
  return reply;
}
