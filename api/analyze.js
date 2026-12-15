// Vercel Serverless Function: /api/analyze
// Keeps API keys server-side for the deployed PWA (iOS/Web).
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { base64, prompt } = req.body || {};
    if (!base64 || !prompt) {
      return res.status(400).json({ error: 'Missing image or prompt' });
    }

    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    const gatewayKey = (process.env.AI_GATEWAY_API_KEY || '').trim();

    // Option 1: Direct Gemini API via server-side env var
    if (geminiKey) {
      const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];
      let lastErr = 'Walang tugon mula sa Gemini API.';
      for (const model of models) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`;
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              role: 'user',
              parts: [
                { text: prompt },
                { inlineData: { mimeType: 'image/jpeg', data: base64 } }
              ]
            }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 1024,
              responseMimeType: 'application/json'
            }
          })
        });
        const data = await r.json().catch(() => ({}));
        const parts = data.candidates?.[0]?.content?.parts || [];
        const textPart = parts.find(p => typeof p.text === 'string' && p.text.trim()) || parts[0];
        if (r.ok && textPart && textPart.text) {
          const raw = textPart.text.trim().replace(/^```json\s*|\s*```$/g, '');
          return res.status(200).json(JSON.parse(raw));
        }
        lastErr = data.error?.message || `HTTP ${r.status}`;
      }
      return res.status(502).json({ error: lastErr });
    }

    // Option 2: Vercel AI Gateway (OpenAI-compatible vision endpoint)
    if (gatewayKey) {
      const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${gatewayKey}`
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash-lite',
          temperature: 0.2,
          max_tokens: 1024,
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64}` } }
            ]
          }]
        })
      });
      const data = await r.json().catch(() => ({}));
      const content = data.choices?.[0]?.message?.content;
      if (r.ok && content) {
        const raw = content.trim().replace(/^```json\s*|\s*```$/g, '');
        return res.status(200).json(JSON.parse(raw));
      }
      return res.status(502).json({ error: data.error?.message || `HTTP ${r.status}` });
    }

    return res.status(500).json({ error: 'Server AI key not configured.' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
};
