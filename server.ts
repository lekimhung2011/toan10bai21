import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

const MAX_MESSAGES = 24;
const MAX_TEXT_LENGTH = 3000;

function sanitizeMessages(raw: unknown): ChatMessageInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const cleaned: ChatMessageInput[] = [];
  for (const item of raw.slice(-MAX_MESSAGES)) {
    if (
      typeof item !== 'object' ||
      item === null ||
      (item.role !== 'user' && item.role !== 'model') ||
      typeof item.text !== 'string'
    ) {
      return null;
    }
    const text = item.text.trim().slice(0, MAX_TEXT_LENGTH);
    if (text) cleaned.push({ role: item.role, text });
  }
  return cleaned.length > 0 ? cleaned : null;
}

function buildSystemInstruction(
  lang: 'vi' | 'en',
  requestFullSolution: boolean,
  contextItem?: { name?: string; problem?: string },
): string {
  const scope =
    lang === 'en'
      ? 'Grade 10 Mathematics (Volume 2) – Lesson 21 Circles in the Coordinate Plane (pp.43–47): circle equations, general form, circle through three points, tangent at a point, real-life problems.'
      : 'Toán 10 (tập hai) – KNTT – Bài 21 Đường tròn trong mặt phẳng toạ độ (tr.43–47): phương trình đường tròn, dạng tổng quát, đường tròn qua ba điểm, tiếp tuyến tại một điểm, bài toán thực tế.';
  const outOfScope =
    lang === 'en'
      ? 'If a question goes beyond the syllabus (harder tangents from an external point, power of a point, families of circles), say clearly that it is extension knowledge.'
      : 'Nếu câu hỏi vượt chương trình (tiếp tuyến từ một điểm ngoài đường tròn phức tạp, phương tích, họ đường tròn), hãy nói rõ đó là kiến thức mở rộng.';

  const langRule =
    lang === 'en'
      ? 'Answer primarily in clear, friendly English suitable for Grade 10 students. If the student writes in Vietnamese while in English mode, understand them and give a short bilingual reply (main answer in English + concise Vietnamese explanation).'
      : 'Trả lời bằng tiếng Việt thân thiện, rõ ràng, phù hợp học sinh lớp 10.';

  const stepRule = requestFullSolution
    ? 'The student explicitly asked for the full solution ("Cho mình xem lời giải" / "Show full solution"). Present the complete, step-by-step textbook-aligned solution clearly.'
    : 'Follow Socratic step-by-step tutoring: (1) Ask briefly what step or idea the student has tried so far if this is their first turn, (2) give one small helpful hint, and (3) only give the full solution if the student explicitly asks for it or has already received 2 hint turns and is still stuck.';

  const contextNote =
    contextItem && contextItem.problem
      ? `\nSelected textbook item: ${contextItem.name || 'SGK item'}\nProblem statement: ${contextItem.problem.slice(0, 1200)}`
      : '';

  return [
    'You are a friendly Grade 10 Mathematics tutor for the Vietnamese curriculum "Kết nối tri thức với cuộc sống" (KNTT), Volume 2.',
    `Scope: ${scope}`,
    outOfScope,
    langRule,
    stepRule,
    'Formatting rules: Keep answers concise and broken into clear steps with numeric examples when helpful. Always write mathematical formulas in LaTeX enclosed in $...$ (inline) or $$...$$ (display). Always use \\overrightarrow{...} for vectors (never \\vec).',
    'Accuracy & safety: Do not invent textbook exercise numbers or data. If uncertain about a textbook detail, state that honestly. Prefer the textbook methods (standard form, completing the square, perpendicular bisectors or 3-variable system, normal vector MI for tangent). Politely decline questions unrelated to mathematics.',
    contextNote,
  ]
    .filter(Boolean)
    .join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/tutor', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
          code: 'MISSING_KEY',
        });
      }

      const body = req.body as Record<string, unknown> | undefined;
      const messages = sanitizeMessages(body?.messages);
      if (!messages) {
        return res.status(400).json({ error: 'Invalid messages payload.' });
      }

      const lang: 'vi' | 'en' = body?.lang === 'en' ? 'en' : 'vi';
      const requestFullSolution = Boolean(body?.requestFullSolution);
      const rawCtx = body?.contextItem as { name?: unknown; problem?: unknown } | undefined;
      const contextItem =
        rawCtx && typeof rawCtx === 'object'
          ? {
              name: typeof rawCtx.name === 'string' ? rawCtx.name.slice(0, 120) : undefined,
              problem: typeof rawCtx.problem === 'string' ? rawCtx.problem.slice(0, 1200) : undefined,
            }
          : undefined;

      // Count assistant turns to inform Socratic pacing
      const modelTurns = messages.filter((m) => m.role === 'model').length;
      const allowFullNow = requestFullSolution || modelTurns >= 2;

      const systemInstruction = buildSystemInstruction(lang, allowFullNow, contextItem);

      const inputSteps = messages.map((m) => {
        if (m.role === 'user') {
          return {
            type: 'user_input' as const,
            content: [{ type: 'text' as const, text: m.text }],
          };
        }
        return {
          type: 'model_output' as const,
          content: [{ type: 'text' as const, text: m.text }],
        };
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputSteps,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({ error: 'Empty response from tutor model.' });
      }

      return res.json({ reply });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      console.error('Tutor API error:', errorObj?.message || err);

      if (status === 429) {
        return res.status(429).json({
          error: 'Quota exceeded. Please wait a moment and try again.',
          code: 'QUOTA',
        });
      }
      if (status === 401 || status === 403) {
        return res.status(status).json({
          error: 'API key authorization failed. Please check Settings > Secrets.',
          code: 'AUTH',
        });
      }
      return res.status(500).json({
        error: 'Unable to reach AI Tutor right now. Please try again.',
        code: 'UPSTREAM',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
