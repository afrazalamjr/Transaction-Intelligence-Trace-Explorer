import { formatEther, formatUnits } from 'ethers';

export function formatEth(wei) {
  if (wei === null || wei === undefined) return null;
  return formatEther(BigInt(wei.toString()));
}

export function formatTokenAmount(amount, decimals = 18) {
  if (amount === null || amount === undefined) return null;
  return formatUnits(BigInt(amount.toString()), decimals);
}

export function shortAddress(address) {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatGwei(wei) {
  if (wei === null || wei === undefined) return null;
  return formatUnits(BigInt(wei.toString()), 'gwei');
}

export function safeHex(val) {
  if (val === null || val === undefined) return null;
  return `0x${BigInt(val.toString()).toString(16)}`;
}
