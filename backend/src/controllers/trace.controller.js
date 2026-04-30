import { getCallTrace } from '../services/trace.service.js';
import { isValidTxHash } from '../utils/validators.js';

export async function getTrace(req, res) {
  const { hash } = req.params;
  if (!isValidTxHash(hash)) {
    return res.status(400).json({ success: false, data: null, error: 'Invalid transaction hash format.' });
  }
  try {
    const data = await getCallTrace(hash);
    return res.json({ success: true, data, error: null });
  } catch (err) {
    console.error('[getTrace]', err.message);
    return res.status(500).json({ success: false, data: null, error: err.message });
  }
}
