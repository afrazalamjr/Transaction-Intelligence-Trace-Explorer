import { getProvider, withRetry } from './rpc.service.js';
import NodeCache from 'node-cache';
import { config } from '../config/env.js';

const cache = new NodeCache({ stdTTL: config.cacheTtl });

/**
 * Get nonce context for an address at a given block.
 * Returns current nonce and last N transactions from Etherscan if API key is available,
 * otherwise returns only nonce info.
 */
export async function getNonceContext(address, blockNumber, window = 5) {
  const cacheKey = `nonce:${address}:${blockNumber}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const provider = getProvider();

  const [currentNonce, isContract] = await Promise.all([
    withRetry(() => provider.getTransactionCount(address, blockNumber ?? 'latest')),
    withRetry(() => provider.getCode(address)).then((code) => code !== '0x'),
  ]);

  let txHistory = [];

  if (config.etherscanApiKey) {
    try {
      const url = `https://api.etherscan.io/api?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=${window + 2}&sort=desc&apikey=${config.etherscanApiKey}`;
      const res = await fetch(url);
      const json = await res.json();
      if (json.status === '1' && Array.isArray(json.result)) {
        txHistory = json.result.slice(0, window + 2).map((t) => ({
          hash: t.hash,
          blockNumber: parseInt(t.blockNumber, 10),
          timeStamp: parseInt(t.timeStamp, 10),
          from: t.from,
          to: t.to,
          value: t.value,
          nonce: parseInt(t.nonce, 10),
          isError: t.isError === '1',
          methodId: t.input?.slice(0, 10) ?? null,
        }));
      }
    } catch {
      // Etherscan call failed — continue without history
    }
  }

  const result = {
    address,
    isContract,
    nonceAtBlock: currentNonce,
    currentNonce,
    txHistory,
    hasEtherscanData: txHistory.length > 0,
  };

  cache.set(cacheKey, result);
  return result;
}
