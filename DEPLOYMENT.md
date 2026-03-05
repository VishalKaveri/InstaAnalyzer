# Deployment Guide

This guide walks you through deploying your Instagram Analyzer to production environments.

## 🚀 Local Deployment (Windows/Mac/Linux)

### Prerequisites

- Node.js 14+ installed
- npm or yarn package manager
- Project files

### Steps

1. **Install Dependencies**
```bash
npm install
```

2. **Start Server**
```bash
npm start
```

3. **Access Application**
- Open: http://localhost:3000

---

## 🌐 Cloud Deployment Options

### Option 1: Heroku (Free & Easy)

#### Prerequisites
- Heroku account (https://www.heroku.com)
- Heroku CLI installed

#### Steps

1. **Login to Heroku**
```bash
heroku login
```

2. **Create Procfile**
```bash
echo "web: node server.js" > Procfile
```

3. **Deploy**
```bash
heroku create your-app-name
git push heroku main
```

4. **View Logs**
```bash
heroku logs --tail
```

5. **Access Application**
```
https://your-app-name.herokuapp.com
```

#### Notes
- Free tier has limitations (512MB RAM)
- Default timeout: 30 seconds
- Consider upgrading for better performance

---

### Option 2: Railway.app

#### Prerequisites
- Railway account (https://railway.app)
- Railway CLI

#### Steps

1. **Connect Repository**
- Push code to GitHub
- Connect GitHub repo to Railway

2. **Configure**
- Add environment variables if needed
- Set Node environment

3. **Deploy**
- Railway auto-detects Node.js project
- Automatically deploys on push

4. **Custom Domain**
- Add domain in Railway dashboard

---

### Option 3: Replit

#### Prerequisites
- Replit account (https://replit.com)

#### Steps

1. **Fork/Create Project**
- Import from GitHub or create new

2. **Run**
- Click "Run" button
- Replit handles Node.js setup

3. **Share**
- Get shareable URL from Replit

#### Advantages
- No setup needed
- Built-in editor
- Easy collaboration

---

### Option 4: DigitalOcean (Affordable VPS)

#### Prerequisites
- DigitalOcean account
- SSH knowledge

#### Steps

1. **Create Droplet**
- Choose Ubuntu 20.04
- Size: $5/month minimum
- Add SSH key

2. **SSH into Server**
```bash
ssh root@<your-ip>
```

3. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs
```

4. **Clone Project**
```bash
git clone <your-repo-url>
cd instagram-analyzer
npm install
```

5. **Install PM2 (Process Manager)**
```bash
sudo npm install -g pm2
pm2 start server.js
pm2 startup
pm2 save
```

6. **Setup Nginx Reverse Proxy**
```bash
sudo apt install nginx
```

Edit `/etc/nginx/sites-available/default`:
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
    }
}
```

Restart Nginx:
```bash
sudo systemctl restart nginx
```

---

### Option 5: Docker Deployment

#### Prerequisites
- Docker installed
- Docker account (for Docker Hub)

#### Steps

1. **Create Dockerfile**

Already provided in project. Review with:
```bash
cat Dockerfile
```

2. **Build Image**
```bash
docker build -t instagram-analyzer .
```

3. **Run Container**
```bash
docker run -p 3000:3000 instagram-analyzer
```

4. **Push to Docker Hub**
```bash
docker tag instagram-analyzer username/instagram-analyzer
docker push username/instagram-analyzer
```

5. **Deploy with Docker Compose**

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  web:
    image: instagram-analyzer
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
```

Run:
```bash
docker-compose up
```

---

## 📋 Pre-Deployment Checklist

### Code Quality
- [ ] No console.log() statements (remove debug code)
- [ ] No sensitive data in code
- [ ] Environment variables configured
- [ ] Error handling implemented
- [ ] CORS properly configured

### Security
- [ ] Update all dependencies: `npm audit fix`
- [ ] Add HTTPS/SSL certificate
- [ ] Configure helmet for security headers
- [ ] Validate all file uploads
- [ ] Sanitize user inputs

### Performance
- [ ] Minify CSS/JavaScript
- [ ] Optimize images
- [ ] Enable compression (GZIP)
- [ ] Add caching headers
- [ ] Test with realistic data

### Documentation
- [ ] README.md updated
- [ ] Comments in code
- [ ] API documentation
- [ ] Deployment instructions

---

## 🔧 Production Configuration

### Environment Variables

Create `.env` file:
```
NODE_ENV=production
PORT=3000
MAX_FILE_SIZE=104857600
UPLOAD_DIR=uploads
```

Update `server.js`:
```javascript
require('dotenv').config();
const PORT = process.env.PORT || 3000;
```

### Add Dotenv

```bash
npm install dotenv
```

### Security Enhancements

```javascript
const helmet = require('helmet');
const compression = require('compression');

app.use(helmet());
app.use(compression());
```

Install:
```bash
npm install helmet compression
```

---

## 📊 Monitoring & Maintenance

### Monitor Application

#### Using PM2
```bash
pm2 monit
pm2 logs instagram-analyzer
```

#### Check Server Health
```bash
curl -I http://localhost:3000
```

### Auto-Restart on Crash

```bash
# Using PM2
pm2 start server.js --instances 4 --exec-mode cluster

# Using systemd (Linux)
# Create /etc/systemd/system/instagram-analyzer.service
```

---

## 🔒 SSL/HTTPS Setup

### Using Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --nginx -d your-domain.com

# Update Nginx config
```

---

## 📈 Scalability Improvements

### For Higher Traffic

1. **Load Balancing**
   - Use Nginx or HAProxy
   - Distribute across multiple servers

2. **Caching**
   - Add Redis for session caching
   - Cache processed results

3. **Database**
   - Move to MongoDB/PostgreSQL
   - Store historical data

4. **CDN**
   - Use CloudFlare for static assets
   - Reduce server load

---

## 💾 Backup & Recovery

### Backup Important Files

```bash
# Create backup
tar -czf backup-$(date +%Y%m%d).tar.gz uploads/

# Store in safe location
```

### Automated Backups

```bash
# Create cron job (Linux)
0 2 * * * tar -czf /backups/analyzer-backup-$(date +\%Y\%m\%d).tar.gz /var/www/instagram-analyzer
```

---

## 🐛 Troubleshooting Deployment

### Port Already in Use
```bash
lsof -i :3000
kill -9 <PID>
```

### Memory Issues
```bash
# Check memory usage
free -h
ps aux | grep node

# Increase swap (Linux)
sudo fallocate -l 2G /swapfile
```

### Upload Directory Permission
```bash
chmod -R 755 uploads/
chown -R www-data:www-data uploads/
```

### Node/npm Version Issues
```bash
# Check versions
node --version
npm --version

# Update Node
nvm install 16
nvm use 16
```

---

## 📞 Support & Resources

- **Heroku Docs**: https://devcenter.heroku.com/
- **Railway Docs**: https://docs.railway.app/
- **DigitalOcean Docs**: https://docs.digitalocean.com/
- **Docker Docs**: https://docs.docker.com/

---

## 🎯 Next Steps After Deployment

1. **Monitor Performance**
   - Check error logs
   - Monitor server resources
   - Track upload times

2. **Gather Feedback**
   - User experience
   - Feature requests
   - Bug reports

3. **Improvements**
   - Database integration
   - Advanced features
   - Performance optimization

4. **Marketing**
   - Social media
   - Instagram communities
   - Blog posts

---

**Successfully deployed! 🎉**

Need help? Check the README.md or contact support.
