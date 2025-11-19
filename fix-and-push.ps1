# Script: Resolver Problema e Fazer Push Automaticamente

param(
    [string]$githubUsername = ""
)

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Resolver e Fazer Push Automatico" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configurar token
$env:GITHUB_TOKEN = "YOUR_GITHUB_TOKEN_HERE"

# Obter username
if ([string]::IsNullOrWhiteSpace($githubUsername)) {
    # Tentar ler do arquivo
    if (Test-Path "config-github.txt") {
        $config = Get-Content "config-github.txt" | Where-Object { $_ -match "^GITHUB_USERNAME=" }
        if ($config) {
            $githubUsername = ($config -split "=")[1].Trim()
        }
    }
}

# Verificar se ainda tem placeholder
if ($githubUsername -eq "seu-username-aqui" -or [string]::IsNullOrWhiteSpace($githubUsername)) {
    Write-Host "[ERRO] Username nao configurado!" -ForegroundColor Red
    Write-Host ""
    Write-Host "SOLUCAO:" -ForegroundColor Yellow
    Write-Host "1. Edite o arquivo config-github.txt" -ForegroundColor White
    Write-Host "   Coloque: GITHUB_USERNAME=seu-username-real" -ForegroundColor White
    Write-Host ""
    Write-Host "2. OU execute:" -ForegroundColor White
    Write-Host "   .\fix-and-push.ps1 -githubUsername seu-username-real" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "3. Depois crie o repositorio em: https://github.com/new" -ForegroundColor White
    Write-Host ""
    exit 1
}

$repoName = "LasyStrategyMaster"
$repoUrl = "https://$env:GITHUB_TOKEN@github.com/$githubUsername/$repoName.git"

Write-Host "Username: $githubUsername" -ForegroundColor Green
Write-Host "Repositorio: $githubUsername/$repoName" -ForegroundColor Green
Write-Host ""

# Verificar remote atual
Write-Host "[1/4] Verificando remote..." -ForegroundColor Cyan
$currentRemote = git remote get-url origin 2>$null

if ($currentRemote -and $currentRemote -notmatch $githubUsername) {
    Write-Host "  [AVISO] Remote com username incorreto detectado" -ForegroundColor Yellow
    Write-Host "  [INFO] Atualizando remote..." -ForegroundColor Cyan
    git remote set-url origin $repoUrl
    Write-Host "  [OK] Remote atualizado" -ForegroundColor Green
} elseif ($currentRemote -match $githubUsername) {
    Write-Host "  [OK] Remote ja configurado corretamente" -ForegroundColor Green
} else {
    Write-Host "  [INFO] Adicionando remote..." -ForegroundColor Cyan
    git remote add origin $repoUrl
    Write-Host "  [OK] Remote adicionado" -ForegroundColor Green
}

Write-Host ""

# Garantir branch main
Write-Host "[2/4] Configurando branch..." -ForegroundColor Cyan
git branch -M main 2>$null
Write-Host "  [OK] Branch main configurada" -ForegroundColor Green
Write-Host ""

# Verificar se tem commits
Write-Host "[3/4] Verificando commits..." -ForegroundColor Cyan
$commitCount = (git rev-list --count HEAD 2>$null)
if ($commitCount -gt 0) {
    Write-Host "  [OK] $commitCount commit(s) encontrado(s)" -ForegroundColor Green
} else {
    Write-Host "  [AVISO] Nenhum commit encontrado" -ForegroundColor Yellow
    Write-Host "  [INFO] Criando commit inicial..." -ForegroundColor Cyan
    git add . 2>$null
    git commit -m "Initial commit: LasyStrategyMaster" 2>$null
    Write-Host "  [OK] Commit criado" -ForegroundColor Green
}
Write-Host ""

# Tentar fazer push
Write-Host "[4/4] Tentando fazer push..." -ForegroundColor Cyan
Write-Host ""

$pushOutput = git push -u origin main 2>&1
$pushSuccess = $LASTEXITCODE -eq 0

if ($pushSuccess) {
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
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host "[AVISO] Push falhou" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host ""
    
    if ($pushOutput -match "Repository not found") {
        Write-Host "PROBLEMA: Repositorio nao encontrado no GitHub" -ForegroundColor Red
        Write-Host ""
        Write-Host "SOLUCAO:" -ForegroundColor Yellow
        Write-Host "1. Crie o repositorio no GitHub:" -ForegroundColor White
        Write-Host "   https://github.com/new" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "2. Nome do repositorio: $repoName" -ForegroundColor White
        Write-Host ""
        Write-Host "3. NAO marque:" -ForegroundColor White
        Write-Host "   - Add a README file" -ForegroundColor Gray
        Write-Host "   - Add .gitignore" -ForegroundColor Gray
        Write-Host "   - Choose a license" -ForegroundColor Gray
        Write-Host ""
        Write-Host "4. Clique em 'Create repository'" -ForegroundColor White
        Write-Host ""
        Write-Host "5. Depois execute novamente:" -ForegroundColor Yellow
        Write-Host "   .\fix-and-push.ps1 -githubUsername $githubUsername" -ForegroundColor Cyan
    } elseif ($pushOutput -match "Authentication failed" -or $pushOutput -match "unauthorized") {
        Write-Host "PROBLEMA: Autenticacao falhou" -ForegroundColor Red
        Write-Host ""
        Write-Host "SOLUCAO: Verifique se o token GitHub esta valido" -ForegroundColor Yellow
    } else {
        Write-Host "ERRO:" -ForegroundColor Red
        Write-Host $pushOutput -ForegroundColor White
        Write-Host ""
        Write-Host "Tente novamente ou verifique as configuracoes" -ForegroundColor Yellow
    }
    Write-Host ""
}




