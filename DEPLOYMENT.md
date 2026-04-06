# EZS Platform - Deployment Guide

## Local Development Setup

### 1. Clone the Repository
```bash
git clone <repo-url> ezs-platform
cd ezs-platform
```

### 2. Install Dependencies

**Backend:**
```bash
cd backend
npm install
cp .env.example .env
```

**Frontend:**
```bash
cd ../frontend
npm install
cp .env.example .env
```

### 3. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:5173
```

### 4. Test the Application
- Visit http://localhost:5173
- Use demo credentials:
  - Email: `demo@ezs.app`
  - Password: `demo123`

---

## Deployment to Base44

### Prerequisites
- Base44 account created
- Base44 CLI installed: `npm install -g base44-cli`
- Domain: `ezs.app` (or your own)

### 1. Prepare for Production

**Backend - Create .env.production:**
```
NODE_ENV=production
PORT=5000
JWT_SECRET=your-very-secure-random-string
CORS_ORIGIN=https://ezs.app,https://*.ezs.app
DATABASE_PATH=/data/db.sqlite
```

**Frontend - Create .env.production:**
```
VITE_API_URL=https://api.ezs.app
VITE_APP_DOMAIN=ezs.app
VITE_APP_NAME=EZS
```

### 2. Build Frontend
```bash
cd frontend
npm run build
# Creates optimized dist/ folder
```

### 3. Deploy Backend to Base44

**Option A: Using Base44 CLI**
```bash
cd backend
base44 init  # Follow prompts
base44 deploy
```

**Option B: Using Docker**
```bash
cd backend
docker build -t ezs-backend:latest .
base44 push ezs-backend:latest
base44 deploy
```

### 4. Deploy Frontend to Base44

**Option A: Static hosting**
```bash
cd frontend
base44 deploy dist/
# Frontend serves at https://ezs.app
```

**Option B: Full Docker deployment**
```bash
cd frontend
docker build -t ezs-frontend:latest .
base44 push ezs-frontend:latest
base44 deploy
```

### 5. Configure DNS

In your domain registrar (GoDaddy, Namecheap, etc.):

```
A Record:    ezs.app         -> Base44 IP
A Record:    api.ezs.app     -> Base44 IP
A Record:    www.ezs.app     -> Base44 IP
CNAME:       *.ezs.app       -> api.ezs.app
```

Or use wildcard:
```
A Record:    ezs.app         -> Base44 IP
CNAME:       *.ezs.app       -> ezs.app
```

### 6. Set Environment Variables in Base44

```bash
base44 env set JWT_SECRET "your-very-secure-random-string"
base44 env set CORS_ORIGIN "https://ezs.app,https://*.ezs.app"
base44 env set DATABASE_PATH "/data/db.sqlite"
```

---

## Docker Compose Deployment

For self-hosted or VPS deployment:

### 1. Create .env file
```bash
cp .env.example .env
# Edit .env with your values
JWT_SECRET=your-secure-key
CORS_ORIGIN=https://your-domain.com
```

### 2. Deploy
```bash
docker-compose up -d
```

### 3. Access
- Frontend: http://localhost:3000
- API: http://localhost:5000/api

---

## Kubernetes Deployment

### 1. Create namespace
```bash
kubectl create namespace ezs
```

### 2. Build and push images
```bash
docker build -t your-registry/ezs-backend:latest ./backend
docker build -t your-registry/ezs-frontend:latest ./frontend

docker push your-registry/ezs-backend:latest
docker push your-registry/ezs-frontend:latest
```

### 3. Create ConfigMap and Secrets
```bash
kubectl create secret generic ezs-secrets \
  --from-literal=JWT_SECRET=your-secret \
  -n ezs

kubectl create configmap ezs-config \
  --from-literal=CORS_ORIGIN=https://your-domain.com \
  -n ezs
```

### 4. Deploy (create deployments manifest)
See `k8s/` directory for YAML files

---

## Production Checklist

- [ ] Change `JWT_SECRET` to a secure random string
- [ ] Set `NODE_ENV=production`
- [ ] Configure CORS_ORIGIN for your domain
- [ ] Enable HTTPS/SSL certificates
- [ ] Set up database backups
- [ ] Configure persistent volumes for uploads
- [ ] Set up monitoring and logging
- [ ] Enable rate limiting
- [ ] Configure firewall rules
- [ ] Test email notifications (future)
- [ ] Set up CDN for static assets
- [ ] Enable gzip compression
- [ ] Set appropriate database connection limits

---

## Monitoring and Maintenance

### Health Check
```bash
curl https://api.ezs.app/api/health
```

### View Logs
```bash
# Docker
docker logs <container-id>

# Kubernetes
kubectl logs -f deployment/ezs-backend -n ezs

# Base44
base44 logs
```

### Database Backup
```bash
# Local backup
cp backend/db/db.sqlite backup/db-$(date +%Y%m%d).sqlite

# Automated backup (add to cron)
0 2 * * * cp /app/db/db.sqlite /backups/db-$(date +\%Y\%m\%d).sqlite
```

---

## Scaling

### Horizontal Scaling
- Frontend: Increase nginx replicas
- Backend: Add multiple app instances with load balancer
- Database: Consider migration to PostgreSQL + replication

### Database Migration
To migrate from SQLite to PostgreSQL:

1. Export SQLite data
2. Create PostgreSQL database
3. Import data with migration script
4. Update connection string in .env

---

## Troubleshooting

### Subdomains not resolving
- Check DNS records propagation (24-48 hours)
- Verify wildcard CNAME is set
- Test with `nslookup test.ezs.app`

### CORS errors
- Ensure CORS_ORIGIN matches your domain
- Check Backend is accessible from frontend domain
- Verify browser console for specific errors

### Files not uploading
- Check uploads/ directory permissions
- Verify file size limits
- Check database connection

### Database locked
- Restart backend service
- Check for concurrent connections
- Monitor database file permissions

---

## Support

- Documentation: https://github.com/ezs-platform/docs
- Issues: https://github.com/ezs-platform/ezs/issues
- Email: support@ezs.app
