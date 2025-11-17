# Script: Baixar instaladores automaticamente

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Baixando Instaladores" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$downloadsDir = "$env:USERPROFILE\Downloads\LasyStrategyMaster-Installers"

# Criar diretorio de downloads
if (-not (Test-Path $downloadsDir)) {
    New-Item -ItemType Directory -Path $downloadsDir -Force | Out-Null
    Write-Host "[OK] Diretorio criado: $downloadsDir" -ForegroundColor Green
}

Write-Host ""

# Verificar Node.js
$nodeInstalled = $false
try {
    $null = node --version 2>$null
    $nodeInstalled = $true
} catch {
    $nodeInstalled = $false
}

if (-not $nodeInstalled) {
    Write-Host "[1/2] Baixando Node.js..." -ForegroundColor Cyan
    
    # URL do Node.js LTS para Windows x64
    $nodeUrl = "https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi"
    $nodeFile = "$downloadsDir\nodejs-installer.msi"
    
    try {
        Write-Host "  Baixando de: $nodeUrl" -ForegroundColor Gray
        Invoke-WebRequest -Uri $nodeUrl -OutFile $nodeFile -UseBasicParsing
        
        if (Test-Path $nodeFile) {
            Write-Host "  [SUCESSO] Node.js baixado: $nodeFile" -ForegroundColor Green
            Write-Host "  [INFO] Execute o instalador: $nodeFile" -ForegroundColor Yellow
            Write-Host "  [INFO] Ou execute: Start-Process '$nodeFile'" -ForegroundColor Cyan
        }
    } catch {
        Write-Host "  [ERRO] Falha ao baixar Node.js" -ForegroundColor Red
        Write-Host "  [INFO] Baixe manualmente: https://nodejs.org" -ForegroundColor Yellow
    }
} else {
    Write-Host "[1/2] Node.js: Ja instalado" -ForegroundColor Green
}

Write-Host ""

# Verificar Git
$gitInstalled = $false
try {
    $null = git --version 2>$null
    $gitInstalled = $true
} catch {
    $gitInstalled = $false
}

if (-not $gitInstalled) {
    Write-Host "[2/2] Baixando Git..." -ForegroundColor Cyan
    
    # URL do Git para Windows (64-bit)
    $gitUrl = "https://github.com/git-for-windows/git/releases/download/v2.43.0.windows.1/Git-2.43.0-64-bit.exe"
    $gitFile = "$downloadsDir\git-installer.exe"
    
    try {
        Write-Host "  Baixando de: $gitUrl" -ForegroundColor Gray
        Invoke-WebRequest -Uri $gitUrl -OutFile $gitFile -UseBasicParsing
        
        if (Test-Path $gitFile) {
            Write-Host "  [SUCESSO] Git baixado: $gitFile" -ForegroundColor Green
            Write-Host "  [INFO] Execute o instalador: $gitFile" -ForegroundColor Yellow
            Write-Host "  [INFO] Ou execute: Start-Process '$gitFile'" -ForegroundColor Cyan
        }
    } catch {
        Write-Host "  [ERRO] Falha ao baixar Git" -ForegroundColor Red
        Write-Host "  [INFO] Baixe manualmente: https://git-scm.com/download/win" -ForegroundColor Yellow
    }
} else {
    Write-Host "[2/2] Git: Ja instalado" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Gray
Write-Host "Downloads salvos em: $downloadsDir" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Gray
Write-Host ""

# Perguntar se quer instalar agora
if (-not $nodeInstalled -or -not $gitInstalled) {
    $instalar = Read-Host "Deseja instalar os programas agora? (S/N)"
    
    if ($instalar -eq "S" -or $instalar -eq "s") {
        if (-not $nodeInstalled -and (Test-Path "$downloadsDir\nodejs-installer.msi")) {
            Write-Host "Instalando Node.js..." -ForegroundColor Cyan
            Start-Process -FilePath "msiexec.exe" -ArgumentList "/i `"$downloadsDir\nodejs-installer.msi`" /quiet /norestart" -Wait
            Write-Host "[OK] Node.js instalado (pode precisar reiniciar terminal)" -ForegroundColor Green
        }
        
        if (-not $gitInstalled -and (Test-Path "$downloadsDir\git-installer.exe")) {
            Write-Host "Instalando Git..." -ForegroundColor Cyan
            Start-Process -FilePath "$downloadsDir\git-installer.exe" -ArgumentList "/VERYSILENT /NORESTART" -Wait
            Write-Host "[OK] Git instalado (pode precisar reiniciar terminal)" -ForegroundColor Green
        }
        
        Write-Host ""
        Write-Host "IMPORTANTE: Reinicie o terminal e execute:" -ForegroundColor Yellow
        Write-Host "  .\auto-fix-all.ps1" -ForegroundColor Cyan
    }
}

