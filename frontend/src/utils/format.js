/**
 * Truncate an address for display: 0x1234...abcd
 */
export function shortAddress(addr, start = 6, end = 4) {
  if (!addr) return '';
  if (addr.length <= start + end + 2) return addr;
  return `${addr.slice(0, start)}...${addr.slice(-end)}`;
}

/**
 * Truncate a tx hash for display.
 */
export function shortHash(hash, start = 10, end = 8) {
  if (!hash) return '';
  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}

/**
 * Format a Unix timestamp to human-readable string.
 */
export function formatTimestamp(ts) {
  if (!ts) return 'Unknown';
  const date = new Date(ts * 1000);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
  });
}

/**
 * Format ETH value (already a string like "0.05").
 * Show up to 6 decimal places, trim trailing zeros.
 */
export function formatEthDisplay(ethStr) {
  if (ethStr === null || ethStr === undefined) return '—';
  const n = parseFloat(ethStr);
  if (isNaN(n)) return ethStr;
  if (n === 0) return '0 ETH';
  if (n < 0.000001) return `${n.toExponential(4)} ETH`;
  return `${parseFloat(n.toFixed(6))} ETH`;
}

/**
 * Format gwei value.
 */
export function formatGweiDisplay(gweiStr) {
  if (!gweiStr) return '—';
  const n = parseFloat(gweiStr);
  if (isNaN(n)) return gweiStr;
  return `${parseFloat(n.toFixed(4))} Gwei`;
}

/**
 * Format a token amount with its decimals.
 */
export function formatTokenAmount(rawAmount, decimals = 18, maxDecimals = 6) {
  if (rawAmount === null || rawAmount === undefined) return '—';
  try {
    const divisor = Math.pow(10, decimals);
    const n = Number(BigInt(rawAmount)) / divisor;
    return parseFloat(n.toFixed(maxDecimals)).toString();
  } catch {
    return rawAmount.toString();
  }
}

/**
 * Format number with commas.
 */
export function formatNumber(n) {
  if (n === null || n === undefined) return '—';
  return Number(n).toLocaleString('en-US');
}

/**
 * Convert relative gas usage to percentage.
 */
export function gasPercent(used, limit) {
  if (!used || !limit) return null;
  return ((Number(used) / Number(limit)) * 100).toFixed(1);
}

/**
 * Get Etherscan link for tx or address.
 */
export function etherscanLink(type, value) {
  const base = 'https://etherscan.io';
  if (type === 'tx') return `${base}/tx/${value}`;
  if (type === 'address') return `${base}/address/${value}`;
  if (type === 'block') return `${base}/block/${value}`;
  return base;
}
