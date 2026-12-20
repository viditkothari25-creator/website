import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

type ChatMode = 'recipe' | 'experience' | 'paper' | 'open';

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface RecipeContextPayload {
  id?: string;
  name?: string;
  productType?: string;
  milletVarietyName?: string;
  incorporationPct?: number;
  totalFlourGrams?: number;
  milletFlourGrams?: number;
  secondaryFlourName?: string;
  secondaryFlourGrams?: number;
  servings?: number;
  objective?: string;
  nutritionPerServing?: {
    calories?: number;
    protein?: number;
    carbohydrates?: number;
    fat?: number;
    fibre?: number;
  };
}

interface ExperienceMetaPayload {
  rating?: number;
  texture?: string;
  moisture?: string;
  sweetness?: string;
}

const VALID_MODES = new Set<ChatMode>(['recipe', 'experience', 'paper', 'open']);

const MODE_INSTRUCTIONS: Record<ChatMode, string> = {
  recipe:
    'Focus on creating practical, prompt-based millet bakery recipes tailored to the user’s constraints. Present a clear recipe title, flour blend breakdown in grams and percentage, full ingredient quantities in grams, step-by-step preparation instructions, approximate per-serving nutritional estimate (clearly marked as illustrative and not lab-validated), and baking tips for millet hydration and crumb structure.',
  experience:
    'The user is sharing their real baking, tasting, or panel experience. Acknowledge their observation warmly, diagnose the likely cereal-science cause (starch gelatinization, bran hydration, lipid balance, leavening, baking temperature, or moisture loss), and suggest concrete, testable adjustments for the next batch.',
  paper:
    'Assist as a scientific food-research co-writer. Help structure abstracts, methodology paragraphs, formulation rationales, discussion points, limitations statements, and sensory/validation interpretations in clear academic prose. Clearly distinguish illustrative values from experimentally verified results.',
  open:
    'Engage in a helpful, concise 1-on-1 conversation about millet bakery science, ingredient substitutions, nutrition, sensory testing, research design, or recipe brainstorming.',
};

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function buildSystemInstruction(
  mode: ChatMode,
  recipeContext: RecipeContextPayload | null,
  experienceMeta: ExperienceMetaPayload | null
): string {
  const lines: string[] = [
    'You are the 1-on-1 AI Research Partner inside MILLET AI, an intelligent millet-based bakery research and formulation platform.',
    'Keep responses clear, grounded, practical, and well-structured using simple headings, bullet points, or numbered steps (no raw HTML).',
    'Never fabricate laboratory certifications or claim nutritional estimates are scientifically validated; label estimates as approximate/illustrative when giving numbers.',
    MODE_INSTRUCTIONS[mode],
  ];

  if (recipeContext && recipeContext.name) {
    const n = recipeContext.nutritionPerServing;
    lines.push(
      '',
      'Currently attached formulation context:',
      `- Recipe: ${sanitizeString(recipeContext.name, 120)} (${sanitizeString(recipeContext.id, 40) || 'no ID'})`,
      `- Product: ${sanitizeString(recipeContext.productType, 40)} | Objective: ${sanitizeString(recipeContext.objective, 40)}`,
      `- Flour blend: ${Number(recipeContext.incorporationPct) || 0}% ${sanitizeString(recipeContext.milletVarietyName, 60)} (${Number(recipeContext.milletFlourGrams) || 0} g) + ${Number(recipeContext.secondaryFlourGrams) || 0} g ${sanitizeString(recipeContext.secondaryFlourName, 60) || 'secondary flour'} (${Number(recipeContext.totalFlourGrams) || 0} g total)`,
      `- Servings: ${Number(recipeContext.servings) || 0}`,
      n
        ? `- Estimated nutrition per serving: ${Number(n.calories) || 0} kcal, ${Number(n.protein) || 0} g protein, ${Number(n.carbohydrates) || 0} g carbs, ${Number(n.fat) || 0} g fat, ${Number(n.fibre) || 0} g fibre (illustrative)`
        : ''
    );
  }

  if (experienceMeta && mode === 'experience') {
    const details: string[] = [];
    if (typeof experienceMeta.rating === 'number' && Number.isFinite(experienceMeta.rating)) {
      details.push(`Overall rating: ${Math.min(9, Math.max(1, Math.round(experienceMeta.rating)))}/9 hedonic`);
    }
    if (experienceMeta.texture) details.push(`Texture: ${sanitizeString(experienceMeta.texture, 60)}`);
    if (experienceMeta.moisture) details.push(`Moisture: ${sanitizeString(experienceMeta.moisture, 60)}`);
    if (experienceMeta.sweetness) details.push(`Sweetness: ${sanitizeString(experienceMeta.sweetness, 60)}`);
    if (details.length > 0) {
      lines.push('', `User baking experience snapshot: ${details.join(' | ')}`);
    }
  }

  return lines.filter(Boolean).join('\n');
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/research-chat', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets and try again.',
        });
        return;
      }

      const body = req.body ?? {};
      const rawMessages = body.messages;
      if (!Array.isArray(rawMessages) || rawMessages.length === 0 || rawMessages.length > 30) {
        res.status(400).json({ error: 'Please provide between 1 and 30 chat messages.' });
        return;
      }

      const messages: IncomingMessage[] = [];
      for (const item of rawMessages) {
        if (
          !item ||
          (item.role !== 'user' && item.role !== 'assistant') ||
          typeof item.text !== 'string'
        ) {
          res.status(400).json({ error: 'Invalid message format.' });
          return;
        }
        const text = sanitizeString(item.text, 4000);
        if (!text) continue;
        messages.push({ role: item.role, text });
      }

      if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
        res.status(400).json({ error: 'The latest message must be a non-empty user prompt.' });
        return;
      }

      const mode: ChatMode = VALID_MODES.has(body.mode) ? body.mode : 'open';
      const recipeContext: RecipeContextPayload | null =
        body.recipeContext && typeof body.recipeContext === 'object' ? body.recipeContext : null;
      const experienceMeta: ExperienceMetaPayload | null =
        body.experienceMeta && typeof body.experienceMeta === 'object' ? body.experienceMeta : null;

      const systemInstruction = buildSystemInstruction(mode, recipeContext, experienceMeta);

      const inputPayload =
        messages.length === 1
          ? messages[0].text
          : messages.map((m) =>
              m.role === 'user'
                ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.text }] }
                : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.text }] }
            );

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputPayload,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'The AI assistant returned an empty response. Please try rephrasing your prompt.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const message =
        err instanceof Error ? err.message : 'Unexpected server error while contacting Gemini API.';

      if (status === 403 || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error:
            'The configured API key was rejected. Please verify your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'API rate limit or quota reached. Please wait a moment and try again, or check your billing settings in Settings > Secrets.',
        });
        return;
      }

      console.error('Error in /api/research-chat:', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: 'Could not generate a response right now. Please try again in a moment.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MILLET AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
