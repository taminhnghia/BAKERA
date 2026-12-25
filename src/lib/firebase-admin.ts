import fs from 'fs';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

function resolveFirebaseProjectId(): string | undefined {
  const fromEnv =
    process.env['FIREBASE_PROJECT_ID'] ||
    process.env['VITE_FIREBASE_PROJECT_ID'] ||
    process.env['GOOGLE_CLOUD_PROJECT'];
  if (fromEnv && fromEnv.trim()) {
    return fromEnv.trim();
  }

  try {
    const configUrl = new URL('../../firebase-applet-config.json', import.meta.url);
    const raw = fs.readFileSync(configUrl, 'utf8');
    const parsed = JSON.parse(raw) as { projectId?: string };
    return parsed.projectId;
  } catch {
    return undefined;
  }
}

const projectId = resolveFirebaseProjectId();

const adminApp = getApps().length
  ? getApp()
  : initializeApp(projectId ? { projectId } : {});

export const adminAuth = getAuth(adminApp);
