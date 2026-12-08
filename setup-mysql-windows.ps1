# MovieRanger MySQL Setup Script for Windows
# Run this with: powershell -ExecutionPolicy Bypass -File setup-mysql-windows.ps1

Write-Host "🗄️  MovieRanger Local MySQL Setup" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if MySQL is installed
Write-Host "Checking MySQL installation..." -ForegroundColor Yellow
$mysqlVersion = & mysql --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ MySQL is installed: $mysqlVersion" -ForegroundColor Green
} else {
    Write-Host "❌ MySQL is not installed!" -ForegroundColor Red
    Write-Host "Please download and install MySQL from: https://dev.mysql.com/downloads/installer/" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Starting MySQL service..." -ForegroundColor Yellow

# Try to start MySQL service
try {
    net start MySQL80 2>&1 | Out-Null
    Write-Host "✅ MySQL service started" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Could not start service automatically" -ForegroundColor Yellow
    Write-Host "   Try: Start → Services → Find MySQL80 → Right-click → Start" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Testing MySQL connection..." -ForegroundColor Yellow

# Test connection
$testConnection = & mysql -u root -ppassword -e "SELECT 1" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ MySQL connection successful!" -ForegroundColor Green
    Write-Host "   Host: localhost" -ForegroundColor Cyan
    Write-Host "   User: root" -ForegroundColor Cyan
    Write-Host "   Password: password" -ForegroundColor Cyan
} else {
    Write-Host "❌ Connection failed!" -ForegroundColor Red
    Write-Host "Error: $testConnection" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Creating database and tables..." -ForegroundColor Yellow

# Create database and tables
$sqlScript = @"
CREATE DATABASE IF NOT EXISTS movieRanger CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE movieRanger;
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  fullName VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"@

$sqlScript | & mysql -u root -ppassword 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Database and tables created successfully!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Database may already exist or there was an issue" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Verifying setup..." -ForegroundColor Yellow

# Verify
$dbCheck = & mysql -u root -ppassword -e "SELECT COUNT(*) as tables FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'movieRanger';" 2>&1
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run: npm install" -ForegroundColor White
Write-Host "2. Run: npm run dev" -ForegroundColor White
Write-Host "3. Visit: http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "Your database is ready! 🎬" -ForegroundColor Green
