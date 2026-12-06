import { restaurants } from '../data/restaurants';
import { foodDatabase } from '../data/foodDatabase';

const STOP_WORDS = new Set([
  'the', 'and', 'you', 'have', 'any', 'what', 'are', 'for', 'with', 'can', 'get', 'want', 'some', 'food', 'order',
  'show', 'tell', 'about', 'there', 'your', 'please', 'give', 'need', 'looking', 'best', 'good', 'eat', 'something',
  'menu', 'item', 'items', 'does', 'how', 'much', 'under', 'below', 'within', 'less', 'than',
]);

const has = (text, pattern) => pattern.test(text);

// Offline "brain" used when there is no Gemini key or the API call fails.
export function localFallback(message, db = foodDatabase, rests = restaurants) {
  const lower = message.toLowerCase();

  if (has(lower, /tiffin|subscri/)) {
    return '🍱 We have 3 Tiffin plans: Basic (₹80/day), Standard (₹120/day) and Premium (₹180/day). Choose 1 week, 15 days or 1 month (up to 10% off) on the Tiffin page!';
  }
  if (has(lower, /group|split|room/)) {
    return `👥 Group Ordering is easy: create a room, share the Room ID, everyone adds items from our ${rests.length} restaurants to one cart and the bill splits automatically!`;
  }
  if (has(lower, /offer|discount|promo|coupon|deal|cashback/)) {
    return '🔥 Use code **CHATORA50** for 50% off your first order (up to ₹100). Apply it in your cart!';
  }
  if (has(lower, /diet|bmi|weight|healthy|protein/)) {
    return '🥗 Our Diet Plans page has a BMI calculator that recommends meals for Weight Loss, Weight Gain, Muscle Build, Healthy Living, Diabetic and Heart Healthy goals.';
  }
  if (has(lower, /deliver|how long|how fast|eta/)) {
    return '🛵 Delivery is free and usually takes 10-35 minutes depending on the restaurant. Each restaurant page shows its exact time.';
  }
  if (has(lower, /best restaurant|top rated|top restaurant|highest rated|popular|recommend/)) {
    const top = [...rests].sort((a, b) => b.rating - a.rating).slice(0, 3);
    return `⭐ Top rated right now:\n${top.map((r) => `• **${r.name}** (${r.rating}) - ${r.cuisine}`).join('\n')}`;
  }

  const priceMatch = lower.match(/(?:under|below|within|less than|upto|up to)\s*₹?\s*(\d+)/);
  if (priceMatch) {
    const limit = Number(priceMatch[1]);
    const picks = db.filter((i) => i.price <= limit).sort((a, b) => b.price - a.price).slice(0, 4);
    if (picks.length) {
      return `💸 Under ₹${limit}:\n${picks.map((m) => `• **${m.name}** from ${m.restaurant} (₹${m.price})`).join('\n')}\nTry the Budget page for the full list!`;
    }
    return `😕 I couldn't find dishes under ₹${limit}. Try a slightly higher budget!`;
  }
  if (has(lower, /budget|cheap|affordable/)) {
    return '💸 On a tight budget? Head to the Budget page, enter how much you want to spend and we will show every dish under that limit.';
  }

  // Search the dish database by keywords.
  const tokens = lower
    .split(/[^a-z0-9']+/)
    .map((t) => t.replace(/'s$/, '').replace(/s$/, ''))
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  if (tokens.length) {
    const scored = db
      .map((item) => {
        const haystack = `${item.name} ${item.restaurant} ${item.desc}`.toLowerCase();
        return { item, score: tokens.filter((t) => haystack.includes(t)).length };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.item.price - b.item.price);
    if (scored.length) {
      const top = scored.slice(0, 3);
      let reply = '🍽️ Here is what I found for you:\n' + top.map(({ item }) => `• **${item.name}** from ${item.restaurant} (₹${item.price})`).join('\n');
      if (scored.length > 3) reply += `\n\nAnd ${scored.length - 3} more options on the Restaurants page!`;
      return reply;
    }
  }

  if (has(lower, /\b(hi|hello|hey|namaste|hola)\b/)) {
    return '👋 Hello! I am ChatoraBot. Ask me about Tiffins, the Budget Finder, Group Orders, Diet Plans, or search for any dish!';
  }
  return "I'm ChatoraBot! I can help with Tiffin plans, Group Orders, Diet Plans, offers, or finding a dish. Try asking 'Do you have pizza?' 🍔";
}
