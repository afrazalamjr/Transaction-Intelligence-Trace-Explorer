import client from './client.js';

export const txApi = {
  getTransaction: (hash) => client.get(`/tx/${hash}`),
  getTransfers: (hash) => client.get(`/tx/${hash}/transfers`),
  getNonceContext: (address, block, window = 5) =>
    client.get(`/address/${address}/nonce-context`, {
      params: { block, window },
    }),
  getTrace: (hash) => client.get(`/trace/${hash}`),
};
