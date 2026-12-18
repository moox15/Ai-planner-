import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { isGeminiConfigured } from './server/geminiClient.ts';
import { workoutPlanRouter } from './server/routes/workoutPlanRoutes.ts';
import { nutritionRouter } from './server/routes/nutritionRoutes.ts';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT ?? 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'fait-gemini-workout-generator',
      gemini_configured: isGeminiConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', workoutPlanRouter);
  app.use('/api', nutritionRouter);

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FAIT Gemini Workout Generator listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FAIT server:', err);
  process.exit(1);
});
