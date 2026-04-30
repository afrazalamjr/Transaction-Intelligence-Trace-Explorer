import { JsonRpcProvider } from 'ethers';
import { config } from '../config/env.js';

let _provider = null;

export function getProvider() {
  if (!_provider) {
    if (!config.rpcUrl) {
      throw new Error('RPC_URL is not configured. Set it in your .env file.');
    }
    _provider = new JsonRpcProvider(config.rpcUrl);
  }
  return _provider;
}

/**
 * Retry wrapper for provider calls.
 * Retries up to `maxRetries` times on rate-limit (429) or network errors.
 */
export async function withRetry(fn, maxRetries = 3, delayMs = 500) {
  let lastErr;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const isRateLimit = err?.code === 429 || err?.message?.includes('429') || err?.message?.includes('rate limit');
      if (!isRateLimit && i > 0) throw err;
      await new Promise((r) => setTimeout(r, delayMs * (i + 1)));
    }
  }
  throw lastErr;
}
