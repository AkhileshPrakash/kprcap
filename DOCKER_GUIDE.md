# 🐳 Docker Deployment Guide — Campus Automation Platform (KPRCAP 2.0)

This guide shows you how to containerize, build, push to Docker Hub, and run **KPRCAP 2.0** on **any operating system or cloud server** (Linux, Windows, macOS, AWS, DigitalOcean, etc.).

---

## 📁 Included Docker Setup Files

- **`backend/Dockerfile`**: Multi-stage Node.js + Prisma image with automatic SQLite database setup & seeding.
- **`frontend/Dockerfile`**: Multi-stage Vite React build served via high-performance Nginx web server with API reverse proxy.
- **`frontend/nginx.conf`**: Nginx web server configuration routing `/api` requests to the backend service.
- **`docker-compose.yml`**: Full multi-container orchestration.

---

## 🚀 1. Run Locally with Docker Compose

Ensure Docker and Docker Compose are installed on your machine.

To build and launch the entire application stack:

```bash
# Navigate to the project root directory
cd cap

# Build images and start containers in detached mode
docker compose up --build -d
```

- **Frontend Web Portal**: Open [http://localhost:8080](http://localhost:8080)
- **Backend API Health Check**: Open [http://localhost:5000](http://localhost:5000)

To stop the running application:
```bash
docker compose down
```

---

## 📤 2. Push to Docker Hub (To Use on Any System)

Pushing your dockerized application to [Docker Hub](https://hub.docker.com) allows you or anyone else to pull and run the site on any system without needing source code or Node.js.

### Step 2.1: Log in to Docker Hub
```bash
docker login
```
*(Enter your Docker Hub username and password/access token)*

### Step 2.2: Build & Tag Images for Docker Hub
Replace `<your-dockerhub-username>` with your actual Docker Hub username:

```bash
# Tag Backend Image
docker tag kprcap-backend:latest <your-dockerhub-username>/kprcap-backend:latest

# Tag Frontend Image
docker tag kprcap-frontend:latest <your-dockerhub-username>/kprcap-frontend:latest
```

### Step 2.3: Push Images to Docker Hub
```bash
docker push <your-dockerhub-username>/kprcap-backend:latest
docker push <your-dockerhub-username>/kprcap-frontend:latest
```

---

## 🖥️ 3. How to Run on Any Computer (Using Pushed Images)

Once pushed to Docker Hub, anyone can run your application on any computer (Linux, macOS, Windows) using this minimal `docker-compose.yml` file:

```yaml
version: '3.8'

services:
  backend:
    image: <your-dockerhub-username>/kprcap-backend:latest
    container_name: kprcap-backend
    restart: always
    ports:
      - "5000:5000"
    environment:
      - PORT=5000
      - NODE_ENV=production
      - JWT_SECRET=kprcap_super_secret_jwt_key_2026
      - DATABASE_URL=file:./prisma/dev.db

  frontend:
    image: <your-dockerhub-username>/kprcap-frontend:latest
    container_name: kprcap-frontend
    restart: always
    ports:
      - "8080:80"
    depends_on:
      - backend
```

Simply run:
```bash
docker compose up -d
```
And access your application live at `http://localhost:8080`!

---

## 🔑 Login Credentials

- **Admin / HOD**: `ADM001` (Password: `password123`)
- **Student 1**: `23EC009` (Password: `password123`)
- **Student 2**: `23EC046` (Password: `password123`)
