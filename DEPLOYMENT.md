# Deployment Guide - Medicine Supply Chain Management Platform

## Overview

This guide provides comprehensive instructions for deploying the SOA-based Medicine Supply Chain Management Platform in various environments.

## Prerequisites

- Node.js 16.0.0 or higher
- MongoDB 4.4 or higher
- Git
- PM2 (for production deployment)

## Environment Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd medicine-supply-chain-basic
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Configure the following environment variables:

```env
# Server Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/medicine-supply-chain
MONGODB_TEST_URI=mongodb://localhost:27017/medicine-supply-chain-test

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Security Configuration
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Email Configuration (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@yourdomain.com

# Frontend Configuration
FRONTEND_URL=http://localhost:3001
CORS_ORIGIN=http://localhost:3001

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=./logs/app.log
```

## Database Setup

### 1. Install MongoDB

#### Ubuntu/Debian:
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

#### macOS:
```bash
brew tap mongodb/brew
brew install mongodb-community@5.0
brew services start mongodb/brew/mongodb-community
```

#### Docker:
```bash
docker run --name mongodb -d -p 27017:27017 -v mongodb_data:/data/db mongo:5.0
```

### 2. Initialize Database

Run the setup script to create initial data:

```bash
npm run setup
```

This will create:
- Admin user (admin@example.com)
- Sample supplier (supplier@example.com)
- Sample medicines and inventory
- Default organizations and roles

## Deployment Options

### Option 1: Development Mode

For development and testing:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Option 2: Production Mode

#### Using Node.js directly:

```bash
npm start
```

#### Using PM2 (Recommended):

1. Install PM2 globally:
```bash
npm install -g pm2
```

2. Create PM2 ecosystem file (`ecosystem.config.js`):
```javascript
module.exports = {
  apps: [{
    name: 'medicine-supply-chain',
    script: 'server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

3. Start with PM2:
```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### Option 3: Docker Deployment

#### 1. Create Dockerfile:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

USER node

CMD ["npm", "start"]
```

#### 2. Create docker-compose.yml:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongodb:27017/medicine-supply-chain
    depends_on:
      - mongodb
    restart: unless-stopped

  mongodb:
    image: mongo:5.0
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    restart: unless-stopped

volumes:
  mongodb_data:
```

#### 3. Deploy with Docker Compose:

```bash
docker-compose up -d
```

### Option 4: Cloud Deployment

#### Heroku:

1. Install Heroku CLI
2. Create Heroku app:
```bash
heroku create your-app-name
```

3. Add MongoDB addon:
```bash
heroku addons:create mongolab:sandbox
```

4. Set environment variables:
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret-key
```

5. Deploy:
```bash
git push heroku main
```

#### AWS EC2:

1. Launch EC2 instance (Ubuntu 20.04 LTS)
2. Install Node.js and MongoDB
3. Clone repository and configure
4. Use PM2 for process management
5. Configure nginx as reverse proxy
6. Set up SSL with Let's Encrypt

#### DigitalOcean App Platform:

1. Connect GitHub repository
2. Configure build and run commands
3. Add MongoDB database
4. Set environment variables
5. Deploy

## Nginx Configuration (Production)

Create `/etc/nginx/sites-available/medicine-supply-chain`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/medicine-supply-chain /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## SSL Configuration

Using Let's Encrypt:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Monitoring and Logging

### 1. Application Logs

Logs are written to:
- Console (development)
- Files in `./logs/` directory (production)

### 2. PM2 Monitoring

```bash
pm2 monit
pm2 logs
pm2 status
```

### 3. Health Checks

The application provides a health check endpoint:
- `GET /health` - Returns system status and uptime

## Backup and Recovery

### Database Backup

```bash
# Create backup
mongodump --uri="mongodb://localhost:27017/medicine-supply-chain" --out=./backup/$(date +%Y%m%d)

# Restore backup
mongorestore --uri="mongodb://localhost:27017/medicine-supply-chain" ./backup/20241028/medicine-supply-chain
```

### Automated Backups

Create a cron job for daily backups:

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /path/to/backup-script.sh
```

## Security Considerations

1. **Environment Variables**: Never commit `.env` files
2. **JWT Secrets**: Use strong, unique secrets
3. **Database Security**: Enable authentication and use strong passwords
4. **HTTPS**: Always use SSL in production
5. **Rate Limiting**: Configure appropriate limits
6. **Input Validation**: All inputs are validated using Joi schemas
7. **CORS**: Configure appropriate origins
8. **Helmet**: Security headers are automatically added

## Performance Optimization

1. **Database Indexing**: Ensure proper indexes are created
2. **Caching**: Implement Redis for session storage
3. **CDN**: Use CDN for static assets
4. **Compression**: Enable gzip compression
5. **Clustering**: Use PM2 cluster mode

## Troubleshooting

### Common Issues

1. **Port Already in Use**:
```bash
sudo lsof -i :3000
sudo kill -9 <PID>
```

2. **MongoDB Connection Issues**:
- Check MongoDB service status
- Verify connection string
- Check firewall settings

3. **Permission Issues**:
```bash
sudo chown -R $USER:$USER /path/to/app
chmod -R 755 /path/to/app
```

4. **Memory Issues**:
- Monitor with `htop` or `pm2 monit`
- Increase server resources
- Optimize database queries

### Log Analysis

```bash
# View application logs
tail -f logs/app.log

# View PM2 logs
pm2 logs medicine-supply-chain

# View system logs
sudo journalctl -u mongod
```

## Scaling

### Horizontal Scaling

1. Use load balancer (nginx, HAProxy)
2. Deploy multiple application instances
3. Use shared session storage (Redis)
4. Database clustering/replication

### Vertical Scaling

1. Increase server resources (CPU, RAM)
2. Optimize database performance
3. Use SSD storage
4. Enable database indexing

## Support

For deployment issues or questions:
1. Check the logs first
2. Review this deployment guide
3. Check the main README.md
4. Create an issue in the repository

## Version History

- v1.0.0 - Initial release with basic SOA architecture
- v1.1.0 - Added web dashboard and enhanced testing