// Vercel serverless function: keeps GEMINI_API_KEY on the server.
// The browser calls POST /api/chat with { history, systemInstruction }.
const MODEL = 'gemini-flash-latest';
const MAX_TURNS = 20;
const MAX_TEXT = 1000;
const MAX_SYSTEM = 4000;

function validate(body) {
  const { history, systemInstruction } = body ?? {};
  if (!Array.isArray(history) || history.length === 0 || history.length > MAX_TURNS) return 'Invalid history';
  if (typeof systemInstruction !== 'string' || systemInstruction.length > MAX_SYSTEM) return 'Invalid system instruction';
  for (const turn of history) {
    const text = turn?.parts?.[0]?.text;
    if (!['user', 'model'].includes(turn?.role) || typeof text !== 'string' || text.length > MAX_TEXT) {
      return 'Invalid message';
    }
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'Chat service is not configured' });

  const problem = validate(req.body);
  if (problem) return res.status(400).json({ error: problem });

  try {
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: req.body.systemInstruction }] },
        contents: req.body.history,
        generationConfig: { temperature: 0.7, maxOutputTokens: 400 },
      }),
    });
    if (!upstream.ok) return res.status(502).json({ error: `Upstream error ${upstream.status}` });
    const data = await upstream.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) return res.status(502).json({ error: 'Empty response' });
    return res.status(200).json({ reply });
  } catch {
    return res.status(502).json({ error: 'Could not reach the AI service' });
  }
}
