# Script: Instalar Dependencias Automaticamente

Write-Host "Instalando dependencias..." -ForegroundColor Cyan

if (-not (Test-Path "package.json")) {
    Write-Host "[ERRO] package.json nao encontrado!" -ForegroundColor Red
    exit 1
}

# Verificar Node.js
try {
    $nodeVersion = node --version
    Write-Host "[OK] Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERRO] Node.js nao encontrado!" -ForegroundColor Red
    Write-Host "Instale de: https://nodejs.org" -ForegroundColor Yellow
    exit 1
}

# Instalar dependencias
Write-Host "Executando npm install..." -ForegroundColor Cyan
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "[SUCESSO] Dependencias instaladas!" -ForegroundColor Green
} else {
    Write-Host "[ERRO] Falha ao instalar dependencias" -ForegroundColor Red
    exit 1
}

