# Script: Iniciar Desenvolvimento Automaticamente

Write-Host "Iniciando ambiente de desenvolvimento..." -ForegroundColor Cyan

# Verificar Node.js
try {
    $nodeVersion = node --version
    Write-Host "[OK] Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERRO] Node.js nao encontrado!" -ForegroundColor Red
    Write-Host "Instale de: https://nodejs.org" -ForegroundColor Yellow
    exit 1
}

# Verificar dependencias
if (-not (Test-Path "node_modules")) {
    Write-Host "[AVISO] Dependencias nao instaladas" -ForegroundColor Yellow
    $instalar = Read-Host "Deseja instalar agora? (S/N)"
    if ($instalar -eq "S" -or $instalar -eq "s") {
        npm install
        if ($LASTEXITCODE -ne 0) {
            Write-Host "[ERRO] Falha ao instalar dependencias" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "[ERRO] Instale as dependencias primeiro: npm install" -ForegroundColor Red
        exit 1
    }
}

# Verificar .env.local
if (-not (Test-Path ".env.local")) {
    Write-Host "[AVISO] .env.local nao encontrado" -ForegroundColor Yellow
    Write-Host "Execute: .\auto-setup-env.ps1" -ForegroundColor Cyan
    exit 1
}

# Verificar se Supabase esta configurado
$envContent = Get-Content ".env.local" -Raw
if ($envContent -match "your_supabase") {
    Write-Host "[AVISO] Configure o Supabase em .env.local" -ForegroundColor Yellow
    Write-Host "Execute: .\auto-setup-supabase.ps1" -ForegroundColor Cyan
    exit 1
}

Write-Host ""
Write-Host "══════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "Iniciando servidor de desenvolvimento..." -ForegroundColor Cyan
Write-Host "Acesse: http://localhost:3000" -ForegroundColor Green
Write-Host "══════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

# Iniciar servidor
npm run dev

