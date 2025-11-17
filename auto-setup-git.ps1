# Script Automático Completo de Setup Git
# Este script tenta fazer TUDO automaticamente

Write-Host "🚀 Iniciando setup automático do Git..." -ForegroundColor Cyan
Write-Host ""

# Configurar token
$env:GITHUB_TOKEN = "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"
Write-Host "✅ Token GitHub configurado na sessão" -ForegroundColor Green

# Tentar encontrar Git em vários locais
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
    Write-Host "❌ Git não encontrado!" -ForegroundColor Red
    Write-Host ""
    Write-Host "📥 Para continuar, você precisa instalar o Git:" -ForegroundColor Yellow
    Write-Host "   1. Acesse: https://git-scm.com/download/win" -ForegroundColor White
    Write-Host "   2. Baixe e instale o Git" -ForegroundColor White
    Write-Host "   3. Reinicie o terminal" -ForegroundColor White
    Write-Host "   4. Execute este script novamente: .\auto-setup-git.ps1" -ForegroundColor White
    Write-Host ""
    Write-Host "💡 Ou execute manualmente após instalar:" -ForegroundColor Cyan
    Write-Host "   git init" -ForegroundColor White
    Write-Host "   git add ." -ForegroundColor White
    Write-Host "   git commit -m 'Initial commit'" -ForegroundColor White
    Write-Host "   git remote add origin https://$env:GITHUB_TOKEN@github.com/USERNAME/REPO.git" -ForegroundColor White
    Write-Host "   git push -u origin main" -ForegroundColor White
    exit 1
}

Write-Host "✅ Git encontrado: $gitPath" -ForegroundColor Green
Write-Host ""

# Usar o Git encontrado
if ($gitPath -ne "git") {
    $env:PATH = "$(Split-Path $gitPath -Parent);$env:PATH"
}

# Verificar versão
try {
    $version = & git --version
    Write-Host "📦 $version" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erro ao verificar versão do Git" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🔧 Configurando Git..." -ForegroundColor Cyan

# Configurar Git (com valores padrão)
& git config user.name "LasyStrategyMaster" 2>$null
& git config user.email "dev@lasystrategymaster.com" 2>$null

Write-Host "✅ Git configurado" -ForegroundColor Green

# Verificar se já é um repositório
if (Test-Path .git) {
    Write-Host "ℹ️  Repositório Git já existe" -ForegroundColor Yellow
} else {
    Write-Host "📦 Inicializando repositório..." -ForegroundColor Cyan
    & git init
    Write-Host "✅ Repositório inicializado" -ForegroundColor Green
}

# Adicionar arquivos
Write-Host "📝 Adicionando arquivos..." -ForegroundColor Cyan
& git add .
$fileCount = (& git status --short 2>$null | Measure-Object -Line).Lines
Write-Host "✅ $fileCount arquivos adicionados" -ForegroundColor Green

# Verificar se há mudanças para commitar
$status = & git status --porcelain 2>$null
if ($status) {
    Write-Host "💾 Criando commit inicial..." -ForegroundColor Cyan
    & git commit -m "Initial commit: LasyStrategyMaster - Complete trading signals system with Next.js, Supabase, and Kirvano AI"
    Write-Host "✅ Commit criado com sucesso!" -ForegroundColor Green
} else {
    Write-Host "ℹ️  Nenhuma mudança para commitar" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Setup local concluído!" -ForegroundColor Green
Write-Host ""

# Verificar se já tem remote
$remote = & git remote get-url origin 2>$null
if ($remote) {
    Write-Host "📡 Remote já configurado: $remote" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Para fazer push:" -ForegroundColor Yellow
    Write-Host "   git push -u origin main" -ForegroundColor White
} else {
    Write-Host "📡 Próximo passo: Conectar ao GitHub" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Crie um repositório no GitHub:" -ForegroundColor Yellow
    Write-Host "   https://github.com/new" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Execute (substitua USERNAME e REPO):" -ForegroundColor Yellow
    Write-Host "   git remote add origin https://$env:GITHUB_TOKEN@github.com/USERNAME/REPO.git" -ForegroundColor White
    Write-Host "   git branch -M main" -ForegroundColor White
    Write-Host "   git push -u origin main" -ForegroundColor White
    Write-Host ""
    Write-Host "💡 Ou me informe seu USERNAME do GitHub e eu posso tentar criar o comando completo!" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "✅ Tudo pronto! Token configurado: $env:GITHUB_TOKEN" -ForegroundColor Green

