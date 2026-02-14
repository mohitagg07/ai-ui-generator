# Deployment Guide

This guide explains how to deploy the AI UI Generator to production.

## Quick Deploy Options

### Option 1: Vercel (Frontend) + Render (Backend)

#### Backend Deployment (Render)

1. Push your code to GitHub
2. Go to [render.com](https://render.com)
3. Click "New" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Root Directory**: `backend`
6. Add environment variable:
   - `ANTHROPIC_API_KEY`: your API key
7. Click "Create Web Service"
8. Copy the deployed URL (e.g., `https://your-app.onrender.com`)

#### Frontend Deployment (Vercel)

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add environment variable:
   - `VITE_API_URL`: your backend URL from Render
5. Click "Deploy"

### Option 2: Fly.io (Full Stack)

#### Deploy Backend

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
flyctl auth login

# Navigate to backend
cd backend

# Create fly.toml
cat > fly.toml << 'EOF'
app = "ai-ui-generator-backend"

[build]
  builder = "paketobuildpacks/builder:base"

[env]
  PORT = "8000"

[[services]]
  http_checks = []
  internal_port = 8000
  processes = ["app"]
  protocol = "tcp"

  [[services.ports]]
    handlers = ["http"]
    port = 80

  [[services.ports]]
    handlers = ["tls", "http"]
    port = 443
EOF

# Deploy
flyctl launch
flyctl secrets set ANTHROPIC_API_KEY=your_key_here
flyctl deploy
```

#### Deploy Frontend

```bash
cd ../frontend

# Update .env with backend URL
echo "VITE_API_URL=https://ai-ui-generator-backend.fly.dev" > .env

# Build
npm run build

# Create fly.toml
cat > fly.toml << 'EOF'
app = "ai-ui-generator-frontend"

[build]
  builder = "heroku/buildpacks:20"

[[services]]
  http_checks = []
  internal_port = 8080
  processes = ["app"]
  protocol = "tcp"

  [[services.ports]]
    handlers = ["http"]
    port = 80

  [[services.ports]]
    handlers = ["tls", "http"]
    port = 443
EOF

# Deploy
flyctl launch
flyctl deploy
```

### Option 3: Railway

#### Deploy Backend

1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository
5. Configure:
   - **Root Directory**: `/backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `ANTHROPIC_API_KEY`: your API key
   - `PORT`: 8000
7. Deploy

#### Deploy Frontend

1. In Railway, add new service
2. Deploy from same repository
3. Configure:
   - **Root Directory**: `/frontend`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npx serve -s dist -l $PORT`
4. Add environment variable:
   - `VITE_API_URL`: backend URL
5. Deploy

### Option 4: Docker Deployment

#### Backend Dockerfile

Create `backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Frontend Dockerfile

Create `frontend/Dockerfile`:

```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose

Create `docker-compose.yml` in root:

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    environment:
      - VITE_API_URL=http://localhost:8000
    depends_on:
      - backend
    restart: unless-stopped
```

Deploy with:
```bash
docker-compose up -d
```

## Environment Variables

### Backend (.env)
```
ANTHROPIC_API_KEY=your_anthropic_api_key
PORT=8000
ALLOWED_ORIGINS=https://your-frontend-domain.com
```

### Frontend (.env)
```
VITE_API_URL=https://your-backend-domain.com
```

## CORS Configuration

If frontend and backend are on different domains, update `backend/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-domain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## SSL/HTTPS

Most platforms (Vercel, Render, Fly.io, Railway) provide automatic SSL certificates.

For custom domains:
1. Add your domain in platform settings
2. Update DNS records as instructed
3. Platform will provision SSL certificate

## Monitoring

### Health Checks

Backend includes health endpoints:
- `GET /health` - Basic health check
- `GET /` - Service info

### Logs

- **Vercel**: View logs in Vercel dashboard
- **Render**: View logs in Render dashboard
- **Fly.io**: `flyctl logs`
- **Railway**: View logs in Railway dashboard

## Performance Optimization

1. **Enable Gzip Compression**: Most platforms enable this by default
2. **CDN**: Use Vercel Edge Network or Cloudflare
3. **API Rate Limiting**: Add rate limiting middleware if needed
4. **Caching**: Cache component library responses

## Scaling

### Backend
- **Vercel**: Serverless auto-scaling
- **Render**: Scale in dashboard
- **Fly.io**: `flyctl scale count 2`

### Frontend
- Static files scale automatically on CDN

## Troubleshooting

### CORS Errors
- Ensure `ALLOWED_ORIGINS` in backend matches frontend domain
- Check that HTTPS is used for production

### API Connection Issues
- Verify `VITE_API_URL` is set correctly
- Ensure backend is accessible from frontend domain
- Check firewall/security group settings

### Build Failures
- Verify all dependencies are in package.json/requirements.txt
- Check Node.js and Python versions match development environment
- Review build logs for specific errors

## Cost Estimates

### Free Tier Options
- **Vercel**: Free for personal projects
- **Render**: Free tier available (sleeps after inactivity)
- **Fly.io**: Free tier available
- **Railway**: Free trial credits

### Estimated Costs (Low Traffic)
- **Vercel Pro**: ~$20/month
- **Render Standard**: ~$7/month
- **Fly.io**: ~$5-10/month
- **Railway**: ~$5/month

## Post-Deployment Checklist

- [ ] Backend health check responds
- [ ] Frontend loads correctly
- [ ] Can generate UI from natural language
- [ ] Code editor shows generated code
- [ ] Live preview renders correctly
- [ ] Version history works
- [ ] All 8 components render properly
- [ ] API key is secure (not in source code)
- [ ] CORS configured correctly
- [ ] SSL certificate active
- [ ] Custom domain configured (if applicable)

## Security Notes

1. **Never commit API keys** to version control
2. Use environment variables for all secrets
3. Enable HTTPS only in production
4. Implement rate limiting for production API
5. Review and update dependencies regularly

## Support

For deployment issues:
1. Check platform-specific documentation
2. Review application logs
3. Verify environment variables
4. Test locally first with production settings
