# Start script for Renexus
Set-Location -Path "./apps/web"
Write-Host "Building the application..." -ForegroundColor Cyan
npx next build
Write-Host "Starting the application..." -ForegroundColor Green
npx next start -p 3002 