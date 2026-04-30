import { AbiCoder, Contract, getAddress } from 'ethers';
import { KNOWN_EVENTS, ERC20_ABI } from '../utils/abiMap.js';
import { getProvider, withRetry } from './rpc.service.js';
import NodeCache from 'node-cache';
import { config } from '../config/env.js';

const cache = new NodeCache({ stdTTL: config.cacheTtl * 5 });
const abiCoder = AbiCoder.defaultAbiCoder();

async function getTokenMeta(address) {
  const key = `token:${address}`;
  const cached = cache.get(key);
  if (cached) return cached;

  try {
    const provider = getProvider();
    const contract = new Contract(address, ERC20_ABI, provider);
    const [name, symbol, decimals] = await Promise.all([
      withRetry(() => contract.name()).catch(() => null),
      withRetry(() => contract.symbol()).catch(() => null),
      withRetry(() => contract.decimals()).catch(() => 18),
    ]);
    const meta = { name, symbol, decimals: Number(decimals) };
    cache.set(key, meta);
    return meta;
  } catch {
    return { name: null, symbol: null, decimals: 18 };
  }
}

export async function decodeLogs(rawLogs) {
  const results = [];

  for (const log of rawLogs) {
    const topic0 = log.topics?.[0];
    const eventDef = topic0 ? KNOWN_EVENTS[topic0] : null;

    if (!eventDef) {
      results.push({
        address: log.address,
        topics: log.topics,
        data: log.data,
        logIndex: log.index,
        decoded: false,
        eventName: null,
        eventType: null,
        params: null,
      });
      continue;
    }

    let decoded = null;

    try {
      if (eventDef.name === 'Transfer') {
        // Indexed: from (topic1), to (topic2); Non-indexed: value/tokenId (data)
        const from = log.topics[1]
          ? getAddress('0x' + log.topics[1].slice(26))
          : null;
        const to = log.topics[2]
          ? getAddress('0x' + log.topics[2].slice(26))
          : null;
        const valueRaw = log.data !== '0x' ? abiCoder.decode(['uint256'], log.data)[0].toString() : null;
        const isNFT = valueRaw === null;

        let tokenInfo = null;
        if (log.address) {
          tokenInfo = await getTokenMeta(log.address);
        }

        decoded = {
          eventName: 'Transfer',
          eventType: isNFT ? 'ERC721' : 'ERC20',
          tokenAddress: log.address,
          tokenName: tokenInfo?.name ?? null,
          tokenSymbol: tokenInfo?.symbol ?? null,
          tokenDecimals: tokenInfo?.decimals ?? 18,
          from,
          to,
          value: valueRaw,
          logIndex: log.index,
          decoded: true,
        };
      } else if (eventDef.name === 'Approval') {
        const owner = log.topics[1] ? getAddress('0x' + log.topics[1].slice(26)) : null;
        const spender = log.topics[2] ? getAddress('0x' + log.topics[2].slice(26)) : null;
        const value = log.data !== '0x' ? abiCoder.decode(['uint256'], log.data)[0].toString() : null;
        decoded = {
          eventName: 'Approval',
          eventType: 'ERC20',
          tokenAddress: log.address,
          owner,
          spender,
          value,
          logIndex: log.index,
          decoded: true,
        };
      } else {
        decoded = {
          eventName: eventDef.name,
          eventType: eventDef.type,
          tokenAddress: log.address,
          logIndex: log.index,
          decoded: true,
          raw: { topics: log.topics, data: log.data },
        };
      }
    } catch {
      decoded = {
        eventName: eventDef.name,
        eventType: eventDef.type,
        tokenAddress: log.address,
        logIndex: log.index,
        decoded: false,
        raw: { topics: log.topics, data: log.data },
      };
    }

    results.push(decoded);
  }

  return results;
}

export async function getDecodedLogs(txHash) {
  const cacheKey = `logs:${txHash}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const provider = getProvider();
  const receipt = await withRetry(() => provider.getTransactionReceipt(txHash));
  if (!receipt) return null;

  const decoded = await decodeLogs(receipt.logs ?? []);
  cache.set(cacheKey, decoded);
  return decoded;
}
