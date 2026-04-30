import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { txApi } from '../api/txApi.js';
import TxSummaryCard from '../components/TxSummaryCard.jsx';
import TokenTransfersTable from '../components/TokenTransfersTable.jsx';
import NonceSequenceCard from '../components/NonceSequenceCard.jsx';
import TraceTree from '../components/TraceTree.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

function useFetch(fn, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const run = useCallback(async () => {
    setState({ data: null, loading: true, error: null });
    try {
      const res = await fn();
      setState({ data: res.data, loading: false, error: null });
    } catch (err) {
      setState({ data: null, loading: false, error: err.message });
    }
  }, deps);

  useEffect(() => { run(); }, [run]);
  return { ...state, retry: run };
}

export default function TxDetails() {
  const { hash } = useParams();

  const tx = useFetch(() => txApi.getTransaction(hash), [hash]);
  const transfers = useFetch(() => txApi.getTransfers(hash), [hash]);
  const trace = useFetch(() => txApi.getTrace(hash), [hash]);

  const [nonceData, setNonceData] = useState({ data: null, loading: false, error: null });

  useEffect(() => {
    if (!tx.data?.from) return;
    setNonceData({ data: null, loading: true, error: null });
    txApi.getNonceContext(tx.data.from, tx.data.blockNumber)
      .then((res) => setNonceData({ data: res.data, loading: false, error: null }))
      .catch((err) => setNonceData({ data: null, loading: false, error: err.message }));
  }, [tx.data?.from, tx.data?.blockNumber]);

  if (tx.loading) {
    return <Spinner label="Fetching transaction..." />;
  }

  if (tx.error) {
    return (
      <div className="space-y-4">
        <Link to="/" className="text-brand-400 hover:text-brand-300 text-sm flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Back to search
        </Link>
        <ErrorMessage message={tx.error} onRetry={tx.retry} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link to="/" className="text-gray-500 hover:text-gray-300 text-sm flex items-center gap-1 transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Search
        </Link>
        <span className="text-gray-700">/</span>
        <span className="font-mono text-xs text-gray-500 truncate">{hash}</span>
      </div>

      {tx.data && <TxSummaryCard tx={tx.data} />}

      {transfers.loading ? (
        <div className="card">
          <div className="card-header">Token Transfers & Events</div>
          <Spinner size="sm" label="Decoding logs..." />
        </div>
      ) : transfers.error ? (
        <div className="card">
          <div className="card-header">Token Transfers & Events</div>
          <ErrorMessage message={transfers.error} onRetry={transfers.retry} />
        </div>
      ) : (
        <TokenTransfersTable transfers={transfers.data} />
      )}

      {nonceData.loading ? (
        <div className="card">
          <div className="card-header">Sender Nonce Context</div>
          <Spinner size="sm" label="Loading sender history..." />
        </div>
      ) : nonceData.error ? (
        <div className="card">
          <div className="card-header">Sender Nonce Context</div>
          <ErrorMessage message={nonceData.error} />
        </div>
      ) : (
        <NonceSequenceCard nonceData={nonceData.data} currentTxNonce={tx.data?.nonce} />
      )}

      {trace.loading ? (
        <div className="card">
          <div className="card-header">Call Trace</div>
          <Spinner size="sm" label="Fetching call trace..." />
        </div>
      ) : trace.error ? (
        <div className="card">
          <div className="card-header">Call Trace</div>
          <ErrorMessage message={trace.error} onRetry={trace.retry} />
        </div>
      ) : (
        <TraceTree traceData={trace.data} />
      )}
    </div>
  );
}
