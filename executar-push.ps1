# Script: Executar Push Automaticamente
# Detecta ou solicita username e executa push

param(
    [string]$username = ""
)

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Executando Push para GitHub" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$token = "YOUR_GITHUB_TOKEN_HERE"
$repo = "LasyStrategyMaster"

# Obter username
if ([string]::IsNullOrWhiteSpace($username)) {
    # Tentar ler do config
    if (Test-Path "config-github.txt") {
        $config = Get-Content "config-github.txt" | Where-Object { $_ -match "^GITHUB_USERNAME=" }
        if ($config) {
            $username = ($config -split "=")[1].Trim()
        }
    }
    
    # Se ainda tem placeholder, pedir
    if ([string]::IsNullOrWhiteSpace($username) -or $username -eq "seu-username-aqui" -or $username -eq "SEU-USERNAME-REAL") {
        Write-Host "Por favor, informe seu USERNAME do GitHub:" -ForegroundColor Yellow
        Write-Host "(Exemplo: se sua URL e github.com/john, o username e 'john')" -ForegroundColor Gray
        $username = Read-Host "Username"
        
        if ([string]::IsNullOrWhiteSpace($username)) {
            Write-Host "[ERRO] Username nao pode estar vazio!" -ForegroundColor Red
            exit 1
        }
        
        # Salvar no config
        Set-Content -Path "config-github.txt" -Value "GITHUB_USERNAME=$username" -Encoding UTF8
        Write-Host "[OK] Username salvo" -ForegroundColor Green
    }
}

Write-Host "Username: $username" -ForegroundColor Green
Write-Host "Repositorio: $username/$repo" -ForegroundColor Green
Write-Host ""

# Configurar remote
Write-Host "[1/3] Configurando remote..." -ForegroundColor Cyan
$remoteUrl = "https://$token@github.com/$username/$repo.git"
git remote set-url origin $remoteUrl
Write-Host "[OK] Remote configurado" -ForegroundColor Green
Write-Host ""

# Garantir branch main
Write-Host "[2/3] Configurando branch..." -ForegroundColor Cyan
git branch -M main 2>$null
Write-Host "[OK] Branch main" -ForegroundColor Green
Write-Host ""

# Fazer push
Write-Host "[3/3] Fazendo push..." -ForegroundColor Cyan
Write-Host ""

$pushOutput = git push -u origin main 2>&1
$pushSuccess = $LASTEXITCODE -eq 0

if ($pushSuccess) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host "[SUCESSO] Push realizado!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Repositorio disponivel em:" -ForegroundColor Cyan
    Write-Host "https://github.com/$username/$repo" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host "[ERRO] Push falhou" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host ""
    
    $errorMsg = $pushOutput -join "`n"
    
    if ($errorMsg -match "Repository not found") {
        Write-Host "PROBLEMA: Repositorio nao existe no GitHub" -ForegroundColor Red
        Write-Host ""
        Write-Host "SOLUCAO:" -ForegroundColor Yellow
        Write-Host "1. Acesse: https://github.com/new" -ForegroundColor Cyan
        Write-Host "2. Nome do repositorio: $repo" -ForegroundColor White
        Write-Host "3. NAO marque:" -ForegroundColor White
        Write-Host "   - Add a README file" -ForegroundColor Gray
        Write-Host "   - Add .gitignore" -ForegroundColor Gray
        Write-Host "   - Choose a license" -ForegroundColor Gray
        Write-Host "4. Clique em 'Create repository'" -ForegroundColor White
        Write-Host "5. Execute novamente: .\executar-push.ps1" -ForegroundColor Cyan
    } elseif ($errorMsg -match "Authentication failed" -or $errorMsg -match "unauthorized") {
        Write-Host "PROBLEMA: Autenticacao falhou" -ForegroundColor Red
        Write-Host "Token GitHub pode estar invalido ou expirado" -ForegroundColor Yellow
    } else {
        Write-Host "ERRO:" -ForegroundColor Red
        Write-Host $errorMsg -ForegroundColor White
    }
    Write-Host ""
}




