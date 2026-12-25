import { createApp } from '../src/server/app.ts';

// Vercel Serverless Function handler for all /api/* routes (no app.listen)
const app = createApp();
export default app;
