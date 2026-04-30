/**
 * Known event topic signatures.
 * keccak256 of the event signature string.
 */
export const KNOWN_EVENTS = {
  // ERC-20 / ERC-721 Transfer
  '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef': {
    name: 'Transfer',
    type: 'ERC20/ERC721',
    params: ['address indexed from', 'address indexed to', 'uint256 value'],
  },
  // ERC-20 Approval
  '0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925': {
    name: 'Approval',
    type: 'ERC20',
    params: ['address indexed owner', 'address indexed spender', 'uint256 value'],
  },
  // ERC-1155 TransferSingle
  '0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62': {
    name: 'TransferSingle',
    type: 'ERC1155',
    params: ['address indexed operator', 'address indexed from', 'address indexed to', 'uint256 id', 'uint256 value'],
  },
  // ERC-1155 TransferBatch
  '0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb': {
    name: 'TransferBatch',
    type: 'ERC1155',
    params: ['address indexed operator', 'address indexed from', 'address indexed to', 'uint256[] ids', 'uint256[] values'],
  },
  // Uniswap V2 Swap
  '0xd78ad95fa46c994b6551d0da85fc275fe613ce37657fb8d5e3d130840159d822': {
    name: 'Swap',
    type: 'UniswapV2',
    params: [],
  },
};

export const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
];
