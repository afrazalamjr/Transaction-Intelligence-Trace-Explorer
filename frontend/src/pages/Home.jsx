import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const EXAMPLE_TXS = [
  {
    label: 'ETH transfer',
    hash: '0x5c504ed432cb51138bcf09aa5e8a410dd4a1e204ef84bfed1be16dfba1b22060',
  },
  {
    label: 'Uniswap swap',
    hash: '0xd1b5a9b5ab77c1d27e4e0c4a3c93fe9c2d9a68b55e5f2ff1e78c85b7bcf5fbd',
  },
];

export default function Home() {
  const [hash, setHash] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const addressParam = searchParams.get('address');

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = hash.trim();
    if (!val) {
      setError('Please enter a transaction hash.');
      return;
    }
    if (!/^0x([A-Fa-f0-9]{64})$/.test(val)) {
      setError('Invalid format. Must be a 66-character hex string starting with 0x.');
      return;
    }
    navigate(`/tx/${val}`);
  };

  const loadExample = (exHash) => {
    setHash(exHash);
    setError('');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] gap-10">
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="text-brand-400">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Transaction Intelligence Explorer</h1>
        <p className="text-gray-500 text-base max-w-lg">
          Enter any Ethereum transaction hash to see full details, decoded token transfers,
          sender nonce history, and internal call trace.
        </p>
      </div>

      <div className="w-full max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={hash}
              onChange={(e) => { setHash(e.target.value); setError(''); }}
              placeholder="0x... (66-character transaction hash)"
              className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm font-mono text-gray-200 placeholder-gray-600 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
              spellCheck={false}
              autoComplete="off"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-brand-600 hover:bg-brand-500 active:bg-brand-700 text-white rounded-xl font-semibold text-sm transition-colors"
            >
              Explore
            </button>
          </div>
          {error && (
            <p className="text-red-400 text-xs flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><path d="M12 8v4m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              {error}
            </p>
          )}
        </form>

        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          <span className="text-gray-600 text-xs self-center">Try examples:</span>
          {EXAMPLE_TXS.map((ex) => (
            <button
              key={ex.hash}
              onClick={() => loadExample(ex.hash)}
              className="text-xs px-3 py-1.5 bg-gray-900 border border-gray-700 rounded-lg text-gray-400 hover:text-brand-400 hover:border-brand-700 transition-colors font-mono"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      {addressParam && (
        <div className="w-full max-w-2xl card">
          <div className="card-header">Address Search</div>
          <p className="text-sm text-gray-400">
            Address lookup coming soon. For now, you can view this address on{' '}
            <a
              href={`https://etherscan.io/address/${addressParam}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-400 hover:text-brand-300 underline"
            >
              Etherscan
            </a>.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl">
        {[
          { title: 'Transaction Details', desc: 'Hash, block, from/to, value, gas, fees, input data' },
          { title: 'Token Transfers', desc: 'Decoded ERC-20/721/1155 Transfer & Approval events' },
          { title: 'Call Trace', desc: 'Internal contract calls tree (requires archive RPC)' },
        ].map((f) => (
          <div key={f.title} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <div className="text-sm font-semibold text-gray-200 mb-1">{f.title}</div>
            <div className="text-xs text-gray-500">{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
