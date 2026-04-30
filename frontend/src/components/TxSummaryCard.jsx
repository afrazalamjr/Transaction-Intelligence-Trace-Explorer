import { Link } from 'react-router-dom';
import CopyButton from './CopyButton.jsx';
import {
  shortAddress,
  shortHash,
  formatTimestamp,
  formatEthDisplay,
  formatGweiDisplay,
  formatNumber,
  gasPercent,
  etherscanLink,
} from '../utils/format.js';

function StatusBadge({ status }) {
  if (status === 1) return <span className="badge-success">Success</span>;
  if (status === 0) return <span className="badge-error">Failed</span>;
  return <span className="badge-neutral">Pending</span>;
}

function TxTypeBadge({ type }) {
  const labels = { 0: 'Legacy', 1: 'EIP-2930', 2: 'EIP-1559', 3: 'EIP-4844' };
  return <span className="badge-neutral">Type {type} — {labels[type] ?? 'Unknown'}</span>;
}

function Row({ label, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-2.5 border-b border-gray-800/60 last:border-0">
      <span className="label-text sm:w-44 shrink-0">{label}</span>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

export default function TxSummaryCard({ tx }) {
  const gasUsedPct = gasPercent(tx.gasUsed, tx.gasLimit);

  return (
    <div className="card">
      <div className="card-header">Transaction Details</div>

      <Row label="Hash">
        <div className="flex items-center gap-2">
          <span className="hash-text">{tx.hash}</span>
          <CopyButton text={tx.hash} />
          <a
            href={etherscanLink('tx', tx.hash)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-600 hover:text-gray-300 transition-colors"
            title="View on Etherscan"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>
      </Row>

      <Row label="Status">
        <div className="flex items-center gap-2">
          <StatusBadge status={tx.status} />
          <TxTypeBadge type={tx.type} />
          {tx.contractCreated && <span className="badge-contract">Contract Deploy</span>}
        </div>
      </Row>

      <Row label="Block">
        {tx.blockNumber ? (
          <div className="flex items-center gap-2">
            <a
              href={etherscanLink('block', tx.blockNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="value-text text-brand-400 hover:text-brand-300"
            >
              {formatNumber(tx.blockNumber)}
            </a>
            {tx.blockTimestamp && (
              <span className="text-gray-500 text-xs">{formatTimestamp(tx.blockTimestamp)}</span>
            )}
          </div>
        ) : (
          <span className="text-gray-500 text-sm">Pending</span>
        )}
      </Row>

      <Row label="From">
        <div className="flex items-center gap-2">
          <Link
            to={`/?address=${tx.from}`}
            className="hash-text hover:text-brand-300 transition-colors"
            title={tx.from}
          >
            {shortAddress(tx.from)}
          </Link>
          <CopyButton text={tx.from} />
          <a href={etherscanLink('address', tx.from)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-300 transition-colors" title="View on Etherscan">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </a>
          <span className="label-text">nonce: {tx.nonce}</span>
        </div>
      </Row>

      <Row label="To">
        {tx.to ? (
          <div className="flex items-center gap-2">
            <Link
              to={`/?address=${tx.to}`}
              className="hash-text hover:text-brand-300 transition-colors"
              title={tx.to}
            >
              {shortAddress(tx.to)}
            </Link>
            <CopyButton text={tx.to} />
            <a href={etherscanLink('address', tx.to)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-300 transition-colors" title="View on Etherscan">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </a>
            {tx.toIsContract && <span className="badge-contract">Contract</span>}
          </div>
        ) : (
          <span className="text-gray-500 text-sm">Contract Creation</span>
        )}
      </Row>

      {tx.contractCreated && (
        <Row label="Contract Created">
          <div className="flex items-center gap-2">
            <span className="hash-text">{shortAddress(tx.contractCreated)}</span>
            <CopyButton text={tx.contractCreated} />
          </div>
        </Row>
      )}

      <Row label="Value">
        <span className="value-text text-emerald-400">{formatEthDisplay(tx.valueEth)}</span>
      </Row>

      <Row label="Transaction Fee">
        <div className="flex items-center gap-3">
          <span className="value-text">{tx.totalFeeEth ? formatEthDisplay(tx.totalFeeEth) : '—'}</span>
          {tx.effectiveGasPriceGwei && (
            <span className="text-gray-500 text-xs">{formatGweiDisplay(tx.effectiveGasPriceGwei)} effective</span>
          )}
        </div>
      </Row>

      <Row label="Gas">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="value-text">{formatNumber(tx.gasUsed)} used</span>
          <span className="text-gray-500 text-xs">/ {formatNumber(tx.gasLimit)} limit</span>
          {gasUsedPct !== null && (
            <div className="flex items-center gap-1.5">
              <div className="w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 rounded-full"
                  style={{ width: `${gasUsedPct}%` }}
                />
              </div>
              <span className="text-gray-500 text-xs">{gasUsedPct}%</span>
            </div>
          )}
        </div>
      </Row>

      {tx.type === 2 && (
        <Row label="EIP-1559 Fees">
          <div className="flex gap-4 text-xs text-gray-400 flex-wrap">
            <span>Max: {formatGweiDisplay(tx.maxFeePerGas ? (Number(tx.maxFeePerGas) / 1e9).toString() : null)}</span>
            <span>Priority: {formatGweiDisplay(tx.maxPriorityFeePerGas ? (Number(tx.maxPriorityFeePerGas) / 1e9).toString() : null)}</span>
          </div>
        </Row>
      )}

      {tx.input && tx.input !== '0x' && (
        <Row label="Input Data">
          <div>
            <span className="badge-neutral mb-1.5 inline-block">
              {tx.input.length / 2 - 1} bytes
            </span>
            {tx.input.length <= 10 ? (
              <span className="text-xs font-mono text-gray-400 ml-2">{tx.input}</span>
            ) : (
              <details className="mt-1">
                <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-300">
                  Method ID: <span className="font-mono text-brand-400">{tx.input.slice(0, 10)}</span> — expand
                </summary>
                <div className="mt-2 bg-gray-950 border border-gray-800 rounded p-3 overflow-x-auto">
                  <pre className="text-xs font-mono text-gray-400 whitespace-pre-wrap break-all">{tx.input}</pre>
                </div>
              </details>
            )}
          </div>
        </Row>
      )}
    </div>
  );
}
