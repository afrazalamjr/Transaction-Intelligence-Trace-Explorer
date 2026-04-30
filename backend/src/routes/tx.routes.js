import { Router } from 'express';
import { getTx, getTxTransfers } from '../controllers/tx.controller.js';

const router = Router();

router.get('/:hash', getTx);
router.get('/:hash/transfers', getTxTransfers);

export default router;
