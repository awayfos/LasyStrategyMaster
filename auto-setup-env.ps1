# Script: Configurar .env.local Automaticamente

Write-Host "Configurando .env.local..." -ForegroundColor Cyan

if (Test-Path ".env.local") {
    Write-Host "[AVISO] .env.local ja existe" -ForegroundColor Yellow
    $resposta = Read-Host "Deseja sobrescrever? (S/N)"
    if ($resposta -ne "S" -and $resposta -ne "s") {
        Write-Host "Cancelado" -ForegroundColor Yellow
        exit 0
    }
}

if (-not (Test-Path ".env.example")) {
    Write-Host "[ERRO] .env.example nao encontrado!" -ForegroundColor Red
    exit 1
}

# Copiar exemplo
Copy-Item ".env.example" ".env.local" -Force
Write-Host "[OK] .env.local criado" -ForegroundColor Green

Write-Host ""
Write-Host "IMPORTANTE: Edite .env.local com suas credenciais:" -ForegroundColor Yellow
Write-Host "  - NEXT_PUBLIC_SUPABASE_URL" -ForegroundColor White
Write-Host "  - NEXT_PUBLIC_SUPABASE_ANON_KEY" -ForegroundColor White
Write-Host "  - SUPABASE_SERVICE_ROLE_KEY" -ForegroundColor White
Write-Host ""

# Tentar abrir no editor
$editor = $env:EDITOR
if (-not $editor) {
    $editor = "notepad"
}

$abrir = Read-Host "Deseja abrir .env.local no editor? (S/N)"
if ($abrir -eq "S" -or $abrir -eq "s") {
    & $editor ".env.local"
}

