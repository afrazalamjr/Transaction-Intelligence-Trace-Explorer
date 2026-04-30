import { getNonceContext } from '../services/address.service.js';
import { isValidAddress } from '../utils/validators.js';

export async function getNonceCtx(req, res) {
  const { address } = req.params;
  const blockNumber = req.query.block ? parseInt(req.query.block, 10) : undefined;
  const window = req.query.window ? Math.min(parseInt(req.query.window, 10), 20) : 5;

  if (!isValidAddress(address)) {
    return res.status(400).json({ success: false, data: null, error: 'Invalid Ethereum address.' });
  }
  try {
    const data = await getNonceContext(address, blockNumber, window);
    return res.json({ success: true, data, error: null });
  } catch (err) {
    console.error('[getNonceCtx]', err.message);
    return res.status(500).json({ success: false, data: null, error: err.message });
  }
}
