import { createApp } from './app.ts';

// Source entrypoint bundled into api/index.mjs by esbuild during `npm run build`
// so Vercel Node.js 22 ESM executes a single self-contained file with zero .ts import issues.
const app = createApp();
export default app;
