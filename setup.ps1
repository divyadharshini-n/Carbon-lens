# Install backend dependencies
Write-Host "📦 Installing backend dependencies..." -ForegroundColor Cyan
cd backend
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Backend installation failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
Write-Host ""

# Check if MongoDB is running
Write-Host "🔍 Checking MongoDB connection..." -ForegroundColor Cyan
$mongoRunning = $false

try {
    $result = mongo --eval "db.adminCommand('ping')" --quiet 2>$null
    if ($result -match "ok") {
        $mongoRunning = $true
        Write-Host "✅ MongoDB is running" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  MongoDB not detected locally" -ForegroundColor Yellow
}

if (-not $mongoRunning) {
    Write-Host ""
    Write-Host "MongoDB Setup Options:" -ForegroundColor Yellow
    Write-Host "1. Install MongoDB locally: https://www.mongodb.com/try/download/community"
    Write-Host "2. Use MongoDB Atlas (free): https://www.mongodb.com/atlas"
    Write-Host ""
    Write-Host "After MongoDB setup, update backend/.env with connection string"
    Write-Host ""
}

# Check for .env file
if (-not (Test-Path ".env")) {
    Write-Host "📝 Creating .env file from template..." -ForegroundColor Cyan
    Copy-Item ".env.example" ".env"
    Write-Host "✅ .env file created" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Edit backend/.env and add:" -ForegroundColor Yellow
    Write-Host "   - OPENAI_API_KEY=your_key_here" -ForegroundColor Yellow
    Write-Host "   - MONGODB_URI=your_mongo_connection_string" -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "✓ .env file exists" -ForegroundColor Gray
}

# Install frontend dependencies
Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Cyan
cd ..
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Frontend installation failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
Write-Host ""

Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🎉 Setup Complete!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Configure backend/.env (add your OpenAI API key)" -ForegroundColor White
Write-Host "2. Start MongoDB (if using local installation)" -ForegroundColor White
Write-Host "3. Seed knowledge base:" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Gray
Write-Host "   npm run collect-data" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Start backend server:" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "5. Start frontend (in new terminal):" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
