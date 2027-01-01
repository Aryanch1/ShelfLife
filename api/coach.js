// ShelfLife coach endpoint (Vercel serverless, Node).
// Calls Google Gemini (gemini-3.5-flash-lite) server side with the
// GEMINI_API_KEY environment variable. The key never reaches the
// client. Without a key (or on any failure) it returns a labelled
// DEMO reply built from the shelf data, source: "demo".
const SYSTEM_PROMPT =
  'You are a plain words shelf coach for ShelfLife, an expiry tracker for pantry, fridge, medicine cabinet, cosmetics and household items. ' +
  'Reply with ONLY a JSON object, no markdown fences, with fields message (string under 160 words, warm and concrete; ' +
  'use-first = what to cook or use first, storage = storage tips, donate = donate window suggestions) ' +
  'and tips (array of 3 short sentences). General guidance only: follow package dates, when in doubt throw it out, ' +
  'not medical advice and not food safety advice. Never tell anyone expired food or medicine is safe.';

function daysUntil(expiryDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(expiryDate || ''));
  if (!m) return NaN;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const expiry = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Math.round((expiry - today) / 86400000);
}
function sortedItems(items) {
  return (Array.isArray(items) ? items : []).slice().sort((a, b) => {
    const da = daysUntil(a.expiryDate); const db = daysUntil(b.expiryDate);
    return (Number.isNaN(da) ? -9999 : da) - (Number.isNaN(db) ? -9999 : db);
  });
}
function demoCoach(kind, items, note) {
  const extra = note && note.trim() ? ' You said: "' + note.trim() + '".' : '';
  const active = sortedItems(items);
  if (!active.length) {
    return {
      message: 'Your shelf is empty right now. Add the first item with its package date and I will sort what to use first.' + extra,
      tips: ['Start with the fridge door, where forgotten food hides.',
        'Copy the date exactly as printed on the package.',
        'General guidance only. When in doubt, throw it out.'],
      source: 'demo',
    };
  }
  if (kind === 'donate') {
    const candidates = active.filter((i) => i.category === 'pantry' && !i.openedDate && daysUntil(i.expiryDate) >= 3 && daysUntil(i.expiryDate) <= 30);
    if (!candidates.length) {
      return {
        message: 'Nothing is in the donate window right now. The window is unopened shelf stable pantry food with 3 to 30 days left.' + extra,
        tips: ['Check the back of the pantry for sealed cans and packets.',
          'Donate before the last week so the food can still be used.',
          'Never donate opened or expired food.'],
        source: 'demo',
      };
    }
    return {
      message: candidates.length + ' item(s) are in the donate window: ' + candidates.map((i) => i.name).join(', ') + '. Each one is unopened pantry food with enough days left for someone else to use it well.' + extra,
      tips: ['Check the package is sealed and undamaged before donating.',
        'Drop it off this week, while the window is open.',
        'Mark it donated here so your waste saved counter grows.'],
      source: 'demo',
    };
  }
  if (kind === 'storage') {
    return {
      message: 'Start with ' + active[0].name + '. Keep it at the front where you see it, oldest in front, newest behind. Most food waste is forgotten food, so a visible front row beats a perfect system.' + extra,
      tips: ['Write the opened date on anything you open.',
        'Store cool, dry and dark, away from bathroom steam for medicine.',
        'General guidance only. Follow the package storage instructions.'],
      source: 'demo',
    };
  }
  const first = active[0];
  const days = daysUntil(first.expiryDate);
  const lead = days < 0
    ? first.name + ' is past its date. When in doubt, throw it out.'
    : days === 0
      ? 'Use ' + first.name + ' today, before anything else on the shelf.'
      : 'Plan ' + first.name + ' first; it has ' + days + ' day(s) left.';
  return {
    message: lead + ' A visible countdown turns waste into dinner.' + extra,
    tips: ['Cook or use the top of the list first, every time.',
      'Move anything expiring today to the front row now.',
      'General guidance only. Follow package dates, and when in doubt, throw it out.'],
    source: 'demo',
  };
}

async function liveCoach(kind, items, note, apiKey) {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
    body: JSON.stringify({
      model: 'gemini-3.5-flash-lite',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: JSON.stringify({ kind, items: sortedItems(items).slice(0, 30), note: note || '' }) },
      ],
      response_format: { type: 'json_object' },
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!text) return null;
  const parsed = JSON.parse(text);
  if (!parsed.message) return null;
  return { message: String(parsed.message), tips: Array.isArray(parsed.tips) ? parsed.tips.map(String).slice(0, 3) : [], source: 'live' };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST only' }); return; }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const kind = ['use-first', 'storage', 'donate'].includes(body.kind) ? body.kind : 'use-first';
  const items = Array.isArray(body.items) ? body.items : [];
  const note = typeof body.note === 'string' ? body.note.slice(0, 500) : '';
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (apiKey) {
    try {
      const live = await liveCoach(kind, items, note, apiKey);
      if (live) { res.status(200).json(live); return; }
    } catch { /* fall through to demo */ }
  }
  res.status(200).json(demoCoach(kind, items, note));
};
