#!/bin/bash

# Property Connect Hub Deployment Script for Ubuntu
# This script automates the deployment process on an Ubuntu VPS

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    print_error "Please don't run this script as root/sudo"
    exit 1
fi

# Start and enable PostgreSQL
print_status "Starting PostgreSQL..."
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Install dependencies
print_status "Installing dependencies..."
cd ~/app/real-sublets/backend
npm install

cd ~/app/real-sublets
npm install

# Create environment file
print_status "Creating environment file..."
cd ~/app/real-sublets/backend
cat > .env << EOF
PORT=3001
JWT_SECRET=your-super-secret-jwt-key-change-this-for-production
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=real_sublets
NODE_ENV=production
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=oteepsender@gmail.com
EMAIL_PASS='ptlf xbvp yjwm wvrf'
EMAIL_FROM=noreply@realsublets.com
FRONTEND_URL=http://realsublets.com
EOF

# Build frontend
print_status "Building frontend..."
cd ~/app/real-sublets
npm run build


# Create PM2 ecosystem file
print_status "Creating PM2 configuration..."
cd ~/app/real-sublets
cat > ecosystem.config.cjs << EOF
module.exports = {
  apps: [
    {
      name: 'real-sublets-backend',
      cwd: './backend',
      script: 'src/server.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production'
      }
    },
    {
      name: 'real-sublets-frontend',
      script: 'node_modules/.bin/vite',
      args: 'preview --port 3000 --host 0.0.0.0',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};
EOF

# Start applications with PM2
print_status "Starting applications with PM2..."
pm2 start ecosystem.config.cjs

# Save PM2 configuration
pm2 save