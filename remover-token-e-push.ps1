# Script: Remover Token e Fazer Push Seguro

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Removendo Token e Fazendo Push" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$token = "YOUR_GITHUB_TOKEN_HERE"
$tokenPlaceholder = "YOUR_GITHUB_TOKEN_HERE"

# Arquivos que contem o token
$filesToFix = @(
    "GIT-SETUP.md",
    "setup-completo.ps1",
    "setup-final.ps1",
    "auto-master.ps1",
    "fix-and-push.ps1",
    "executar-push.ps1",
    "SOLUCAO-PUSH.ps1",
    "resolver-push.ps1",
    "auto-fix-push.ps1",
    "setup-push.ps1"
)

Write-Host "[1/4] Removendo token dos arquivos..." -ForegroundColor Cyan

$filesChanged = 0
foreach ($file in $filesToFix) {
    if (Test-Path $file) {
        $content = Get-Content $file -Raw
        if ($content -match $token) {
            $newContent = $content -replace [regex]::Escape($token), $tokenPlaceholder
            Set-Content -Path $file -Value $newContent -Encoding UTF8 -NoNewline
            Write-Host "  [OK] Token removido de: $file" -ForegroundColor Green
            $filesChanged++
        }
    }
}

if ($filesChanged -eq 0) {
    Write-Host "  [INFO] Nenhum arquivo precisa ser alterado" -ForegroundColor Yellow
} else {
    Write-Host "  [OK] $filesChanged arquivo(s) atualizado(s)" -ForegroundColor Green
}

Write-Host ""

# Adicionar ao .gitignore
Write-Host "[2/4] Atualizando .gitignore..." -ForegroundColor Cyan
if (Test-Path ".gitignore") {
    $gitignore = Get-Content ".gitignore" -Raw
    if ($gitignore -notmatch "config-github.txt") {
        Add-Content -Path ".gitignore" -Value "`n# GitHub config`nconfig-github.txt"
        Write-Host "  [OK] .gitignore atualizado" -ForegroundColor Green
    } else {
        Write-Host "  [OK] .gitignore ja esta correto" -ForegroundColor Green
    }
}
Write-Host ""

# Fazer commit
Write-Host "[3/4] Criando commit seguro..." -ForegroundColor Cyan
git add .
git commit -m "Remove GitHub token from files for security" --allow-empty 2>$null

if ($filesChanged -gt 0) {
    git commit -m "Remove GitHub token from files for security" 2>$null
    Write-Host "  [OK] Commit criado" -ForegroundColor Green
} else {
    Write-Host "  [INFO] Nenhuma mudanca para commitar" -ForegroundColor Yellow
}
Write-Host ""

# Fazer push
Write-Host "[4/4] Fazendo push seguro..." -ForegroundColor Cyan
Write-Host ""

$pushResult = git push -u origin main 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host "[SUCESSO] Push realizado com sucesso!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Repositorio: https://github.com/awayfos/LasyStrategyMaster" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "[AVISO] Push ainda pode ter problemas" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Se o erro persistir, voce pode:" -ForegroundColor Cyan
    Write-Host "1. Permitir o push via URL do GitHub:" -ForegroundColor White
    Write-Host "   https://github.com/awayfos/LasyStrategyMaster/security/secret-scanning/unblock-secret/35aVnv72Q6CUe392nb7wiDgPGb5" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. OU remover o commit antigo e criar um novo:" -ForegroundColor White
    Write-Host "   git reset --soft HEAD~1" -ForegroundColor Gray
    Write-Host "   git commit -m 'Initial commit'" -ForegroundColor Gray
    Write-Host "   git push -u origin main" -ForegroundColor Gray
    Write-Host ""
}




