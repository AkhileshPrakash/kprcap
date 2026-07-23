import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes';
import { env } from './config/env';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api', routes);

// Root route & healthcheck
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    system: 'Campus Automation Platform API (KPRCAP 2.0)',
    version: '2.0.0',
  });
});

app.listen(env.PORT, () => {
  console.log(`🚀 Backend Server running on http://localhost:${env.PORT}`);
});
