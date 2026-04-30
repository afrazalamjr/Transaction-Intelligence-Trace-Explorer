import { useState } from 'react';
import { shortAddress, formatEthDisplay, etherscanLink } from '../utils/format.js';

const CALL_TYPE_COLORS = {
  CALL: 'text-blue-400 border-blue-800/40',
  STATICCALL: 'text-gray-400 border-gray-700/40',
  DELEGATECALL: 'text-yellow-400 border-yellow-800/40',
  CREATE: 'text-violet-400 border-violet-800/40',
  CREATE2: 'text-pink-400 border-pink-800/40',
  SELFDESTRUCT: 'text-red-400 border-red-800/40',
};

function GasBar({ gasUsed, gas }) {
  if (!gasUsed || !gas) return null;
  const pct = Math.min((parseInt(gasUsed, 16) / parseInt(gas, 16)) * 100, 100).toFixed(0);
  return (
    <div className="flex items-center gap-1.5 text-xs text-gray-600">
      <div className="w-12 h-1 bg-gray-800 rounded-full overflow-hidden">
        <div className="h-full bg-brand-600/70 rounded-full" style={{ width: `${pct}%` }} />
      </div>
      <span>{pct}% gas</span>
    </div>
  );
}

function CallNode({ frame, depth = 0 }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = frame.calls && frame.calls.length > 0;
  const colorClass = CALL_TYPE_COLORS[frame.type] ?? 'text-gray-400 border-gray-700/40';
  const hasValue = frame.value && frame.value !== '0' && frame.value !== '0 ETH';

  return (
    <div className={`${depth > 0 ? 'ml-4 pl-4 border-l border-gray-800' : ''}`}>
      <div
        className={`flex flex-wrap items-start gap-2 rounded-lg px-3 py-2 my-1 text-xs border transition-colors ${
          frame.error ? 'bg-red-950/20 border-red-900/30' : 'bg-gray-900/40 border-gray-800/30 hover:bg-gray-800/30'
        } ${hasChildren ? 'cursor-pointer' : ''}`}
        onClick={() => hasChildren && setExpanded((v) => !v)}
      >
        <span className={`font-mono font-semibold ${colorClass.split(' ')[0]}`}>
          {frame.type}
        </span>

        {frame.from && (
          <a
            href={etherscanLink('address', frame.from)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-gray-400 hover:text-brand-400 transition-colors"
            onClick={(e) => e.stopPropagation()}
            title={frame.from}
          >
            {shortAddress(frame.from, 6, 4)}
          </a>
        )}

        {frame.from && frame.to && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-gray-700 mt-0.5 shrink-0">
            <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}

        {frame.to && (
          <a
            href={etherscanLink('address', frame.to)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-brand-400 hover:text-brand-300 transition-colors"
            onClick={(e) => e.stopPropagation()}
            title={frame.to}
          >
            {shortAddress(frame.to, 6, 4)}
          </a>
        )}

        {hasValue && (
          <span className="text-emerald-400">{formatEthDisplay(frame.value)}</span>
        )}

        {frame.input && frame.input !== '0x' && (
          <span className="text-gray-600 font-mono">
            {frame.input.slice(0, 10)}
          </span>
        )}

        <GasBar gasUsed={frame.gasUsed} gas={frame.gas} />

        {frame.error && (
          <span className="text-red-400 font-medium">
            {frame.revertReason ?? frame.error}
          </span>
        )}

        {hasChildren && (
          <span className="ml-auto text-gray-600">
            {frame.calls.length} call{frame.calls.length !== 1 ? 's' : ''}{' '}
            {expanded ? '▲' : '▼'}
          </span>
        )}
      </div>

      {hasChildren && expanded && (
        <div>
          {frame.calls.map((child, i) => (
            <CallNode key={i} frame={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function TraceTree({ traceData }) {
  if (!traceData) return null;

  if (!traceData.supported) {
    return (
      <div className="card">
        <div className="card-header">Call Trace</div>
        <div className="flex items-center gap-2.5 py-3">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-amber-500 shrink-0">
            <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <p className="text-sm text-amber-500/80">
            Call trace not available — your RPC provider does not support{' '}
            <code className="font-mono text-xs bg-gray-800 px-1 py-0.5 rounded">debug_traceTransaction</code>.
            Use Alchemy or an archive node to enable this.
          </p>
        </div>
      </div>
    );
  }

  if (!traceData.trace) {
    return (
      <div className="card">
        <div className="card-header">Call Trace</div>
        <p className="text-gray-600 text-sm py-3">No trace data available.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header flex items-center justify-between">
        <span>Call Trace</span>
        <span className="text-gray-600 font-normal normal-case tracking-normal text-xs">
          Click nodes to expand
        </span>
      </div>
      <div className="overflow-x-auto">
        <CallNode frame={traceData.trace} depth={0} />
      </div>
    </div>
  );
}
