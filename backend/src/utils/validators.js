import { isAddress } from 'ethers';

export function isValidTxHash(hash) {
  return typeof hash === 'string' && /^0x([A-Fa-f0-9]{64})$/.test(hash);
}

export function isValidAddress(address) {
  return typeof address === 'string' && isAddress(address);
}
