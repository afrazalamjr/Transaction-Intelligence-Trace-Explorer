import express from 'express';
import cors from 'cors';
import txRoutes from './routes/tx.routes.js';
import addressRoutes from './routes/address.routes.js';
import traceRoutes from './routes/trace.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

app.use('/api/tx', txRoutes);
app.use('/api/address', addressRoutes);
app.use('/api/trace', traceRoutes);

app.use((err, _req, res, _next) => {
  console.error('[unhandled error]', err);
  res.status(500).json({ success: false, data: null, error: 'Internal server error.' });
});

export default app;
