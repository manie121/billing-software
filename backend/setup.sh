#!/bin/bash

# Billing Software Backend Setup Script

echo "🚀 Setting up Billing Software Backend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null
then
    echo "⚠️  MongoDB is not running. Please start MongoDB service."
    echo "   Windows: net start MongoDB"
    echo "   macOS: brew services start mongodb/brew/mongodb-community"
    echo "   Linux: sudo systemctl start mongod"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env 2>/dev/null || cat > .env << EOF
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/billing_software
JWT_SECRET=your_super_secure_jwt_secret_key_here_change_this_in_production
JWT_EXPIRE=30d
FRONTEND_URL=http://localhost:5174
ADMIN_EMAIL=admin@billingsoft.com
ADMIN_PASSWORD=admin123
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF
    echo "✅ Created .env file. Please update it with your configuration."
else
    echo "✅ .env file already exists."
fi

# Seed database
echo "🌱 Seeding database with sample data..."
npm run seed

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "🔧 Available commands:"
echo "   npm run dev     - Start development server"
echo "   npm start       - Start production server"
echo "   npm run seed    - Seed database with sample data"
echo "   npm test        - Run tests"
echo ""
echo "🔐 Default login credentials:"
echo "   Admin: username=admin, password=admin123"
echo "   User:  username=user, password=user123"
echo ""
echo "🌐 API will be available at: http://localhost:5000"
echo "📊 Health check: http://localhost:5000/health"
echo ""
echo "To start the server, run: npm run dev"
