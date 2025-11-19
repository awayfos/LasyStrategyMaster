# Script: Refazer Commit Sem Token

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Refazendo Commit Sem Token" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/3] Removendo commit antigo com token..." -ForegroundColor Cyan

# Verificar quantos commits temos
$commitCount = (git rev-list --count HEAD 2>$null)
Write-Host "  Commits encontrados: $commitCount" -ForegroundColor Gray

if ($commitCount -gt 1) {
    # Reset para antes do commit com token, mantendo arquivos
    git reset --soft HEAD~$($commitCount - 1) 2>$null
    Write-Host "  [OK] Reset realizado" -ForegroundColor Green
} else {
    Write-Host "  [INFO] Apenas um commit, fazendo reset completo" -ForegroundColor Yellow
    git reset --soft HEAD~1 2>$null
}

Write-Host ""

Write-Host "[2/3] Criando novo commit seguro..." -ForegroundColor Cyan

# Garantir que todos os arquivos estao sem token
$token = "YOUR_GITHUB_TOKEN_HERE"
$tokenPlaceholder = "YOUR_GITHUB_TOKEN_HERE"

Get-ChildItem -Recurse -File | Where-Object { 
    $_.Extension -in ".ps1", ".md", ".txt" -and 
    $_.FullName -notmatch "node_modules|\.git" 
} | ForEach-Object {
    $content = Get-Content $_.FullName -Raw -ErrorAction SilentlyContinue
    if ($content -and $content -match [regex]::Escape($token)) {
        $newContent = $content -replace [regex]::Escape($token), $tokenPlaceholder
        Set-Content -Path $_.FullName -Value $newContent -Encoding UTF8 -NoNewline
    }
}

# Adicionar tudo
git add .
git commit -m "Initial commit: LasyStrategyMaster - Complete trading signals system"
Write-Host "  [OK] Novo commit criado" -ForegroundColor Green
Write-Host ""

Write-Host "[3/3] Fazendo push..." -ForegroundColor Cyan
Write-Host ""

$pushResult = git push -u origin main --force 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host "[SUCESSO] Push realizado!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Repositorio: https://github.com/awayfos/LasyStrategyMaster" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "[ERRO] Push falhou" -ForegroundColor Red
    Write-Host ""
    Write-Host "Opcao 1 - Permitir via GitHub:" -ForegroundColor Yellow
    Write-Host "  Acesse a URL e permita o push:" -ForegroundColor White
    Write-Host "  https://github.com/awayfos/LasyStrategyMaster/security/secret-scanning/unblock-secret/35aVnv72Q6CUe392nb7wiDgPGb5" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Opcao 2 - Criar repositorio novo:" -ForegroundColor Yellow
    Write-Host "  Delete o repositorio atual e crie um novo" -ForegroundColor White
    Write-Host ""
}




