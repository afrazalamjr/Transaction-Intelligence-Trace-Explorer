import { Router } from 'express';
import { getTrace } from '../controllers/trace.controller.js';

const router = Router();

router.get('/:hash', getTrace);

export default router;
