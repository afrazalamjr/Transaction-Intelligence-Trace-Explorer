# Transaction Intelligence & Trace Explorer

A developer-focused Ethereum transaction explorer. Enter any tx hash and get full details, decoded token transfers, sender nonce history, and internal call traces.

## Features

- **Transaction Details** — hash, block, from/to, value, gas, fees, EIP-1559 info, input data
- **Token Transfers** — decoded ERC-20, ERC-721, ERC-1155 Transfer/Approval events with token metadata
- **Nonce Sequence** — sender activity context, optional full history via Etherscan API
- **Call Trace** — collapsible internal contract call tree (requires archive node / Alchemy)
- **In-memory caching** — 120s TTL per tx to avoid rate limits
- **No database** — pure API/RPC, runs locally instantly

## Stack

- **Backend** — Node.js, Express, ethers.js v6
- **Frontend** — React 18, Vite, Tailwind CSS, React Router v6

## Setup

### 1. Get an RPC URL

Sign up at [Alchemy](https://www.alchemy.com) (free) or [Infura](https://infura.io) and create an Ethereum Mainnet app.

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set your RPC_URL (and optionally ETHERSCAN_API_KEY)
```

### 3. Run Backend

```bash
cd backend
npm run dev      # development (nodemon)
# or
npm start        # production
```

Backend runs on `http://localhost:5000`

### 4. Run Frontend

```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:3000` and proxies `/api` to the backend automatically.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/tx/:hash` | Full transaction + receipt data |
| GET | `/api/tx/:hash/transfers` | Decoded token transfer events |
| GET | `/api/address/:address/nonce-context` | Sender nonce + tx history |
| GET | `/api/trace/:hash` | Internal call trace (debug_traceTransaction) |

### Query params for nonce-context
- `?block=<blockNumber>` — nonce at a specific block
- `?window=<n>` — number of recent txs to return (default 5, max 20)

## Call Trace Note

`debug_traceTransaction` requires either:
- **Alchemy** paid plan (Growth+) or free archive access on some networks
- A self-hosted archive node (geth with `--gcmode archive`)

If unsupported, the trace section shows a friendly warning — everything else still works.

## Folder Structure

```
├── backend/
│   └── src/
│       ├── config/        env config
│       ├── controllers/   request handlers
│       ├── routes/        express routers
│       ├── services/      business logic + RPC calls
│       └── utils/         formatters, validators, ABI map
└── frontend/
    └── src/
        ├── api/           axios client + API methods
        ├── components/    UI components
        ├── pages/         Home + TxDetails
        └── utils/         display formatters
```
