import fs from 'fs';
import path from 'path';
import { initializeApp, getApps, getApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth, type DecodedIdToken } from 'firebase-admin/auth';

let cachedAuth: Auth | null = null;

function resolveFirebaseProjectId(): string | undefined {
  const fromEnv =
    process.env['FIREBASE_PROJECT_ID'] ||
    process.env['VITE_FIREBASE_PROJECT_ID'] ||
    process.env['GOOGLE_CLOUD_PROJECT'];
  if (fromEnv && fromEnv.trim()) {
    return fromEnv.trim();
  }

  const candidatePaths = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    new URL('../../firebase-applet-config.json', import.meta.url),
    new URL('../firebase-applet-config.json', import.meta.url),
  ];

  for (const p of candidatePaths) {
    try {
      const raw = fs.readFileSync(p, 'utf8');
      const parsed = JSON.parse(raw) as { projectId?: string };
      if (parsed.projectId) {
        return parsed.projectId;
      }
    } catch {
      // Try next candidate
    }
  }
  return undefined;
}

function getLazyAdminAuth(): Auth {
  if (cachedAuth) return cachedAuth;
  const projectId = resolveFirebaseProjectId();
  const adminApp: App = getApps().length
    ? getApp()
    : initializeApp(projectId ? { projectId } : {});
  cachedAuth = getAuth(adminApp);
  return cachedAuth;
}

export const adminAuth = {
  async verifyIdToken(token: string, checkRevoked?: boolean): Promise<DecodedIdToken> {
    return getLazyAdminAuth().verifyIdToken(token, checkRevoked);
  },
};
