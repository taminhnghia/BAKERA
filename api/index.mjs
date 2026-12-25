// Zero-dependency Vercel Serverless Function entrypoint.
// Prevents FUNCTION_INVOCATION_FAILED cold-start crashes by lazily loading
// the compiled Express application (../server-dist/app.mjs) inside try/catch.
import fs from 'node:fs';
import path from 'node:path';

let cachedApp = null;
let cachedBootError = null;

function readPackageVersion() {
  try {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8');
    return JSON.parse(raw).version || '1.0.5';
  } catch {
    return '1.0.5';
  }
}

function isDatabaseConfigured() {
  return Boolean(
    (process.env.SQL_HOST && process.env.SQL_HOST.trim()) ||
      (process.env.DATABASE_URL && process.env.DATABASE_URL.trim()),
  );
}

async function loadExpressApp() {
  if (cachedApp) return { app: cachedApp, error: null };
  if (cachedBootError) return { app: null, error: cachedBootError };
  try {
    const mod = await import('../server-dist/app.mjs');
    const factory = mod.createApp || mod.default;
    cachedApp = typeof factory === 'function' ? factory() : factory;
    return { app: cachedApp, error: null };
  } catch (err) {
    cachedBootError = {
      name: err?.name || 'Error',
      code: err?.code || 'BOOT_ERROR',
      message: err?.message || String(err),
    };
    console.error('BAKERA serverless Express boot error:', cachedBootError);
    return { app: null, error: cachedBootError };
  }
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export default async function handler(req, res) {
  const urlPath = (req.url || '/').split('?')[0];
  const { app, error } = await loadExpressApp();

  // Always keep /api/health responsive even if DB or Express bundle fails to load
  if (urlPath === '/api/health') {
    if (app && !error) {
      return invokeExpressSafely(app, req, res);
    }
    return sendJson(res, 200, {
      status: 'degraded',
      version: readPackageVersion(),
      service: 'BAKERA Global Bakery Industry Ecosystem',
      serverless: true,
      databaseConfigured: isDatabaseConfigured(),
      firebaseProjectConfigured: Boolean(process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID),
      bootError: {
        name: error?.name || 'Error',
        code: error?.code || 'BOOT_ERROR',
      },
      timestamp: new Date().toISOString(),
    });
  }

  if (error || !app) {
    return sendJson(res, 503, {
      error: 'BAKERA API service failed to initialize on serverless runtime.',
      code: error?.code || 'BOOT_ERROR',
      databaseConfigured: isDatabaseConfigured(),
    });
  }

  return invokeExpressSafely(app, req, res);
}

function invokeExpressSafely(app, req, res) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    res.once('finish', finish);
    res.once('close', finish);

    try {
      app(req, res, (err) => {
        if (err) {
          console.error('BAKERA serverless invocation error:', err);
          if (!res.headersSent) {
            sendJson(res, 500, {
              error: 'Đã xảy ra lỗi nội bộ máy chủ.',
              code: 'INTERNAL_SERVER_ERROR',
            });
          } else {
            res.end();
          }
        }
        finish();
      });
    } catch (err) {
      console.error('BAKERA serverless synchronous crash:', err);
      if (!res.headersSent) {
        sendJson(res, 500, {
          error: 'Đã xảy ra lỗi khi xử lý yêu cầu.',
          code: 'SERVERLESS_HANDLER_ERROR',
        });
      }
      finish();
    }
  });
}
