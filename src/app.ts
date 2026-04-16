import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sequelize from './db/connection';
import usageRoutes from './routes/usageRoutes';
import { errorHandler, notFound } from './middlewares/errorHandler';

import './models';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', usageRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
