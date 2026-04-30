import { getTransactionData } from '../services/tx.service.js';
import { getDecodedLogs } from '../services/logDecoder.service.js';
import { isValidTxHash } from '../utils/validators.js';

export async function getTx(req, res) {
  const { hash } = req.params;
  if (!isValidTxHash(hash)) {
    return res.status(400).json({ success: false, data: null, error: 'Invalid transaction hash format.' });
  }
  try {
    const data = await getTransactionData(hash);
    if (!data) {
      return res.status(404).json({ success: false, data: null, error: 'Transaction not found.' });
    }
    return res.json({ success: true, data, error: null });
  } catch (err) {
    console.error('[getTx]', err.message);
    return res.status(500).json({ success: false, data: null, error: err.message });
  }
}

export async function getTxTransfers(req, res) {
  const { hash } = req.params;
  if (!isValidTxHash(hash)) {
    return res.status(400).json({ success: false, data: null, error: 'Invalid transaction hash format.' });
  }
  try {
    const data = await getDecodedLogs(hash);
    if (data === null) {
      return res.status(404).json({ success: false, data: null, error: 'Transaction not found or not yet mined.' });
    }
    return res.json({ success: true, data, error: null });
  } catch (err) {
    console.error('[getTxTransfers]', err.message);
    return res.status(500).json({ success: false, data: null, error: err.message });
  }
}
