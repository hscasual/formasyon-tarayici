export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Sadece POST kabul edilir" });
  }

  try {
    const { prompt, imageBase64, mimeType } = req.body || {};
    if (!imageBase64 || !prompt) {
      return res.status(400).json({ error: "Eksik veri" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY tanımlı değil" });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: mimeType || "image/jpeg",
                    data: imageBase64
                  }
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Model hatası" });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    return res.status(200).json({ result: text });
  } catch (err) {
    return res.status(500).json({ error: "Sunucu hatası" });
  }
}