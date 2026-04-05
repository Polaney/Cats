# 🚀 CatCloud: Ultimate VPS Deployment Guide (Ubuntu 22.04 / 24.04)

This guide provides a comprehensive, step-by-step walkthrough for deploying the complete CatCloud (WhiskerSync) stack onto a fresh Linux VPS (Virtual Private Server). 

Whether you are using a provider in the Netherlands (like Hetzner, DigitalOcean, or Vultr) or anywhere else in the world, these instructions will help you establish a secure, production-ready environment using **Nginx, PM2, and PostgreSQL**.

---

## 📋 Prerequisites
- A fresh **Ubuntu 22.04 LTS** or **Ubuntu 24.04 LTS** Server.
- Minimum 1GB RAM (2GB+ highly recommended for Next.js build processes).
- A designated Domain Name (e.g., `catcloud.nl`) pointed via A-Record to your VPS Public IP Address.
- SSH access to your server as `root` (or a user with `sudo` privileges).

---

## Step 1: Initial System Setup & Security

Connect to your VPS via SSH:
```bash
ssh root@YOUR_VPS_IP
```

Update the operating system's package list and upgrade existing software:
```bash
sudo apt update && sudo apt upgrade -y
```

Install essential utility software:
```bash
sudo apt install curl git ufw nginx -y
```

Configure the UFW Firewall to allow Web Traffic and SSH:
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
# Type 'y' and press Enter to confirm
```

---

## Step 2: Environment Provisioning (Node.js & PostgreSQL)

### 2.1 Installing Node.js (v20 LTS fallback)
CatCloud requires a modern Node environment. Next.js and Prisma favor newer Node architectures.

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Verify installations:
```bash
node -v  # Should output v20.x.x
npm -v   # Should output 10.x.x+
```

### 2.2 Installing PostgreSQL
Install the database engine:
```bash
sudo apt install postgresql postgresql-contrib -y
```

Start the Postgres system service:
```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 2.3 Creating the Database and User
Log into the interactive PostgreSQL terminal:
```bash
sudo -u postgres psql
```

Execute the following SQL commands (replace `secure_password` with a strong password):
```sql
CREATE DATABASE catcloud;
CREATE USER catadmin WITH ENCRYPTED PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE catcloud TO catadmin;
\c catcloud
GRANT ALL ON SCHEMA public TO catadmin;
\q
```

---

## Step 3: Global Process Management (PM2)

PM2 is a daemon process manager that will keep your Express Backend and Next.js Frontend alive forever, restarting them automatically if they crash or the server reboots.

```bash
sudo npm install -g pm2
```

---

## Step 4: Cloning and Configuring CatCloud

Navigate to the optimal location for web applications:
```bash
cd /var/www
# Assume your git repo is public or you have deployment keys set up
git clone https://github.com/YourUsername/CatCloud.git catcloud
cd catcloud
```

*(Note: If your repo is private, use a Personal Access Token or SSH deployment keys).*

### 4.1 Backend Setup
```bash
cd /var/www/catcloud/backend
npm install
```

Create the backend environment file:
```bash
nano .env
```
Paste and modify the following into `.env`:
```env
PORT=4000
DATABASE_URL="postgresql://catadmin:secure_password@localhost:5432/catcloud?schema=public"
JWT_SECRET="generate_a_very_long_secure_random_string_here"
FRONTEND_URL="https://yourdomain.com"
```
*(Save and exit nano: `Ctrl+O`, `Enter`, `Ctrl+X`)*

**Initialize the Database Schema:**
```bash
npx prisma generate
npx prisma migrate deploy
```
*(Note: If `migrate deploy` fails because there are no migrations yet, use `npx prisma db push` for the first deployment).*

**Start the Backend with PM2:**
```bash
pm2 start src/index.js --name "catcloud-backend"
```

### 4.2 Frontend Setup
```bash
cd /var/www/catcloud/frontend
npm install
```

Create the frontend environment file:
```bash
nano .env.local
```
Paste and modify the following into `.env.local`:
```env
NEXT_PUBLIC_API_URL="https://api.yourdomain.com/api"
NEXT_PUBLIC_SOCKET_URL="https://api.yourdomain.com"
```
*(Wait, using subdomains is cleaner. See Nginx setup below. If you don't want a subdomain, you can route `/api` through nginx).*

**Build the Next.js Production App:**
```bash
# This requires RAM. If your VPS has < 1GB RAM, this might crash.
npm run build
```

**Start the Frontend with PM2:**
```bash
pm2 start npm --name "catcloud-frontend" -- start
```

### 4.3 Save PM2 State
To ensure PM2 restarts your apps if the VPS is rebooted:
```bash
pm2 startup ubuntu
# COPY THE COMMAND PM2 OUTPUTS AND RUN IT IN YOUR TERMINAL
pm2 save
```

---

## Step 5: Nginx Reverse Proxy Setup (Connecting to the World)

We will configure Nginx to route `yourdomain.com` to your Next.js frontend (Port 3000), and `api.yourdomain.com` to your Express backend (Port 4000) for WebSockets and APIs.

*Ensure you have pointed BOTH `@` and `api` A-records in your DNS provider to the VPS IP.*

Remove the default Nginx config:
```bash
sudo rm /etc/nginx/sites-enabled/default
```

### 5.1 Create Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/catcloud
```

Paste the following configuration (replace `yourdomain.com` with your actual domain):

```nginx
# FRONTEND SERVER
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # Pass real IPs
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# BACKEND API & WEBSOCKETS SERVER
server {
    listen 80;
    server_name api.yourdomain.com;

    # Serve uploaded images statically
    location /uploads/ {
        alias /var/www/catcloud/backend/uploads/;
        access_log off;
        expires max;
    }

    # Proxy API and Socket.io traffic
    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;

        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site and restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/catcloud /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## Step 6: Securing with SSL (HTTPS) via Certbot

Browsers will block WebSockets and APIs if they aren't forced over HTTPS. Let's encrypt your site for free using Let's Encrypt.

Install Certbot:
```bash
sudo apt install certbot python3-certbot-nginx -y
```

Run Certbot to automatically configure SSL for your domains:
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```
*Follow the on-screen instructions. When asked, choose the option to **Redirect** all HTTP traffic to HTTPS.*

Certbot will automatically modify your Nginx file and reload the server.

---

## 🎉 Congratulations!

Your platform is now live.

1. Visit `https://yourdomain.com` to see the Next.js frontend.
2. Ensure you can register an account.
3. Test uploading a photo (it should save to the VPS `/uploads/` folder and be served via `https://api.yourdomain.com/uploads/...`).
4. Test the Global Chat to verify Socket.io `wss://` connections are bouncing through Nginx correctly.

### Updating your Code Later
When pushing new changes to Github, simply SSH into your server and run:
```bash
cd /var/www/catcloud
git pull origin main

cd backend
npm install
npx prisma generate
npx prisma db push
pm2 restart catcloud-backend

cd ../frontend
npm install
npm run build
pm2 restart catcloud-frontend
```
