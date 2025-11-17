# Script: Build de Producao Automatico

Write-Host "Executando build de producao..." -ForegroundColor Cyan

# Verificar dependencias
if (-not (Test-Path "node_modules")) {
    Write-Host "[AVISO] Instalando dependencias..." -ForegroundColor Yellow
    npm install
}

# Verificar .env.local
if (-not (Test-Path ".env.local")) {
    Write-Host "[ERRO] .env.local nao encontrado!" -ForegroundColor Red
    Write-Host "Execute: .\auto-setup-env.ps1" -ForegroundColor Yellow
    exit 1
}

# Type check
Write-Host "Executando type check..." -ForegroundColor Cyan
npm run type-check
if ($LASTEXITCODE -ne 0) {
    Write-Host "[AVISO] Erros de tipo encontrados" -ForegroundColor Yellow
}

# Build
Write-Host "Executando build..." -ForegroundColor Cyan
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "[SUCESSO] Build concluido!" -ForegroundColor Green
    Write-Host "Para iniciar: npm start" -ForegroundColor Cyan
} else {
    Write-Host "[ERRO] Falha no build" -ForegroundColor Red
    exit 1
}

