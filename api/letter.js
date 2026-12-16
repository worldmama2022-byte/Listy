export default async function handler(req, res) {
 if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

 const { type, story, name } = req.body || {};
 if (!story || story.length < 10) {
 return res.status(400).json({ error: 'Опишіть ситуацію детальніше' });
 }
 if (story.length > 3000) {
 return res.status(400).json({ error: 'Занадто довгий текст' });
 }

 const system = 'Jesteś ekspertem od pisania oficjalnych pism w języku polskim. ' +
 'Użytkownik opisuje sytuację po ukraińsku lub rosyjsku. ' +
 'Napisz kompletne, uprzejme, formalne pismo po polsku: miejscowość i data jako miejsce do uzupełnienia, ' +
 'dane nadawcy, dane adresata, temat pisma, treść z jasnym przedstawieniem sprawy, konkretna prośba, ' +
 'formuła zakończenia i podpis. Nie wymyślaj faktów, numerów ani dat. ' +
 'Brakujące dane zostaw w nawiasach kwadratowych. ' +
 'Na końcu dodaj krótkie tłumaczenie treści pisma na język ukraiński.';

 const prompt = 'Adresat: ' + type + '\nImię i nazwisko nadawcy: ' + (name || '[do uzupełnienia]') + '\nOpis sytuacji: ' + story;

 const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + process.env.GEMINI_API_KEY;

 const r = await fetch(url, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 systemInstruction: { parts: [{ text: system }] },
 contents: [{ role: 'user', parts: [{ text: prompt }] }]
 })
 });

 const data = await r.json();
 if (!r.ok) return res.status(500).json({ error: 'Помилка моделі' });
 const text = data.candidates && data.candidates[0] && data.candidates[0].content.parts[0].text;
 res.status(200).json({ letter: text || 'Порожня відповідь' });
}
