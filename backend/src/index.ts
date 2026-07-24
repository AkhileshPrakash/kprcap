import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes';
import { env } from './config/env';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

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

import path from 'path';
import fs from 'fs';

// Serve frontend build static files if present (Single-Server Hosting Mode)
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

app.listen(env.PORT, () => {
  console.log(`🚀 Backend Server running on http://localhost:${env.PORT}`);
});
