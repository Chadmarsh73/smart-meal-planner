
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const indexPath = path.join(__dirname, 'index.html');

if (!fs.existsSync(indexPath)) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Smart Meal Builder</title>
<style>
body { font-family: Arial, sans-serif; background:#f4f6f8; margin:0; padding:0; }
header { background:#1f2937; color:white; padding:16px; text-align:center; }
main { max-width:1000px; margin:auto; padding:20px; }
h2 { border-bottom:2px solid #ddd; padding-bottom:6px; }
.card { background:white; padding:16px; margin-bottom:20px; border-radius:8px; box-shadow:0 2px 5px rgba(0,0,0,0.1); }
input, select, button, textarea { padding:10px; margin:6px 0; width:100%; }
button { background:#2563eb; color:white; border:none; border-radius:6px; cursor:pointer; }
button:hover { background:#1e40af; }
.category { margin-top:10px; font-weight:bold; }
</style>
</head>
<body>
<header>
<h1>Smart Meal Builder</h1>
<p>Multi-Day & Multi-Meal Planning → AI Recipes → Categorized Shopping Lists</p>
</header>
<main>
<p>This frontend was auto-generated. Use the full version for best experience.</p>
</main>
</body>
</html>`;
  fs.writeFileSync(indexPath, html);
}

app.use(express.static(__dirname));

app.post('/api/recipe', async (req, res) => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a professional chef. Return valid JSON with title, ingredients [{name, quantity, unit, category}], and instructions[]' },
        { role: 'user', content: req.body.prompt }
      ]
    });
    res.send(completion.choices[0].message.content);
  } catch (e) {
    res.status(500).send('Recipe generation failed');
  }
});

app.get('/', (req, res) => res.sendFile(indexPath));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
