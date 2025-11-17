# Script: Guia de Setup Supabase Automatico

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   Setup Supabase - Guia Automatico                      ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

Write-Host "Este script vai te guiar no setup do Supabase" -ForegroundColor Cyan
Write-Host ""

# Verificar se .env.local existe
if (-not (Test-Path ".env.local")) {
    Write-Host "[INFO] Criando .env.local..." -ForegroundColor Yellow
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env.local"
        Write-Host "[OK] .env.local criado" -ForegroundColor Green
    } else {
        Write-Host "[ERRO] .env.example nao encontrado!" -ForegroundColor Red
        exit 1
    }
}

Write-Host "PASSO 1: Criar projeto no Supabase" -ForegroundColor Cyan
Write-Host "  1. Acesse: https://supabase.com" -ForegroundColor White
Write-Host "  2. Crie uma conta (se nao tiver)" -ForegroundColor White
Write-Host "  3. Clique em 'New Project'" -ForegroundColor White
Write-Host "  4. Preencha os dados e crie o projeto" -ForegroundColor White
Write-Host ""

$continuar = Read-Host "Projeto criado? (S/N)"
if ($continuar -ne "S" -and $continuar -ne "s") {
    Write-Host "Crie o projeto primeiro e execute este script novamente" -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "PASSO 2: Obter credenciais" -ForegroundColor Cyan
Write-Host "  1. No projeto Supabase, va em Settings > API" -ForegroundColor White
Write-Host "  2. Copie as seguintes informacoes:" -ForegroundColor White
Write-Host "     - Project URL" -ForegroundColor Yellow
Write-Host "     - anon/public key" -ForegroundColor Yellow
Write-Host "     - service_role key (secret)" -ForegroundColor Yellow
Write-Host ""

$supabaseUrl = Read-Host "Cole o Project URL"
$supabaseAnonKey = Read-Host "Cole o anon/public key"
$supabaseServiceKey = Read-Host "Cole o service_role key"

Write-Host ""
Write-Host "PASSO 3: Configurar .env.local" -ForegroundColor Cyan

# Atualizar .env.local
$envContent = Get-Content ".env.local" -Raw
$envContent = $envContent -replace "NEXT_PUBLIC_SUPABASE_URL=.*", "NEXT_PUBLIC_SUPABASE_URL=$supabaseUrl"
$envContent = $envContent -replace "NEXT_PUBLIC_SUPABASE_ANON_KEY=.*", "NEXT_PUBLIC_SUPABASE_ANON_KEY=$supabaseAnonKey"
$envContent = $envContent -replace "SUPABASE_SERVICE_ROLE_KEY=.*", "SUPABASE_SERVICE_ROLE_KEY=$supabaseServiceKey"

Set-Content -Path ".env.local" -Value $envContent -Encoding UTF8
Write-Host "[OK] .env.local atualizado" -ForegroundColor Green

Write-Host ""
Write-Host "PASSO 4: Executar schema SQL" -ForegroundColor Cyan
Write-Host "  1. No Supabase, va em SQL Editor" -ForegroundColor White
Write-Host "  2. Abra o arquivo: database/supabase.schema.sql" -ForegroundColor White
Write-Host "  3. Copie todo o conteudo" -ForegroundColor White
Write-Host "  4. Cole no SQL Editor do Supabase" -ForegroundColor White
Write-Host "  5. Clique em 'Run'" -ForegroundColor White
Write-Host ""

$schemaExecutado = Read-Host "Schema SQL executado? (S/N)"
if ($schemaExecutado -eq "S" -or $schemaExecutado -eq "s") {
    Write-Host "[OK] Schema configurado" -ForegroundColor Green
} else {
    Write-Host "[AVISO] Execute o schema antes de usar o projeto" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "══════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "[SUCESSO] Setup Supabase concluido!" -ForegroundColor Green
Write-Host "══════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

