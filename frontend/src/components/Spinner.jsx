export default function Spinner({ size = 'md', label = 'Loading...' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div
        className={`${sizes[size]} border-2 border-gray-700 border-t-brand-400 rounded-full animate-spin`}
      />
      {label && <span className="text-sm text-gray-500">{label}</span>}
    </div>
  );
}
