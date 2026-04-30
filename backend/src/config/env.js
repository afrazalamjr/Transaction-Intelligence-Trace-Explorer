import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  rpcUrl: process.env.RPC_URL || '',
  etherscanApiKey: process.env.ETHERSCAN_API_KEY || '',
  cacheTtl: parseInt(process.env.CACHE_TTL || '120', 10),
};

if (!config.rpcUrl) {
  console.warn('[config] WARNING: RPC_URL is not set. Copy .env.example to .env and add your key.');
}
