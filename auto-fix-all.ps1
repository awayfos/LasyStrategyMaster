# Script: Resolver TODOS os problemas automaticamente
# Baixa e instala tudo que falta

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Resolvendo Problemas Automaticamente" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$problemasResolvidos = 0
$problemasPendentes = @()

# ============================================
# 1. VERIFICAR E INSTALAR NODE.JS
# ============================================
Write-Host "[1/4] Verificando Node.js..." -ForegroundColor Cyan

$nodeInstalled = $false
try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion) {
        Write-Host "  [OK] Node.js ja instalado: $nodeVersion" -ForegroundColor Green
        $nodeInstalled = $true
    }
} catch {
    $nodeInstalled = $false
}

if (-not $nodeInstalled) {
    Write-Host "  [AVISO] Node.js nao encontrado" -ForegroundColor Yellow
    Write-Host "  Tentando instalar via winget..." -ForegroundColor Cyan
    
    try {
        # Tentar instalar via winget
        winget install OpenJS.NodeJS --silent --accept-package-agreements --accept-source-agreements 2>$null
        
        # Aguardar um pouco
        Start-Sleep -Seconds 5
        
        # Verificar novamente
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
        
        try {
            $nodeVersion = node --version 2>$null
            if ($nodeVersion) {
                Write-Host "  [SUCESSO] Node.js instalado: $nodeVersion" -ForegroundColor Green
                $nodeInstalled = $true
                $problemasResolvidos++
            }
        } catch {
            Write-Host "  [AVISO] Instalacao via winget falhou ou precisa reiniciar terminal" -ForegroundColor Yellow
            Write-Host "  [INFO] Baixe manualmente: https://nodejs.org" -ForegroundColor Cyan
            $problemasPendentes += "Node.js - Baixe de: https://nodejs.org"
        }
    } catch {
        Write-Host "  [AVISO] winget nao disponivel" -ForegroundColor Yellow
        Write-Host "  [INFO] Baixe manualmente: https://nodejs.org" -ForegroundColor Cyan
        $problemasPendentes += "Node.js - Baixe de: https://nodejs.org"
    }
}

Write-Host ""

# ============================================
# 2. VERIFICAR E INSTALAR GIT
# ============================================
Write-Host "[2/4] Verificando Git..." -ForegroundColor Cyan

$gitInstalled = $false
try {
    $gitVersion = git --version 2>$null
    if ($gitVersion) {
        Write-Host "  [OK] Git ja instalado: $gitVersion" -ForegroundColor Green
        $gitInstalled = $true
    }
} catch {
    $gitInstalled = $false
}

if (-not $gitInstalled) {
    Write-Host "  [AVISO] Git nao encontrado" -ForegroundColor Yellow
    Write-Host "  Tentando instalar via winget..." -ForegroundColor Cyan
    
    try {
        # Tentar instalar via winget
        winget install Git.Git --silent --accept-package-agreements --accept-source-agreements 2>$null
        
        # Aguardar um pouco
        Start-Sleep -Seconds 5
        
        # Verificar novamente
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
        
        try {
            $gitVersion = git --version 2>$null
            if ($gitVersion) {
                Write-Host "  [SUCESSO] Git instalado: $gitVersion" -ForegroundColor Green
                $gitInstalled = $true
                $problemasResolvidos++
            }
        } catch {
            Write-Host "  [AVISO] Instalacao via winget falhou ou precisa reiniciar terminal" -ForegroundColor Yellow
            Write-Host "  [INFO] Baixe manualmente: https://git-scm.com/download/win" -ForegroundColor Cyan
            $problemasPendentes += "Git - Baixe de: https://git-scm.com/download/win"
        }
    } catch {
        Write-Host "  [AVISO] winget nao disponivel" -ForegroundColor Yellow
        Write-Host "  [INFO] Baixe manualmente: https://git-scm.com/download/win" -ForegroundColor Cyan
        $problemasPendentes += "Git - Baixe de: https://git-scm.com/download/win"
    }
}

Write-Host ""

# ============================================
# 3. INSTALAR DEPENDENCIAS
# ============================================
Write-Host "[3/4] Instalando dependencias..." -ForegroundColor Cyan

if ($nodeInstalled) {
    if (-not (Test-Path "node_modules")) {
        Write-Host "  Executando npm install..." -ForegroundColor Cyan
        npm install
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  [SUCESSO] Dependencias instaladas" -ForegroundColor Green
            $problemasResolvidos++
        } else {
            Write-Host "  [ERRO] Falha ao instalar dependencias" -ForegroundColor Red
            $problemasPendentes += "Dependencias - Execute: npm install"
        }
    } else {
        Write-Host "  [OK] Dependencias ja instaladas" -ForegroundColor Green
    }
} else {
    Write-Host "  [PENDENTE] Node.js necessario para instalar dependencias" -ForegroundColor Yellow
    $problemasPendentes += "Dependencias - Instale Node.js primeiro"
}

Write-Host ""

# ============================================
# 4. VERIFICAR E CRIAR .ENV.LOCAL
# ============================================
Write-Host "[4/4] Verificando .env.local..." -ForegroundColor Cyan

if (-not (Test-Path ".env.local")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env.local"
        Write-Host "  [SUCESSO] .env.local criado" -ForegroundColor Green
        $problemasResolvidos++
    } else {
        Write-Host "  [AVISO] .env.example nao encontrado" -ForegroundColor Yellow
        $problemasPendentes += ".env.local - Crie manualmente"
    }
} else {
    Write-Host "  [OK] .env.local ja existe" -ForegroundColor Green
}

Write-Host ""

# ============================================
# RESUMO
# ============================================
Write-Host "========================================" -ForegroundColor Gray
Write-Host "RESUMO:" -ForegroundColor Cyan
Write-Host "  Problemas resolvidos: $problemasResolvidos" -ForegroundColor Green

if ($problemasPendentes.Count -gt 0) {
    Write-Host "  Problemas pendentes: $($problemasPendentes.Count)" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "PENDENCIAS:" -ForegroundColor Yellow
    foreach ($item in $problemasPendentes) {
        Write-Host "  - $item" -ForegroundColor White
    }
    Write-Host ""
    Write-Host "IMPORTANTE:" -ForegroundColor Cyan
    Write-Host "  Se Node.js ou Git foram instalados, REINICIE o terminal" -ForegroundColor Yellow
    Write-Host "  Depois execute: .\auto-master.ps1" -ForegroundColor Yellow
} else {
    Write-Host "  Todos os problemas resolvidos!" -ForegroundColor Green
    Write-Host ""
    Write-Host "PROXIMO PASSO:" -ForegroundColor Cyan
    Write-Host "  Execute: .\auto-master.ps1 -githubUsername seu-username" -ForegroundColor Yellow
}

Write-Host "========================================" -ForegroundColor Gray
Write-Host ""

