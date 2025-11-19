# Script: Configurar e Fazer Push para GitHub

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Configurar Push para GitHub" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Obter username
$githubUsername = ""

# Tentar ler do arquivo
if (Test-Path "config-github.txt") {
    $config = Get-Content "config-github.txt" | Where-Object { $_ -match "^GITHUB_USERNAME=" }
    if ($config) {
        $githubUsername = ($config -split "=")[1].Trim()
    }
}

# Se ainda nao tem, pedir
if ([string]::IsNullOrWhiteSpace($githubUsername) -or $githubUsername -eq "seu-username-aqui") {
    Write-Host "Por favor, informe seu USERNAME do GitHub:" -ForegroundColor Yellow
    Write-Host "(Exemplo: se sua URL e github.com/john, o username e 'john')" -ForegroundColor Gray
    $githubUsername = Read-Host "Username"
    
    if ([string]::IsNullOrWhiteSpace($githubUsername)) {
        Write-Host "[ERRO] Username nao pode estar vazio!" -ForegroundColor Red
        exit 1
    }
    
    # Salvar no arquivo
    Set-Content -Path "config-github.txt" -Value "GITHUB_USERNAME=$githubUsername" -Encoding UTF8
    Write-Host "[OK] Username salvo em config-github.txt" -ForegroundColor Green
}

Write-Host ""
Write-Host "Username configurado: $githubUsername" -ForegroundColor Green
Write-Host ""

# Configurar token
$env:GITHUB_TOKEN = "YOUR_GITHUB_TOKEN_HERE"
$repoName = "LasyStrategyMaster"
$repoUrl = "https://$env:GITHUB_TOKEN@github.com/$githubUsername/$repoName.git"

Write-Host "Verificando repositorio remoto..." -ForegroundColor Cyan

# Verificar remote atual
$currentRemote = git remote get-url origin 2>$null

if ($currentRemote -and $currentRemote -notmatch $githubUsername) {
    Write-Host "Atualizando remote..." -ForegroundColor Cyan
    git remote set-url origin $repoUrl
    Write-Host "[OK] Remote atualizado" -ForegroundColor Green
} elseif (-not $currentRemote) {
    Write-Host "Adicionando remote..." -ForegroundColor Cyan
    git remote add origin $repoUrl
    Write-Host "[OK] Remote adicionado" -ForegroundColor Green
} else {
    Write-Host "[OK] Remote ja configurado corretamente" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Gray
Write-Host "IMPORTANTE: Criar Repositorio no GitHub" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Gray
Write-Host ""
Write-Host "Antes de fazer push, voce precisa:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Acesse: https://github.com/new" -ForegroundColor Yellow
Write-Host "2. Nome do repositorio: $repoName" -ForegroundColor White
Write-Host "3. NAO marque:" -ForegroundColor White
Write-Host "   - Add a README file" -ForegroundColor Gray
Write-Host "   - Add .gitignore" -ForegroundColor Gray
Write-Host "   - Choose a license" -ForegroundColor Gray
Write-Host "4. Clique em 'Create repository'" -ForegroundColor White
Write-Host ""

$repositorioCriado = Read-Host "Repositorio ja foi criado no GitHub? (S/N)"

if ($repositorioCriado -ne "S" -and $repositorioCriado -ne "s") {
    Write-Host ""
    Write-Host "Crie o repositorio primeiro e execute este script novamente" -ForegroundColor Yellow
    Write-Host "Ou execute: .\setup-push.ps1" -ForegroundColor Cyan
    exit 0
}

Write-Host ""
Write-Host "Fazendo push para GitHub..." -ForegroundColor Cyan
Write-Host ""

# Garantir que estamos na branch main
git branch -M main 2>$null

# Fazer push
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host "[SUCESSO] Push realizado com sucesso!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Repositorio disponivel em:" -ForegroundColor Cyan
    Write-Host "https://github.com/$githubUsername/$repoName" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "[ERRO] Falha ao fazer push" -ForegroundColor Red
    Write-Host ""
    Write-Host "Possiveis causas:" -ForegroundColor Yellow
    Write-Host "  - Repositorio nao foi criado no GitHub" -ForegroundColor White
    Write-Host "  - Token GitHub invalido ou expirado" -ForegroundColor White
    Write-Host "  - Username incorreto" -ForegroundColor White
    Write-Host "  - Sem permissao para fazer push" -ForegroundColor White
    Write-Host ""
    Write-Host "Verifique e tente novamente" -ForegroundColor Cyan
}




