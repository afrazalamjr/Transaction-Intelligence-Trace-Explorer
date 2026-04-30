import CopyButton from './CopyButton.jsx';
import { shortAddress, formatTokenAmount, etherscanLink } from '../utils/format.js';

function TypeBadge({ type }) {
  if (!type) return null;
  const cls = {
    ERC20: 'badge-erc20',
    'ERC20/ERC721': 'badge-erc20',
    ERC721: 'badge-erc721',
    ERC1155: 'badge-erc1155',
    UniswapV2: 'badge-neutral',
  };
  return <span className={cls[type] ?? 'badge-neutral'}>{type}</span>;
}

function AddrCell({ address }) {
  if (!address) return <span className="text-gray-600">—</span>;
  return (
    <div className="flex items-center gap-1.5">
      <a
        href={etherscanLink('address', address)}
        target="_blank"
        rel="noopener noreferrer"
        className="font-mono text-xs text-brand-400 hover:text-brand-300 transition-colors"
        title={address}
      >
        {shortAddress(address)}
      </a>
      <CopyButton text={address} />
    </div>
  );
}

export default function TokenTransfersTable({ transfers }) {
  const decoded = transfers?.filter((t) => t.decoded) ?? [];
  const unknown = transfers?.filter((t) => !t.decoded) ?? [];

  if (!transfers || transfers.length === 0) {
    return (
      <div className="card">
        <div className="card-header">Token Transfers & Events</div>
        <p className="text-gray-600 text-sm py-4">No events found in this transaction.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header flex items-center justify-between">
        <span>Token Transfers & Events</span>
        <span className="text-gray-600 font-normal normal-case tracking-normal">
          {decoded.length} decoded · {unknown.length} unknown
        </span>
      </div>

      {decoded.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-600 text-xs border-b border-gray-800">
                <th className="text-left pb-2 pr-4 font-medium">#</th>
                <th className="text-left pb-2 pr-4 font-medium">Event</th>
                <th className="text-left pb-2 pr-4 font-medium">Token</th>
                <th className="text-left pb-2 pr-4 font-medium">From</th>
                <th className="text-left pb-2 pr-4 font-medium">To</th>
                <th className="text-right pb-2 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {decoded.map((t, i) => (
                <tr key={i} className="border-b border-gray-800/50 hover:bg-gray-800/20 transition-colors">
                  <td className="py-2.5 pr-4 text-gray-600 text-xs">{t.logIndex ?? i}</td>
                  <td className="py-2.5 pr-4">
                    <TypeBadge type={t.eventType} />
                  </td>
                  <td className="py-2.5 pr-4">
                    {t.tokenAddress ? (
                      <div>
                        <a
                          href={etherscanLink('address', t.tokenAddress)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-brand-400 hover:text-brand-300"
                        >
                          {t.tokenSymbol ?? shortAddress(t.tokenAddress)}
                        </a>
                        {t.tokenName && (
                          <div className="text-xs text-gray-600">{t.tokenName}</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-600">—</span>
                    )}
                  </td>
                  <td className="py-2.5 pr-4">
                    <AddrCell address={t.from} />
                  </td>
                  <td className="py-2.5 pr-4">
                    <AddrCell address={t.to} />
                  </td>
                  <td className="py-2.5 text-right">
                    {t.value !== null && t.value !== undefined ? (
                      <span className="font-mono text-xs text-gray-200">
                        {formatTokenAmount(t.value, t.tokenDecimals ?? 18)}{' '}
                        <span className="text-gray-500">{t.tokenSymbol ?? ''}</span>
                      </span>
                    ) : (
                      <span className="text-gray-600 text-xs">NFT</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {unknown.length > 0 && (
        <details className="mt-3">
          <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-300">
            {unknown.length} unknown / unrecognized event{unknown.length !== 1 ? 's' : ''}
          </summary>
          <div className="mt-2 space-y-1.5">
            {unknown.map((t, i) => (
              <div key={i} className="bg-gray-950 border border-gray-800 rounded p-2.5 text-xs font-mono text-gray-500">
                <div className="text-gray-400">{shortAddress(t.address)} — Log #{t.logIndex}</div>
                <div className="text-gray-600 mt-1 break-all">{t.topics?.[0]}</div>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
