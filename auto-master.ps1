# Master Script - LasyStrategyMaster
# Sistema de Automacao Completo

param(
    [string]$githubUsername = "",
    [switch]$skipGitCheck = $false
)

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LasyStrategyMaster - Automacao Completa" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. VERIFICACOES INICIAIS
Write-Host "[1/6] Verificando ambiente..." -ForegroundColor Cyan

# Verificar Node.js
$nodeInstalled = $false
try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion) {
        Write-Host "  [OK] Node.js: $nodeVersion" -ForegroundColor Green
        $nodeInstalled = $true
    }
} catch {
    Write-Host "  [AVISO] Node.js nao encontrado" -ForegroundColor Yellow
}

# Verificar npm
$npmInstalled = $false
if ($nodeInstalled) {
    try {
        $npmVersion = npm --version 2>$null
        if ($npmVersion) {
            Write-Host "  [OK] npm: $npmVersion" -ForegroundColor Green
            $npmInstalled = $true
        }
    } catch {
        Write-Host "  [AVISO] npm nao encontrado" -ForegroundColor Yellow
    }
}

# Verificar Git
$gitInstalled = $false
if (-not $skipGitCheck) {
    try {
        $gitVersion = git --version 2>$null
        if ($gitVersion) {
            Write-Host "  [OK] Git: $gitVersion" -ForegroundColor Green
            $gitInstalled = $true
        }
    } catch {
        Write-Host "  [AVISO] Git nao encontrado" -ForegroundColor Yellow
    }
}

# Verificar dependencias
$depsInstalled = Test-Path "node_modules"
if ($depsInstalled) {
    Write-Host "  [OK] Dependencias instaladas" -ForegroundColor Green
} else {
    Write-Host "  [PENDENTE] Dependencias nao instaladas" -ForegroundColor Yellow
}

# Verificar .env
$envExists = Test-Path ".env.local"
if ($envExists) {
    Write-Host "  [OK] Arquivo .env.local existe" -ForegroundColor Green
} else {
    Write-Host "  [PENDENTE] Arquivo .env.local nao existe" -ForegroundColor Yellow
}

Write-Host ""

# 2. INSTALAR DEPENDENCIAS
if (-not $depsInstalled -and $npmInstalled) {
    Write-Host "[2/6] Instalando dependencias..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  [OK] Dependencias instaladas" -ForegroundColor Green
    } else {
        Write-Host "  [ERRO] Falha ao instalar dependencias" -ForegroundColor Red
    }
    Write-Host ""
} else {
    Write-Host "[2/6] Dependencias: OK" -ForegroundColor Green
    Write-Host ""
}

# 3. CONFIGURAR .ENV
if (-not $envExists) {
    Write-Host "[3/6] Configurando .env.local..." -ForegroundColor Cyan
    
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env.local"
        Write-Host "  [OK] Arquivo .env.local criado" -ForegroundColor Green
        Write-Host "  [AVISO] Edite .env.local com suas credenciais" -ForegroundColor Yellow
    } else {
        Write-Host "  [AVISO] .env.example nao encontrado" -ForegroundColor Yellow
    }
    Write-Host ""
} else {
    Write-Host "[3/6] .env.local: OK" -ForegroundColor Green
    Write-Host ""
}

# 4. CONFIGURAR GIT
if ($gitInstalled) {
    Write-Host "[4/6] Configurando Git..." -ForegroundColor Cyan
    
    # Configurar token
    $env:GITHUB_TOKEN = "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"
    Write-Host "  [OK] Token GitHub configurado" -ForegroundColor Green
    
    # Obter username
    if ([string]::IsNullOrWhiteSpace($githubUsername)) {
        if (Test-Path "config-github.txt") {
            $config = Get-Content "config-github.txt" | Where-Object { $_ -match "^GITHUB_USERNAME=" }
            if ($config) {
                $githubUsername = ($config -split "=")[1].Trim()
            }
        }
    }
    
    if ([string]::IsNullOrWhiteSpace($githubUsername)) {
        Write-Host "  [INFO] Username nao configurado" -ForegroundColor Yellow
        Write-Host "  [INFO] Execute: .\auto-master.ps1 -githubUsername seu-username" -ForegroundColor Yellow
    } else {
        $repoName = "LasyStrategyMaster"
        $repoUrl = "https://$env:GITHUB_TOKEN@github.com/$githubUsername/$repoName.git"
        
        Write-Host "  [OK] Username: $githubUsername" -ForegroundColor Green
        
        # Inicializar Git se necessario
        if (-not (Test-Path ".git")) {
            git init 2>$null
            Write-Host "  [OK] Repositorio Git inicializado" -ForegroundColor Green
        }
        
        # Configurar Git
        git config user.name "$githubUsername" 2>$null
        git config user.email "$githubUsername@users.noreply.github.com" 2>$null
        Write-Host "  [OK] Git configurado" -ForegroundColor Green
        
        # Adicionar arquivos
        git add . 2>$null
        $fileCount = (git ls-files 2>$null | Measure-Object -Line).Lines
        Write-Host "  [OK] $fileCount arquivos no Git" -ForegroundColor Green
        
        # Verificar se precisa commitar
        $status = git status --porcelain 2>$null
        if ($status) {
            git commit -m "Initial commit: LasyStrategyMaster" 2>$null
            Write-Host "  [OK] Commit criado" -ForegroundColor Green
        }
        
        # Configurar remote
        $existingRemote = git remote get-url origin 2>$null
        if (-not $existingRemote) {
            git remote add origin $repoUrl 2>$null
            Write-Host "  [OK] Remote configurado" -ForegroundColor Green
        }
        
        git branch -M main 2>$null
        
        # Criar arquivo de comandos
        $comandosFile = "COMANDOS-$githubUsername.txt"
        $comandos = "git push -u origin main"
        Set-Content -Path $comandosFile -Value $comandos -Encoding UTF8
        Write-Host "  [OK] Comandos salvos" -ForegroundColor Green
    }
    Write-Host ""
} else {
    Write-Host "[4/6] Git: Nao instalado (pulando)" -ForegroundColor Yellow
    Write-Host ""
}

# 5. VERIFICAR SUPABASE
Write-Host "[5/6] Verificando Supabase..." -ForegroundColor Cyan

if ($envExists) {
    $envContent = Get-Content ".env.local" -Raw
    if ($envContent -match "your_supabase") {
        Write-Host "  [PENDENTE] Configure Supabase em .env.local" -ForegroundColor Yellow
    } elseif ($envContent -match "NEXT_PUBLIC_SUPABASE_URL") {
        Write-Host "  [OK] Supabase configurado" -ForegroundColor Green
    } else {
        Write-Host "  [PENDENTE] Adicione variaveis do Supabase" -ForegroundColor Yellow
    }
} else {
    Write-Host "  [PENDENTE] Crie .env.local" -ForegroundColor Yellow
}

Write-Host ""

# 6. RESUMO
Write-Host "[6/6] Resumo..." -ForegroundColor Cyan
Write-Host ""

$pendentes = @()

if (-not $nodeInstalled) {
    $pendentes += "Instalar Node.js: https://nodejs.org"
}

if (-not $gitInstalled) {
    $pendentes += "Instalar Git: https://git-scm.com/download/win"
}

if (-not $envExists -or (Test-Path ".env.local" -and (Get-Content ".env.local" -Raw) -match "your_supabase")) {
    $pendentes += "Configurar .env.local com credenciais do Supabase"
}

if ([string]::IsNullOrWhiteSpace($githubUsername)) {
    $pendentes += "Configurar username GitHub"
}

if ($pendentes.Count -gt 0) {
    Write-Host "PENDENCIAS:" -ForegroundColor Yellow
    foreach ($item in $pendentes) {
        Write-Host "  - $item" -ForegroundColor White
    }
    Write-Host ""
}

Write-Host "PROXIMOS PASSOS:" -ForegroundColor Cyan

if ($gitInstalled -and -not [string]::IsNullOrWhiteSpace($githubUsername)) {
    Write-Host "  1. Crie repositorio: https://github.com/new" -ForegroundColor Yellow
    Write-Host "  2. Execute: git push -u origin main" -ForegroundColor Yellow
    Write-Host ""
}

if ($nodeInstalled -and $depsInstalled) {
    Write-Host "  3. Execute: npm run dev" -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Gray
Write-Host "[SUCESSO] Verificacao concluida!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Gray
Write-Host ""
