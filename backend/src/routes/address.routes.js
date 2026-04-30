import { Router } from 'express';
import { getNonceCtx } from '../controllers/address.controller.js';

const router = Router();

router.get('/:address/nonce-context', getNonceCtx);

export default router;
