# 🚀 Free Deployment Guide for Campus Automation Platform (KPRCAP 2.0)

This guide provides a step-by-step walkthrough to deploy **KPRCAP 2.0** for **100% FREE** using modern, high-performance free hosting providers:

- **Frontend**: [Vercel](https://vercel.com) or [Netlify](https://netlify.com) (Free Tier, Global CDN)
- **Backend API**: [Render.com](https://render.com) (Free Web Service Tier)
- **Database**: [Turso (SQLite)](https://turso.tech) or [Neon (PostgreSQL)](https://neon.tech) or [Aiven / Railway](https://aiven.io) (Free Cloud Database)

---

## 🛠️ Step 1: Push Code to GitHub

Make sure all your latest project changes are pushed to your GitHub repository:
```bash
git add .
git commit -m "Prepare KPRCAP 2.0 for free cloud deployment"
git push origin main
```

---

## 🗄️ Step 2: Deploy Free Cloud Database (Option A: Neon PostgreSQL or Option B: Turso / Railway)

### Option A: Neon PostgreSQL (Recommended for Prisma)
1. Sign up at [neon.tech](https://neon.tech) (Free forever tier).
2. Create a new project called `kprcap-db`.
3. Copy the provided `DATABASE_URL` string (e.g. `postgresql://user:pass@ep-xyz.us-east-2.aws.neon.tech/kprcap?sslmode=require`).
4. In your project, run Prisma migrations against Neon:
   ```bash
   DATABASE_URL="your-neon-url-here" npx prisma db push --schema=backend/prisma/schema.mysql.prisma
   ```

---

## ⚙️ Step 3: Deploy Backend API on Render.com (Free)

1. Go to [Render.com](https://render.com) and create a free account.
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository `AkhileshPrakash/academic-link-tool`.
4. Configure the Web Service settings:
   - **Name**: `kprcap-backend`
   - **Root Directory**: `cap/backend` (or `backend` depending on repo structure)
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
5. Add **Environment Variables**:
   - `DATABASE_URL`: *(Your cloud database URL)*
   - `JWT_SECRET`: `kprcap_super_secret_jwt_key_2026`
   - `PORT`: `5000`
6. Click **Create Web Service**.
7. Once deployed, copy your live backend URL (e.g., `https://kprcap-backend.onrender.com`).

---

## 🌐 Step 4: Deploy Frontend on Vercel or Netlify (Free)

### Deploying on Vercel:
1. Log in to [Vercel.com](https://vercel.com) using your GitHub account.
2. Click **Add New...** -> **Project**.
3. Import repository `AkhileshPrakash/academic-link-tool`.
4. Configure Project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `cap/frontend` (or `./frontend`)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add Environment Variable:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://kprcap-backend.onrender.com` (Your Render Backend URL)
6. Click **Deploy**.

---

## 🔐 Credentials for Live System

- **HOD / Admin Account**:
  - **Username / Roll No**: `admin` or `ADM001`
  - **Password**: `kpramasamy`

- **Student Accounts**:
  - **Username / Roll No**: `23EC046` (Password: `23EC046`)
  - **Username / Roll No**: `23EC009` (Password: `23EC009`)
