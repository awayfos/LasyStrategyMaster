# Script Completo de Setup - LasyStrategyMaster
# Este script faz TUDO automaticamente quando possivel

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LasyStrategyMaster - Setup Automatico" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configurar token
$env:GITHUB_TOKEN = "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"
Write-Host "[OK] Token GitHub configurado" -ForegroundColor Green

# Solicitar username do GitHub
Write-Host ""
Write-Host "Por favor, informe seu USERNAME do GitHub:" -ForegroundColor Yellow
Write-Host "(Exemplo: se sua URL e github.com/john, o username e 'john')" -ForegroundColor Gray
$githubUsername = Read-Host "Username"

if ([string]::IsNullOrWhiteSpace($githubUsername)) {
    Write-Host "[ERRO] Username nao pode estar vazio!" -ForegroundColor Red
    exit 1
}

$repoName = "LasyStrategyMaster"
$repoUrl = "https://$env:GITHUB_TOKEN@github.com/$githubUsername/$repoName.git"

Write-Host ""
Write-Host "[OK] Username configurado: $githubUsername" -ForegroundColor Green
Write-Host "[OK] Repositorio: $githubUsername/$repoName" -ForegroundColor Green
Write-Host ""

# Tentar encontrar Git
$gitFound = $false
try {
    $null = Get-Command git -ErrorAction Stop
    $gitFound = $true
    $gitPath = "git"
} catch {
    $gitFound = $false
}

# Criar arquivo com comandos personalizados
$comandosFile = "COMANDOS-$githubUsername.txt"
$comandos = @"
# Comandos Personalizados para $githubUsername
# Token ja configurado na sessao

# 1. Inicializar repositorio (se Git estiver instalado)
git init
git config user.name "$githubUsername"
git config user.email "$githubUsername@users.noreply.github.com"

# 2. Adicionar e commitar
git add .
git commit -m "Initial commit: LasyStrategyMaster - Complete trading signals system"

# 3. Conectar ao GitHub e fazer push
git remote add origin $repoUrl
git branch -M main
git push -u origin main
"@

Set-Content -Path $comandosFile -Value $comandos -Encoding UTF8
Write-Host "[INFO] Comandos personalizados salvos em: $comandosFile" -ForegroundColor Cyan
Write-Host ""

if (-not $gitFound) {
    Write-Host "[AVISO] Git nao encontrado no sistema" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "PROXIMOS PASSOS:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Instale o Git:" -ForegroundColor Yellow
    Write-Host "   https://git-scm.com/download/win" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Crie o repositorio no GitHub:" -ForegroundColor Yellow
    Write-Host "   https://github.com/new" -ForegroundColor White
    Write-Host "   Nome: $repoName" -ForegroundColor White
    Write-Host "   NAO marque README, .gitignore ou license" -ForegroundColor White
    Write-Host ""
    Write-Host "3. Execute os comandos do arquivo: $comandosFile" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "----------------------------------------" -ForegroundColor Gray
    Write-Host $comandos -ForegroundColor White
    Write-Host "----------------------------------------" -ForegroundColor Gray
    Write-Host ""
    exit 0
}

# Git encontrado - executar tudo automaticamente
Write-Host "[OK] Git encontrado!" -ForegroundColor Green
Write-Host ""

try {
    $version = git --version
    Write-Host "[INFO] $version" -ForegroundColor Cyan
} catch {
    Write-Host "[ERRO] Erro ao verificar Git" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Configurando Git..." -ForegroundColor Cyan
git config user.name "$githubUsername" 2>$null
git config user.email "$githubUsername@users.noreply.github.com" 2>$null
Write-Host "[OK] Git configurado" -ForegroundColor Green

# Inicializar repositorio
if (Test-Path .git) {
    Write-Host "[INFO] Repositorio Git ja existe" -ForegroundColor Yellow
} else {
    Write-Host "Inicializando repositorio..." -ForegroundColor Cyan
    git init
    Write-Host "[OK] Repositorio inicializado" -ForegroundColor Green
}

# Adicionar arquivos
Write-Host "Adicionando arquivos..." -ForegroundColor Cyan
git add .
$fileCount = (git ls-files 2>$null | Measure-Object -Line).Lines
Write-Host "[OK] $fileCount arquivos adicionados" -ForegroundColor Green

# Criar commit
$status = git status --porcelain 2>$null
if ($status) {
    Write-Host "Criando commit..." -ForegroundColor Cyan
    git commit -m "Initial commit: LasyStrategyMaster - Complete trading signals system"
    Write-Host "[OK] Commit criado!" -ForegroundColor Green
} else {
    Write-Host "[INFO] Nenhuma mudanca para commitar" -ForegroundColor Yellow
}

# Verificar remote
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "[INFO] Remote ja configurado: $existingRemote" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Para atualizar o remote:" -ForegroundColor Cyan
    Write-Host "   git remote set-url origin $repoUrl" -ForegroundColor White
} else {
    Write-Host "Configurando remote..." -ForegroundColor Cyan
    git remote add origin $repoUrl 2>$null
    Write-Host "[OK] Remote configurado" -ForegroundColor Green
}

# Renomear branch para main
Write-Host "Configurando branch main..." -ForegroundColor Cyan
git branch -M main 2>$null
Write-Host "[OK] Branch configurada" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Gray
Write-Host "[SUCESSO] SETUP LOCAL CONCLUIDO!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Gray
Write-Host ""

# Verificar se repositorio existe no GitHub
Write-Host "PROXIMO PASSO: Criar repositorio no GitHub" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Acesse: https://github.com/new" -ForegroundColor Yellow
Write-Host "2. Nome do repositorio: $repoName" -ForegroundColor White
Write-Host "3. NAO marque: README, .gitignore ou license" -ForegroundColor White
Write-Host "4. Clique em 'Create repository'" -ForegroundColor White
Write-Host ""
Write-Host "5. Depois execute:" -ForegroundColor Yellow
Write-Host "   git push -u origin main" -ForegroundColor White
Write-Host ""

# Perguntar se quer fazer push agora
Write-Host "Deseja fazer push agora? (S/N)" -ForegroundColor Cyan
$resposta = Read-Host "Resposta"

if ($resposta -eq "S" -or $resposta -eq "s" -or $resposta -eq "Y" -or $resposta -eq "y") {
    Write-Host ""
    Write-Host "Fazendo push para GitHub..." -ForegroundColor Cyan
    git push -u origin main
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "[SUCESSO] Repositorio enviado para GitHub!" -ForegroundColor Green
        Write-Host "URL: https://github.com/$githubUsername/$repoName" -ForegroundColor Cyan
    } else {
        Write-Host ""
        Write-Host "[AVISO] Erro ao fazer push. Verifique:" -ForegroundColor Yellow
        Write-Host "   - Repositorio foi criado no GitHub?" -ForegroundColor White
        Write-Host "   - Token esta valido?" -ForegroundColor White
        Write-Host "   - URL esta correta?" -ForegroundColor White
    }
} else {
    Write-Host ""
    Write-Host "Execute quando estiver pronto:" -ForegroundColor Cyan
    Write-Host "   git push -u origin main" -ForegroundColor White
}

Write-Host ""
Write-Host "[OK] Setup concluido! Comandos salvos em: $comandosFile" -ForegroundColor Green
Write-Host ""
