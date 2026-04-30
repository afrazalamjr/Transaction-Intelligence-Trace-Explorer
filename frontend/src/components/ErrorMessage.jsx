export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="card border-red-900/50 bg-red-950/20 flex flex-col items-center gap-3 py-10 text-center">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-red-500">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
        <path d="M12 8v4m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
      <p className="text-red-400 text-sm font-medium">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs text-gray-400 hover:text-gray-200 underline transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
