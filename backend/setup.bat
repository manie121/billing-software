@echo off
REM Billing Software Backend Setup Script for Windows

echo 🚀 Setting up Billing Software Backend...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

REM Check if .env file exists
if not exist .env (
    echo 📝 Creating .env file...
    (
        echo NODE_ENV=development
        echo PORT=5000
        echo MONGODB_URI=mongodb://localhost:27017/billing_software
        echo JWT_SECRET=your_super_secure_jwt_secret_key_here_change_this_in_production
        echo JWT_EXPIRE=30d
        echo FRONTEND_URL=http://localhost:5174
        echo ADMIN_EMAIL=admin@billingsoft.com
        echo ADMIN_PASSWORD=admin123
        echo RATE_LIMIT_WINDOW_MS=900000
        echo RATE_LIMIT_MAX_REQUESTS=100
    ) > .env
    echo ✅ Created .env file. Please update it with your configuration.
) else (
    echo ✅ .env file already exists.
)

REM Seed database
echo 🌱 Seeding database with sample data...
call npm run seed

echo.
echo ✅ Setup completed successfully!
echo.
echo 🔧 Available commands:
echo    npm run dev     - Start development server
echo    npm start       - Start production server
echo    npm run seed    - Seed database with sample data
echo    npm test        - Run tests
echo.
echo 🔐 Default login credentials:
echo    Admin: username=admin, password=admin123
echo    User:  username=user, password=user123
echo.
echo 🌐 API will be available at: http://localhost:5000
echo 📊 Health check: http://localhost:5000/health
echo.
echo To start the server, run: npm run dev
pause
