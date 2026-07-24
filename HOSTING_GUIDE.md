# 🚀 KPRCAP 2.0 Deployment & Hosting Guide

This guide provides step-by-step instructions to host **KPRCAP 2.0 (Campus Automation Platform)** online with full database persistence, authentication, and rules functionality.

---

## 🌟 Method 1: Render (Recommended - Free & 1-Click Deployment)

Render allows hosting both backend API and frontend in a single unified web service or separate services.

### Option A: Unified Single-Server Deployment (Easiest)

1. **Push your code to GitHub**:
   ```bash
   git add .
   git commit -m "KPRCAP 2.0 production release"
   git push origin main
   ```

2. **Create a New Web Service on Render**:
   - Go to [render.com](https://render.com) and click **New +** -> **Web Service**.
   - Connect your GitHub repository (`AkhileshPrakash/kprcap`).

3. **Configure Settings**:
   - **Name**: `kprcap-platform`
   - **Environment**: `Node`
   - **Region**: Oregon (US) or Singapore
   - **Branch**: `main`
   - **Root Directory**: Leave blank (or `./`)
   - **Build Command**:
     ```bash
     npm install && npm run build && cd backend && npx prisma db push && npx tsx src/database/seed.ts
     ```
   - **Start Command**:
     ```bash
     cd backend && npm start
     ```

4. **Set Environment Variables on Render**:
   - `JWT_SECRET`: `kprcap_super_secret_jwt_key_2026`
   - `NODE_ENV`: `production`

5. **Click Create Web Service**:
   - Render will build both frontend and backend, seed the initial database, and give you a live URL like `https://kprcap-platform.onrender.com`.

---

## ⚡ Method 2: Vercel (Frontend) + Render / Railway (Backend)

### Step 1: Deploy Backend to Render or Railway
- Deploy `backend/` directory as a Node.js Web Service on Render or Railway.
- Get your Live Backend API URL (e.g. `https://kprcap-backend.onrender.com`).

### Step 2: Deploy Frontend to Vercel
1. Go to [vercel.com](https://vercel.com) -> **Add New Project**.
2. Select your GitHub repository `kprcap`.
3. Set **Framework Preset**: `Vite`.
4. Set **Root Directory**: `frontend`.
5. Add **Environment Variable**:
   - `VITE_API_URL`: `https://kprcap-backend.onrender.com`
6. Click **Deploy**. Vercel will provide your live URL (e.g. `https://kprcap.vercel.app`).

---

## 💻 Method 3: VPS / Ubuntu Server (DigitalOcean, AWS, Linode)

If hosting on a Linux VPS using PM2 and Nginx:

1. **Clone repository on VPS**:
   ```bash
   git clone https://github.com/AkhileshPrakash/kprcap.git
   cd kprcap
   ```

2. **Install & Build**:
   ```bash
   npm install
   npm run build
   npm run prisma:seed
   ```

3. **Start Backend with PM2**:
   ```bash
   npm install -g pm2
   cd backend
   pm2 start dist/index.js --name "kprcap-backend"
   ```

4. **Nginx Reverse Proxy Config**:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           root /path/to/kprcap/frontend/dist;
           try_files $uri $uri/ /index.html;
       }

       location /api {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

---

## 🔑 Initial Demo Credentials for Testing

| Role | Username / Register No | Password |
|---|---|---|
| **Student 1** | `23EC009` | `password123` |
| **Student 2** | `23EC046` | `password123` |
| **Admin / HOD** | `ADM001` | `password123` |
