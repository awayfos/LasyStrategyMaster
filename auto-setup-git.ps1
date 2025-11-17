# Script AutomÃ¡tico Completo de Setup Git
# Este script tenta fazer TUDO automaticamente

Write-Host "ðŸš€ Iniciando setup automÃ¡tico do Git..." -ForegroundColor Cyan
Write-Host ""

# Configurar token
$env:GITHUB_TOKEN = "YOUR_GITHUB_TOKEN_HERE"
Write-Host "âœ… Token GitHub configurado na sessÃ£o" -ForegroundColor Green

# Tentar encontrar Git em vÃ¡rios locais
$gitPaths = @(
    "git",
    "C:\Program Files\Git\cmd\git.exe",
    "C:\Program Files (x86)\Git\cmd\git.exe",
    "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe"
)

$gitFound = $false
$gitPath = $null

foreach ($path in $gitPaths) {
    try {
        if ($path -eq "git") {
            $result = Get-Command git -ErrorAction SilentlyContinue
            if ($result) {
                $gitPath = "git"
                $gitFound = $true
                break
            }
        } else {
            if (Test-Path $path) {
                $gitPath = $path
                $gitFound = $true
                break
            }
        }
    } catch {
        continue
    }
}

if (-not $gitFound) {
    Write-Host "âŒ Git nÃ£o encontrado!" -ForegroundColor Red
    Write-Host ""
    Write-Host "ðŸ“¥ Para continuar, vocÃª precisa instalar o Git:" -ForegroundColor Yellow
    Write-Host "   1. Acesse: https://git-scm.com/download/win" -ForegroundColor White
    Write-Host "   2. Baixe e instale o Git" -ForegroundColor White
    Write-Host "   3. Reinicie o terminal" -ForegroundColor White
    Write-Host "   4. Execute este script novamente: .\auto-setup-git.ps1" -ForegroundColor White
    Write-Host ""
    Write-Host "ðŸ’¡ Ou execute manualmente apÃ³s instalar:" -ForegroundColor Cyan
    Write-Host "   git init" -ForegroundColor White
    Write-Host "   git add ." -ForegroundColor White
    Write-Host "   git commit -m 'Initial commit'" -ForegroundColor White
    Write-Host "   git remote add origin https://$env:GITHUB_TOKEN@github.com/USERNAME/REPO.git" -ForegroundColor White
    Write-Host "   git push -u origin main" -ForegroundColor White
    exit 1
}

Write-Host "âœ… Git encontrado: $gitPath" -ForegroundColor Green
Write-Host ""

# Usar o Git encontrado
if ($gitPath -ne "git") {
    $env:PATH = "$(Split-Path $gitPath -Parent);$env:PATH"
}

# Verificar versÃ£o
try {
    $version = & git --version
    Write-Host "ðŸ“¦ $version" -ForegroundColor Cyan
} catch {
    Write-Host "âŒ Erro ao verificar versÃ£o do Git" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "ðŸ”§ Configurando Git..." -ForegroundColor Cyan

# Configurar Git (com valores padrÃ£o)
& git config user.name "LasyStrategyMaster" 2>$null
& git config user.email "dev@lasystrategymaster.com" 2>$null

Write-Host "âœ… Git configurado" -ForegroundColor Green

# Verificar se jÃ¡ Ã© um repositÃ³rio
if (Test-Path .git) {
    Write-Host "â„¹ï¸  RepositÃ³rio Git jÃ¡ existe" -ForegroundColor Yellow
} else {
    Write-Host "ðŸ“¦ Inicializando repositÃ³rio..." -ForegroundColor Cyan
    & git init
    Write-Host "âœ… RepositÃ³rio inicializado" -ForegroundColor Green
}

# Adicionar arquivos
Write-Host "ðŸ“ Adicionando arquivos..." -ForegroundColor Cyan
& git add .
$fileCount = (& git status --short 2>$null | Measure-Object -Line).Lines
Write-Host "âœ… $fileCount arquivos adicionados" -ForegroundColor Green

# Verificar se hÃ¡ mudanÃ§as para commitar
$status = & git status --porcelain 2>$null
if ($status) {
    Write-Host "ðŸ’¾ Criando commit inicial..." -ForegroundColor Cyan
    & git commit -m "Initial commit: LasyStrategyMaster - Complete trading signals system with Next.js, Supabase, and Kirvano AI"
    Write-Host "âœ… Commit criado com sucesso!" -ForegroundColor Green
} else {
    Write-Host "â„¹ï¸  Nenhuma mudanÃ§a para commitar" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "ðŸŽ‰ Setup local concluÃ­do!" -ForegroundColor Green
Write-Host ""

# Verificar se jÃ¡ tem remote
$remote = & git remote get-url origin 2>$null
if ($remote) {
    Write-Host "ðŸ“¡ Remote jÃ¡ configurado: $remote" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Para fazer push:" -ForegroundColor Yellow
    Write-Host "   git push -u origin main" -ForegroundColor White
} else {
    Write-Host "ðŸ“¡ PrÃ³ximo passo: Conectar ao GitHub" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Crie um repositÃ³rio no GitHub:" -ForegroundColor Yellow
    Write-Host "   https://github.com/new" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Execute (substitua USERNAME e REPO):" -ForegroundColor Yellow
    Write-Host "   git remote add origin https://$env:GITHUB_TOKEN@github.com/USERNAME/REPO.git" -ForegroundColor White
    Write-Host "   git branch -M main" -ForegroundColor White
    Write-Host "   git push -u origin main" -ForegroundColor White
    Write-Host ""
    Write-Host "ðŸ’¡ Ou me informe seu USERNAME do GitHub e eu posso tentar criar o comando completo!" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "âœ… Tudo pronto! Token configurado: $env:GITHUB_TOKEN" -ForegroundColor Green

