# Setup Final - LasyStrategyMaster
# Execute: .\setup-final.ps1 seu-username-github

param(
    [Parameter(Mandatory=$false)]
    [string]$githubUsername = ""
)

# Configurar token
$env:GITHUB_TOKEN = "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"

# Se username nao fornecido, tentar ler do arquivo de config
if ([string]::IsNullOrWhiteSpace($githubUsername)) {
    if (Test-Path "config-github.txt") {
        $config = Get-Content "config-github.txt" | Where-Object { $_ -match "^GITHUB_USERNAME=" }
        if ($config) {
            $githubUsername = ($config -split "=")[1].Trim()
        }
    }
}

# Se ainda nao tem username, pedir
if ([string]::IsNullOrWhiteSpace($githubUsername)) {
    Write-Host ""
    Write-Host "Por favor, informe seu USERNAME do GitHub:" -ForegroundColor Yellow
    Write-Host "Ou edite o arquivo config-github.txt e execute novamente" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Uso: .\setup-final.ps1 seu-username" -ForegroundColor Cyan
    Write-Host "Ou: Edite config-github.txt e execute: .\setup-final.ps1" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

$repoName = "LasyStrategyMaster"
$repoUrl = "https://$env:GITHUB_TOKEN@github.com/$githubUsername/$repoName.git"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Automatico - LasyStrategyMaster" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Username: $githubUsername" -ForegroundColor Green
Write-Host "Repositorio: $githubUsername/$repoName" -ForegroundColor Green
Write-Host ""

# Verificar Git
try {
    $null = Get-Command git -ErrorAction Stop
    $gitFound = $true
} catch {
    $gitFound = $false
}

# Criar comandos personalizados
$comandosFile = "COMANDOS-$githubUsername.txt"
$comandos = @"
# Comandos para $githubUsername
# Token configurado: $env:GITHUB_TOKEN

# 1. Inicializar
git init
git config user.name "$githubUsername"
git config user.email "$githubUsername@users.noreply.github.com"

# 2. Adicionar e commitar
git add .
git commit -m "Initial commit: LasyStrategyMaster"

# 3. Conectar e fazer push
git remote add origin $repoUrl
git branch -M main
git push -u origin main
"@

Set-Content -Path $comandosFile -Value $comandos -Encoding UTF8
Write-Host "[OK] Comandos salvos em: $comandosFile" -ForegroundColor Green
Write-Host ""

if (-not $gitFound) {
    Write-Host "[AVISO] Git nao encontrado!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "1. Instale Git: https://git-scm.com/download/win" -ForegroundColor Cyan
    Write-Host "2. Crie repositorio: https://github.com/new" -ForegroundColor Cyan
    Write-Host "   Nome: $repoName" -ForegroundColor White
    Write-Host "3. Execute os comandos de: $comandosFile" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Comandos:" -ForegroundColor Yellow
    Write-Host $comandos -ForegroundColor White
    exit 0
}

# Executar automaticamente
Write-Host "Executando setup automatico..." -ForegroundColor Cyan
Write-Host ""

git init 2>$null
git config user.name "$githubUsername" 2>$null
git config user.email "$githubUsername@users.noreply.github.com" 2>$null
Write-Host "[OK] Git configurado" -ForegroundColor Green

git add . 2>$null
$fileCount = (git ls-files 2>$null | Measure-Object -Line).Lines
Write-Host "[OK] $fileCount arquivos adicionados" -ForegroundColor Green

$status = git status --porcelain 2>$null
if ($status) {
    git commit -m "Initial commit: LasyStrategyMaster - Complete trading signals system" 2>$null
    Write-Host "[OK] Commit criado" -ForegroundColor Green
}

$existingRemote = git remote get-url origin 2>$null
if (-not $existingRemote) {
    git remote add origin $repoUrl 2>$null
    Write-Host "[OK] Remote configurado" -ForegroundColor Green
}

git branch -M main 2>$null

Write-Host ""
Write-Host "========================================" -ForegroundColor Gray
Write-Host "[SUCESSO] Setup local concluido!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Gray
Write-Host ""
Write-Host "PROXIMO PASSO:" -ForegroundColor Cyan
Write-Host "1. Crie o repositorio: https://github.com/new" -ForegroundColor Yellow
Write-Host "   Nome: $repoName" -ForegroundColor White
Write-Host "2. Execute: git push -u origin main" -ForegroundColor Yellow
Write-Host ""
Write-Host "Comandos completos em: $comandosFile" -ForegroundColor Gray
Write-Host ""

