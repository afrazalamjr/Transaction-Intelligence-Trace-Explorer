import { getProvider, withRetry } from './rpc.service.js';
import { formatEth, formatGwei } from '../utils/formatters.js';
import NodeCache from 'node-cache';
import { config } from '../config/env.js';

const cache = new NodeCache({ stdTTL: config.cacheTtl });

export async function getTransactionData(txHash) {
  const cacheKey = `tx:${txHash}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const provider = getProvider();

  const [tx, receipt] = await Promise.all([
    withRetry(() => provider.getTransaction(txHash)),
    withRetry(() => provider.getTransactionReceipt(txHash)),
  ]);

  if (!tx) return null;

  let blockTimestamp = null;
  if (receipt?.blockNumber) {
    const block = await withRetry(() => provider.getBlock(receipt.blockNumber));
    blockTimestamp = block?.timestamp ?? null;
  }

  let toIsContract = false;
  if (tx.to) {
    const code = await withRetry(() => provider.getCode(tx.to));
    toIsContract = code !== '0x';
  }

  const result = {
    hash: tx.hash,
    blockNumber: tx.blockNumber ?? receipt?.blockNumber ?? null,
    blockTimestamp,
    from: tx.from,
    to: tx.to,
    toIsContract,
    value: tx.value?.toString() ?? '0',
    valueEth: formatEth(tx.value ?? 0n),
    nonce: tx.nonce,
    gasLimit: tx.gasLimit?.toString() ?? null,
    gasPrice: tx.gasPrice?.toString() ?? null,
    gasPriceGwei: formatGwei(tx.gasPrice ?? 0n),
    maxFeePerGas: tx.maxFeePerGas?.toString() ?? null,
    maxPriorityFeePerGas: tx.maxPriorityFeePerGas?.toString() ?? null,
    type: tx.type,
    input: tx.data,
    chainId: tx.chainId?.toString() ?? null,
    // Receipt fields
    status: receipt?.status ?? null,
    gasUsed: receipt?.gasUsed?.toString() ?? null,
    cumulativeGasUsed: receipt?.cumulativeGasUsed?.toString() ?? null,
    effectiveGasPrice: receipt?.gasPrice?.toString() ?? null,
    effectiveGasPriceGwei: receipt?.gasPrice ? formatGwei(receipt.gasPrice) : null,
    totalFeeEth: receipt?.gasUsed && receipt?.gasPrice
      ? formatEth(BigInt(receipt.gasUsed.toString()) * BigInt(receipt.gasPrice.toString()))
      : null,
    contractCreated: receipt?.contractAddress ?? null,
    logsCount: receipt?.logs?.length ?? 0,
  };

  cache.set(cacheKey, result);
  return result;
}
