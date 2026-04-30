import { Link } from 'react-router-dom';
import { shortHash, shortAddress, formatTimestamp, formatEthDisplay, etherscanLink } from '../utils/format.js';
import CopyButton from './CopyButton.jsx';

export default function NonceSequenceCard({ nonceData, currentTxNonce }) {
  if (!nonceData) return null;

  const { address, isContract, nonceAtBlock, txHistory, hasEtherscanData } = nonceData;

  return (
    <div className="card">
      <div className="card-header">Sender Nonce Context</div>

      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex flex-col gap-0.5">
          <span className="label-text">Address</span>
          <div className="flex items-center gap-1.5">
            <a
              href={etherscanLink('address', address)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-sm text-brand-400 hover:text-brand-300"
            >
              {shortAddress(address)}
            </a>
            <CopyButton text={address} />
            {isContract && <span className="badge-contract">Contract</span>}
          </div>
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="label-text">Nonce at Block</span>
          <span className="value-text font-mono">{nonceAtBlock}</span>
        </div>

        {currentTxNonce !== undefined && (
          <div className="flex flex-col gap-0.5">
            <span className="label-text">This Tx Nonce</span>
            <span className="value-text font-mono text-brand-400">{currentTxNonce}</span>
          </div>
        )}
      </div>

      {hasEtherscanData && txHistory.length > 0 ? (
        <>
          <div className="text-xs text-gray-500 mb-2">Recent activity (from Etherscan)</div>
          <div className="space-y-1.5">
            {txHistory.map((t) => (
              <div
                key={t.hash}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs transition-colors ${
                  t.nonce === currentTxNonce
                    ? 'bg-brand-900/30 border border-brand-800/40'
                    : 'bg-gray-900/50 border border-gray-800/30 hover:bg-gray-800/30'
                }`}
              >
                <span className="text-gray-600 font-mono w-12 shrink-0 text-right">#{t.nonce}</span>
                <Link
                  to={`/tx/${t.hash}`}
                  className="font-mono text-brand-400 hover:text-brand-300 transition-colors flex-1 min-w-0 truncate"
                  title={t.hash}
                >
                  {shortHash(t.hash)}
                </Link>
                {t.nonce === currentTxNonce && (
                  <span className="badge-neutral text-brand-400 border-brand-800/50 bg-brand-900/30">This Tx</span>
                )}
                {t.isError && <span className="badge-error">Failed</span>}
                {t.timeStamp && (
                  <span className="text-gray-600 hidden sm:block">
                    {formatTimestamp(t.timeStamp)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="text-sm text-gray-600 py-2">
          Add <code className="font-mono text-xs bg-gray-800 px-1 py-0.5 rounded">ETHERSCAN_API_KEY</code> to{' '}
          <code className="font-mono text-xs bg-gray-800 px-1 py-0.5 rounded">.env</code> to see full nonce-sequence history.
        </div>
      )}
    </div>
  );
}
