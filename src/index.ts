import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import deviceRoutes from './routes/devices';
import reportRoutes from './routes/reports';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'payment-device-ops-portal' });
});

app.use('/api/devices', deviceRoutes);
app.use('/api/reports', reportRoutes);

app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Payment Device Ops Portal running on port ${PORT}`);
  });
}

export default app;
