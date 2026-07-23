# Campus Automation Platform (KPRCAP 2.0) — Installation Guide

This guide covers setting up the system locally for development, running via Docker Compose, and deploying in production with MySQL.

---

## 💻 1. Local Development Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Git**: Installed

### Step 1: Clone Repository
```bash
git clone https://github.com/AkhileshPrakash/academic-link-tool.git
cd academic-link-tool
```

### Step 2: Install Backend Dependencies & Seed Database
```bash
cd backend
npm install
npx prisma generate
npm run prisma:seed
```

### Step 3: Start Backend Server
```bash
npm run dev
# Server running at http://localhost:5000
```

### Step 4: Install Frontend Dependencies & Start App
```bash
cd ../frontend
npm install
npm run dev
# Frontend running at http://localhost:5173 or http://localhost:3000
```

---

## 🐳 2. Docker Deployment

Launch MySQL database, Node.js backend, and React frontend in Docker containers:

```bash
docker-compose -f docker/docker-compose.yml up --build -d
```

Check status:
```bash
docker-compose -f docker/docker-compose.yml ps
```

---

## 🗄️ 3. Production MySQL Database Configuration

1. Set `.env` in `backend/`:
```env
DATABASE_URL="mysql://root:password@localhost:3306/kprcap"
PORT=5000
JWT_SECRET="kprcap_super_secret_jwt_key_2026"
```

2. Run MySQL Prisma Migration:
```bash
cd backend
npx prisma db push --schema=prisma/schema.mysql.prisma
npm run prisma:seed
```
