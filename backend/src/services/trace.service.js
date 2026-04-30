import { getProvider, withRetry } from './rpc.service.js';
import { formatEth } from '../utils/formatters.js';
import NodeCache from 'node-cache';
import { config } from '../config/env.js';

const cache = new NodeCache({ stdTTL: config.cacheTtl });

/**
 * Attempt to get call trace using debug_traceTransaction.
 * This requires an archive node or a provider with debug API enabled.
 * Returns null gracefully if unsupported.
 */
export async function getCallTrace(txHash) {
  const cacheKey = `trace:${txHash}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const provider = getProvider();

  try {
    const raw = await withRetry(() =>
      provider.send('debug_traceTransaction', [
        txHash,
        { tracer: 'callTracer', tracerConfig: { withLog: false } },
      ])
    );

    const parsed = parseCallFrame(raw, 0);
    const result = { supported: true, trace: parsed, raw };
    cache.set(cacheKey, result);
    return result;
  } catch (err) {
    const nestedCode = err?.info?.error?.code;
    const nestedMessage = err?.info?.error?.message ?? '';
    const topLevelMessage = err?.message ?? '';
    const notSupported =
      err?.code === 'UNSUPPORTED_OPERATION' ||
      err?.operation === 'debug_traceTransaction' ||
      topLevelMessage.includes('Method not found') ||
      topLevelMessage.includes('not supported') ||
      topLevelMessage.includes('does not exist/is not available') ||
      err?.code === -32601 ||
      err?.code === -32000 ||
      nestedCode === -32601 ||
      nestedCode === -32000 ||
      nestedMessage.includes('Method not found') ||
      nestedMessage.includes('not available');

    if (notSupported) {
      const result = { supported: false, trace: null, raw: null };
      cache.set(cacheKey, result);
      return result;
    }
    throw err;
  }
}

function parseCallFrame(frame, depth) {
  if (!frame) return null;
  return {
    type: frame.type ?? 'CALL',
    from: frame.from ?? null,
    to: frame.to ?? null,
    value: frame.value ? formatEth(BigInt(frame.value)) : '0',
    valueRaw: frame.value ?? '0x0',
    gas: frame.gas ?? null,
    gasUsed: frame.gasUsed ?? null,
    input: frame.input ?? '0x',
    output: frame.output ?? null,
    error: frame.error ?? null,
    revertReason: frame.revertReason ?? null,
    depth,
    calls: Array.isArray(frame.calls)
      ? frame.calls.map((child) => parseCallFrame(child, depth + 1))
      : [],
  };
}
