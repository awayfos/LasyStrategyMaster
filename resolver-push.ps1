# Script: Resolver Problema de Push Automaticamente

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Resolvendo Problema de Push" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$env:GITHUB_TOKEN = "YOUR_GITHUB_TOKEN_HERE"

# Detectar problema
$currentRemote = git remote get-url origin 2>$null
$hasPlaceholder = $currentRemote -match "seu-username-aqui"

if ($hasPlaceholder) {
    Write-Host "[PROBLEMA DETECTADO] Username placeholder no remote" -ForegroundColor Red
    Write-Host ""
    Write-Host "Remote atual: $currentRemote" -ForegroundColor Gray
    Write-Host ""
    
    # Criar script de solucao
    $solucaoScript = @"
# Script Gerado Automaticamente - Execute este arquivo
# Substitua SEU-USERNAME-REAL pelo seu username do GitHub

`$username = "SEU-USERNAME-REAL"  # <-- EDITE AQUI
`$token = "YOUR_GITHUB_TOKEN_HERE"
`$repo = "LasyStrategyMaster"

git remote set-url origin "https://`$token@github.com/`$username/`$repo.git"
git branch -M main
git push -u origin main
"@
    
    Set-Content -Path "SOLUCAO-PUSH.ps1" -Value $solucaoScript -Encoding UTF8
    Write-Host "[OK] Script de solucao criado: SOLUCAO-PUSH.ps1" -ForegroundColor Green
    Write-Host ""
    
    # Criar instrucoes
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host "  INSTRUCOES PARA RESOLVER" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "METODO 1 - Script Automatico (Recomendado):" -ForegroundColor Cyan
    Write-Host "  1. Abra o arquivo: SOLUCAO-PUSH.ps1" -ForegroundColor White
    Write-Host "  2. Substitua SEU-USERNAME-REAL pelo seu username" -ForegroundColor White
    Write-Host "  3. Execute: .\SOLUCAO-PUSH.ps1" -ForegroundColor White
    Write-Host ""
    Write-Host "METODO 2 - Comando Direto:" -ForegroundColor Cyan
    Write-Host "  git remote set-url origin https://$env:GITHUB_TOKEN@github.com/SEU-USERNAME/LasyStrategyMaster.git" -ForegroundColor White
    Write-Host "  (Substitua SEU-USERNAME)" -ForegroundColor Gray
    Write-Host "  git push -u origin main" -ForegroundColor White
    Write-Host ""
    Write-Host "METODO 3 - Editar config-github.txt:" -ForegroundColor Cyan
    Write-Host "  1. Abra: config-github.txt" -ForegroundColor White
    Write-Host "  2. Coloque: GITHUB_USERNAME=seu-username-real" -ForegroundColor White
    Write-Host "  3. Execute: .\fix-and-push.ps1" -ForegroundColor White
    Write-Host ""
    Write-Host "IMPORTANTE: Antes de fazer push, crie o repositorio:" -ForegroundColor Yellow
    Write-Host "  https://github.com/new" -ForegroundColor Cyan
    Write-Host "  Nome: LasyStrategyMaster" -ForegroundColor White
    Write-Host "  NAO marque README, .gitignore ou license" -ForegroundColor White
    Write-Host ""
    
    # Tentar fazer push mesmo assim para mostrar erro real
    Write-Host "Tentando push para verificar erro real..." -ForegroundColor Cyan
    Write-Host ""
    
    $pushResult = git push -u origin main 2>&1
    
    Write-Host "Resultado do push:" -ForegroundColor Yellow
    Write-Host $pushResult -ForegroundColor White
    Write-Host ""
    
    if ($pushResult -match "Repository not found") {
        Write-Host "[CONFIRMADO] Repositorio nao existe no GitHub" -ForegroundColor Red
        Write-Host "Crie o repositorio primeiro em: https://github.com/new" -ForegroundColor Yellow
    }
    
} else {
    Write-Host "[OK] Remote parece estar configurado corretamente" -ForegroundColor Green
    Write-Host "Tentando fazer push..." -ForegroundColor Cyan
    Write-Host ""
    
    git branch -M main 2>$null
    $pushResult = git push -u origin main 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[SUCESSO] Push realizado!" -ForegroundColor Green
    } else {
        Write-Host "[ERRO] Push falhou:" -ForegroundColor Red
        Write-Host $pushResult -ForegroundColor White
    }
}

Write-Host ""




