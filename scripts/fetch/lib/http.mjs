/*
 * HTTP helpers shared by the fetch jobs.
 *
 * Every request carries a descriptive User-Agent, has a hard timeout and is
 * retried a few times with a growing pause, so a slow public API is treated
 * gently and a dead one fails the job in bounded time. The throttle keeps a
 * job under a source's request-per-minute limit.
 *
 * api.cepik.gov.pl still negotiates TLS with a 1024-bit Diffie-Hellman key,
 * which Node's default security level refuses. getJsonLegacyTls() lowers the
 * level for that one connection only; every other request keeps the default.
 */
import https from 'node:https';
export const USER_AGENT =
  'Fleetscope/1.0 (+https://github.com/dawidolko/Fleetscope-Platform-SvelteKit)';

export class HttpError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function request(url, { timeoutMs = 60000, retries = 2, accept = '*/*' } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    if (attempt > 0) await sleep(2000 * attempt);
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: accept },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) {
        throw new HttpError(
          `${response.status} ${response.statusText} for ${url}`,
          response.status,
        );
      }
      return response;
    } catch (error) {
      lastError = error;
      const status = error instanceof HttpError ? error.status : 0;
      if (status >= 400 && status < 500 && status !== 429) break;
    }
  }
  throw lastError;
}

export async function getJson(url, options = {}) {
  const response = await request(url, { ...options, accept: 'application/json' });
  return response.json();
}

export async function getBytes(url, options = {}) {
  const response = await request(url, options);
  return new Uint8Array(await response.arrayBuffer());
}

export function createThrottle(perMinute) {
  const gap = Math.ceil(60000 / perMinute);
  let next = 0;
  return async function wait() {
    const now = Date.now();
    const at = Math.max(now, next);
    next = at + gap;
    if (at > now) await sleep(at - now);
  };
}

function legacyTlsGet(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        ciphers: 'DEFAULT@SECLEVEL=1',
        timeout: timeoutMs,
      },
      (response) => {
        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          if (response.statusCode < 200 || response.statusCode >= 300) {
            reject(new HttpError(`${response.statusCode} for ${url}`, response.statusCode));
            return;
          }
          try {
            resolve(JSON.parse(body));
          } catch {
            reject(new Error(`Not JSON from ${url}`));
          }
        });
      },
    );
    req.on('timeout', () => req.destroy(new Error(`Timed out after ${timeoutMs} ms: ${url}`)));
    req.on('error', reject);
  });
}

export async function getJsonLegacyTls(url, { timeoutMs = 60000, retries = 2 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    if (attempt > 0) await sleep(2000 * attempt);
    try {
      return await legacyTlsGet(url, timeoutMs);
    } catch (error) {
      lastError = error;
      const status = error instanceof HttpError ? error.status : 0;
      if (status >= 400 && status < 500 && status !== 429) break;
    }
  }
  throw lastError;
}
