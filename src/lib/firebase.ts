import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

const EXPLICIT_DEMO_ROLE_KEY = 'bakera_explicit_demo_role';

export function getExplicitDemoRole(): string | null {
  try {
    return sessionStorage.getItem(EXPLICIT_DEMO_ROLE_KEY);
  } catch {
    return null;
  }
}

export function setExplicitDemoRole(role: string | null): void {
  try {
    if (role) {
      sessionStorage.setItem(EXPLICIT_DEMO_ROLE_KEY, role);
    } else {
      sessionStorage.removeItem(EXPLICIT_DEMO_ROLE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted iframes
  }
}

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider);

export const signInWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email.trim(), password);

export async function registerWithEmail(email: string, password: string, fullName: string) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (fullName.trim()) {
    await updateProfile(credential.user, { displayName: fullName.trim() });
  }
  try {
    await sendEmailVerification(credential.user);
  } catch {
    // Verification email send failure should not block account creation
  }
  return credential;
}

export async function sendVerificationEmail() {
  if (!auth.currentUser) throw new Error('Chưa đăng nhập');
  await sendEmailVerification(auth.currentUser);
}

export const resetPasswordEmail = (email: string) => sendPasswordResetEmail(auth, email.trim());

export const logOut = async () => {
  setExplicitDemoRole(null);
  await signOut(auth);
};

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  await auth.authStateReady();
  const user = auth.currentUser;
  const headers = new Headers(init.headers);
  if (user) {
    const token = await user.getIdToken();
    headers.set('Authorization', `Bearer ${token}`);
  } else {
    // Only send explicit demo header when user intentionally activated local demo sandbox.
    // Server ignores this header in production or whenever DEMO_MODE !== 'true'.
    const demoRole = getExplicitDemoRole();
    if (demoRole) {
      headers.set('x-bakera-demo-role', demoRole);
    }
  }
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
