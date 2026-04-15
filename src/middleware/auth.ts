import type { HttpRequest } from '@azure/functions';
import admin from 'firebase-admin';

type DecodedToken = { uid: string; email?: string; exp: number };

const CACHE_MS = 5 * 60 * 1000;
const tokenCache = new Map<string, { token: DecodedToken; cachedAt: number }>();

let initialized = false;

function initFirebase(): void {
  if (initialized) return;
  const saPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!saPath || !projectId) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_PATH and FIREBASE_PROJECT_ID required');
  }
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(saPath),
      projectId,
    });
  }
  initialized = true;
}

export class AuthError extends Error {
  constructor(public code: 'UNAUTHENTICATED' | 'FORBIDDEN', message: string) {
    super(message);
  }
}

export async function requireAuth(req: HttpRequest): Promise<{ uid: string; email?: string; appId: number }> {
  initFirebase();

  const authHeader = req.headers.get('authorization') || '';
  const match = authHeader.match(/^Bearer (.+)$/);
  if (!match) throw new AuthError('UNAUTHENTICATED', 'Missing Bearer token');
  const idToken = match[1];

  const appIdHeader = req.headers.get('x-app-id');
  if (!appIdHeader) throw new AuthError('UNAUTHENTICATED', 'Missing X-App-Id header');
  const appId = Number(appIdHeader);
  if (!Number.isInteger(appId) || appId < 1) {
    throw new AuthError('UNAUTHENTICATED', 'Invalid X-App-Id header');
  }

  const cached = tokenCache.get(idToken);
  const now = Date.now();
  if (cached && now - cached.cachedAt < CACHE_MS && cached.token.exp * 1000 > now) {
    return { uid: cached.token.uid, email: cached.token.email, appId };
  }

  const decoded = await admin.auth().verifyIdToken(idToken);
  tokenCache.set(idToken, {
    token: { uid: decoded.uid, email: decoded.email, exp: decoded.exp },
    cachedAt: now,
  });

  return { uid: decoded.uid, email: decoded.email, appId };
}
