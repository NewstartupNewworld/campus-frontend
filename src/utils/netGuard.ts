import { Alert, DeviceEventEmitter } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Makes every request to the CampusConnect server more forgiving.
// The free server goes to sleep and can need up to a minute to wake up, so:
//  - a read (GET) that fails or gets a "server is starting" answer is tried again, up to 2 more times
//  - no request hangs forever: reads give up after 20 seconds each try, writes after 50 seconds
//  - the app is told whether the server is fine, waking up, or not reachable (shown as a strip at the top)
//  - when the login has ended (401), the student is signed out cleanly
const API_HOST = 'campus-backend-arfy.onrender.com';
const READ_TIMEOUT_MS = 30000;
const WRITE_TIMEOUT_MS = 50000;
const RETRY_DELAYS_MS = [1500, 4000];

// Wait about this long, plus a random part, so many phones do not all retry at the same moment
const backoff = (i: number): number => {
  const base = Math.min(8000, RETRY_DELAYS_MS[i] ?? 4000);
  return Math.round(base / 2 + Math.random() * (base / 2));
};
const NO_LOGOUT_PATHS = ['/api/auth/', '/api/social/me']; // a wrong password also answers 401 there

const originalFetch: typeof fetch = globalThis.fetch.bind(globalThis);

type NetState = 'ok' | 'waking' | 'offline';
let netState: NetState = 'ok';
let relax: ReturnType<typeof setTimeout> | null = null;

const setNet = (next: NetState) => {
  if (relax) { clearTimeout(relax); relax = null; }
  // A warning that nobody confirms again goes away by itself
  if (next !== 'ok') relax = setTimeout(() => { relax = null; setNet('ok'); }, 20000);
  if (next !== netState) {
    netState = next;
    DeviceEventEmitter.emit('net:status', next);
  }
};

let signingOut = false;
const endSession = async () => {
  if (signingOut) return;
  signingOut = true;
  try { await AsyncStorage.multiRemove(['token', 'user', 'profilePic']); } catch { /* ignore */ }
  DeviceEventEmitter.emit('auth:logout');
  Alert.alert('Signed out', 'Your session ended. Please sign in again.');
  setTimeout(() => { signingOut = false; }, 5000);
};

const urlOf = (input: RequestInfo | URL): string => {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return (input as Request).url ?? '';
};

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// A failed request does not always mean "no internet": the free server may only be asleep.
// So the phone asks a site that is always up before the app says "No connection".
let lastProbe = { at: 0, ok: true };
async function internetReachable(): Promise<boolean> {
  if (Date.now() - lastProbe.at < 5000) return lastProbe.ok;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  let ok = false;
  try {
    await originalFetch('https://www.gstatic.com/generate_204', { method: 'HEAD', signal: controller.signal });
    ok = true;
  } catch {
    ok = false;
  } finally {
    clearTimeout(timer);
  }
  lastProbe = { at: Date.now(), ok };
  return ok;
}

async function guardedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = urlOf(input);
  if (!url.includes(API_HOST)) return originalFetch(input as any, init);

  const method = String(init?.method ?? 'GET').toUpperCase();
  const isRead = method === 'GET' || method === 'HEAD';
  const canRetry = isRead && !init?.signal;
  const attempts = canRetry ? RETRY_DELAYS_MS.length + 1 : 1;
  const timeoutMs = isRead ? READ_TIMEOUT_MS : WRITE_TIMEOUT_MS;
  let lastError: unknown = new Error('Network request failed');

  for (let i = 0; i < attempts; i++) {
    const controller = init?.signal ? null : new AbortController();
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const response = await originalFetch(
        input as any,
        controller ? { ...init, signal: controller.signal } : init
      );
      if (timer) clearTimeout(timer);

      const starting = response.status === 502 || response.status === 503 || response.status === 504;
      if (starting) {
        setNet('waking');
        if (canRetry && i < attempts - 1) {
          await sleep(backoff(i));
          continue;
        }
      } else {
        setNet('ok');
      }

      if (response.status === 401 && !NO_LOGOUT_PATHS.some((p) => url.includes(p))) {
        endSession();
      }
      return response;
    } catch (err) {
      if (timer) clearTimeout(timer);
      lastError = err;
      if (i < attempts - 1) await sleep(backoff(i));
    }
  }
  setNet((await internetReachable()) ? 'waking' : 'offline');
  throw lastError;
}

try {
  Object.defineProperty(globalThis, 'fetch', { value: guardedFetch, writable: true, configurable: true });
} catch {
  // If the phone does not allow it, the normal fetch keeps working
}
// Wake the free server as soon as the app opens, so the first screens do not wait for it
originalFetch(`https://${API_HOST}/health`).catch(() => {});
// END OF FILE