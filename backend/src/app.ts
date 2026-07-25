import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes';
import path from 'path';
import fs from 'fs';

// Ensure SQLite DB exists in /tmp when running as Vercel Serverless Function
if (process.env.VERCEL) {
  try {
    const tmpDbPath = '/tmp/dev.db';
    if (!fs.existsSync(tmpDbPath)) {
      const srcDbPath = path.join(process.cwd(), 'backend/prisma/dev.db');
      const rootDbPath = path.join(process.cwd(), 'prisma/dev.db');
      if (fs.existsSync(srcDbPath)) {
        fs.copyFileSync(srcDbPath, tmpDbPath);
      } else if (fs.existsSync(rootDbPath)) {
        fs.copyFileSync(rootDbPath, tmpDbPath);
      }
    }
    process.env.DATABASE_URL = `file:${tmpDbPath}`;
  } catch (err) {
    console.error('Failed to initialize Vercel SQLite database:', err);
  }
}

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// API Routes
app.use('/api', routes);

// Root route & healthcheck
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Campus Automation Platform API (KPRCAP 2.0)',
    version: '2.0.0',
  });
});

app.get('/', (req, res) => {
  res.json({
    status: 'online',
    system: 'Campus Automation Platform API (KPRCAP 2.0)',
    version: '2.0.0',
  });
});

// Serve frontend build static files if present
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

export default app;
