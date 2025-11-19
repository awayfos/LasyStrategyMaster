# Script: Auto-Fix e Push - Resolve Tudo Automaticamente

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Auto-Fix e Push - Resolvendo Tudo" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configurar token
$env:GITHUB_TOKEN = "YOUR_GITHUB_TOKEN_HERE"

# Verificar remote atual
Write-Host "[1/5] Analisando configuracao atual..." -ForegroundColor Cyan
$currentRemote = git remote get-url origin 2>$null

if ($currentRemote) {
    Write-Host "  Remote atual: $currentRemote" -ForegroundColor Gray
    
    # Extrair username do remote
    if ($currentRemote -match "github\.com/([^/]+)/") {
        $detectedUsername = $matches[1]
        Write-Host "  Username detectado: $detectedUsername" -ForegroundColor Gray
        
        if ($detectedUsername -eq "seu-username-aqui") {
            Write-Host "  [PROBLEMA] Username placeholder detectado!" -ForegroundColor Red
            Write-Host ""
            Write-Host "========================================" -ForegroundColor Yellow
            Write-Host "  CONFIGURACAO NECESSARIA" -ForegroundColor Yellow
            Write-Host "========================================" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "O remote esta configurado com username placeholder." -ForegroundColor White
            Write-Host ""
            Write-Host "OPCOES:" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "Opcao 1 - Editar arquivo:" -ForegroundColor Yellow
            Write-Host "  1. Abra: config-github.txt" -ForegroundColor White
            Write-Host "  2. Substitua: GITHUB_USERNAME=seu-username-real" -ForegroundColor White
            Write-Host "  3. Execute: .\auto-fix-push.ps1" -ForegroundColor White
            Write-Host ""
            Write-Host "Opcao 2 - Via comando:" -ForegroundColor Yellow
            Write-Host "  git remote set-url origin https://$env:GITHUB_TOKEN@github.com/SEU-USERNAME/LasyStrategyMaster.git" -ForegroundColor White
            Write-Host "  (Substitua SEU-USERNAME pelo seu username real)" -ForegroundColor Gray
            Write-Host ""
            Write-Host "Opcao 3 - Criar script personalizado:" -ForegroundColor Yellow
            Write-Host "  .\fix-and-push.ps1 -githubUsername seu-username-real" -ForegroundColor White
            Write-Host ""
            exit 1
        } else {
            $githubUsername = $detectedUsername
            Write-Host "  [OK] Username valido: $githubUsername" -ForegroundColor Green
        }
    } else {
        Write-Host "  [ERRO] Nao foi possivel extrair username do remote" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "  [AVISO] Remote nao configurado" -ForegroundColor Yellow
    Write-Host "  [INFO] Tentando ler username do config-github.txt..." -ForegroundColor Cyan
    
    if (Test-Path "config-github.txt") {
        $config = Get-Content "config-github.txt" | Where-Object { $_ -match "^GITHUB_USERNAME=" }
        if ($config) {
            $githubUsername = ($config -split "=")[1].Trim()
            if ($githubUsername -and $githubUsername -ne "seu-username-aqui") {
                Write-Host "  [OK] Username encontrado: $githubUsername" -ForegroundColor Green
            } else {
                Write-Host "  [ERRO] Username nao configurado no arquivo" -ForegroundColor Red
                exit 1
            }
        } else {
            Write-Host "  [ERRO] Arquivo config-github.txt nao tem username" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "  [ERRO] Arquivo config-github.txt nao existe" -ForegroundColor Red
        exit 1
    }
}

$repoName = "LasyStrategyMaster"
$repoUrl = "https://$env:GITHUB_TOKEN@github.com/$githubUsername/$repoName.git"

Write-Host ""
Write-Host "[2/5] Configurando remote..." -ForegroundColor Cyan
git remote set-url origin $repoUrl 2>$null
Write-Host "  [OK] Remote configurado: $githubUsername/$repoName" -ForegroundColor Green
Write-Host ""

Write-Host "[3/5] Verificando branch..." -ForegroundColor Cyan
git branch -M main 2>$null
Write-Host "  [OK] Branch main" -ForegroundColor Green
Write-Host ""

Write-Host "[4/5] Verificando commits..." -ForegroundColor Cyan
$commitCount = (git rev-list --count HEAD 2>$null)
if ($commitCount -gt 0) {
    Write-Host "  [OK] $commitCount commit(s) pronto(s)" -ForegroundColor Green
} else {
    Write-Host "  [INFO] Criando commit inicial..." -ForegroundColor Cyan
    git add . 2>$null
    git commit -m "Initial commit: LasyStrategyMaster" 2>$null
    Write-Host "  [OK] Commit criado" -ForegroundColor Green
}
Write-Host ""

Write-Host "[5/5] Tentando fazer push..." -ForegroundColor Cyan
Write-Host ""

$pushResult = git push -u origin main 2>&1
$pushExitCode = $LASTEXITCODE

if ($pushExitCode -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host "[SUCESSO] Push realizado!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Repositorio:" -ForegroundColor Cyan
    Write-Host "https://github.com/$githubUsername/$repoName" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host "[AVISO] Push falhou - Analisando erro..." -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Gray
    Write-Host ""
    
    $errorMsg = $pushResult -join "`n"
    
    if ($errorMsg -match "Repository not found") {
        Write-Host "PROBLEMA: Repositorio nao existe no GitHub" -ForegroundColor Red
        Write-Host ""
        Write-Host "SOLUCAO:" -ForegroundColor Yellow
        Write-Host "1. Acesse: https://github.com/new" -ForegroundColor Cyan
        Write-Host "2. Nome: $repoName" -ForegroundColor White
        Write-Host "3. NAO marque README, .gitignore ou license" -ForegroundColor White
        Write-Host "4. Clique em 'Create repository'" -ForegroundColor White
        Write-Host "5. Execute novamente: .\auto-fix-push.ps1" -ForegroundColor Cyan
    } elseif ($errorMsg -match "Authentication failed" -or $errorMsg -match "unauthorized") {
        Write-Host "PROBLEMA: Autenticacao falhou" -ForegroundColor Red
        Write-Host "SOLUCAO: Token GitHub pode estar invalido" -ForegroundColor Yellow
    } else {
        Write-Host "ERRO DETALHADO:" -ForegroundColor Red
        Write-Host $errorMsg -ForegroundColor White
    }
    Write-Host ""
    Write-Host "Para tentar novamente:" -ForegroundColor Cyan
    Write-Host "  .\auto-fix-push.ps1" -ForegroundColor White
    Write-Host ""
}




