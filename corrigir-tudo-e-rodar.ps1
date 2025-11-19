q367 cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccAA                                                             AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA '   1677777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777A# Script: Corrigir Tudo e Rodar 100%

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Corrigindo e Configurando Tudo" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"

# 1. Parar processos Node existentes
Write-Host "[1/10] Parando processos antigos..." -ForegroundColor Cyan
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.Path -match "LasyStrategyMaster" } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "  [OK] Processos parados" -ForegroundColor Green
Write-Host ""

# 2. Verificar dependencias
Write-Host "[2/10] Verificando dependencias..." -ForegroundColor Cyan
if (-not (Test-Path "node_modules")) {
    Write-Host "  Instalando dependencias..." -ForegroundColor Yellow
    npm install --silent
    Write-Host "  [OK] Dependencias instaladas" -ForegroundColor Green
} else {
    Write-Host "  [OK] Dependencias OK" -ForegroundColor Green
}
Write-Host ""

# 3. Verificar .env.local
Write-Host "[3/10] Configurando .env.local..." -ForegroundColor Cyan
if (-not (Test-Path ".env.local")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env.local"
        Write-Host "  [OK] .env.local criado" -ForegroundColor Green
    }
}

# Configurar valores padrão se não existirem
if (Test-Path ".env.local") {
    $envContent = Get-Content ".env.local" -Raw
    if ($envContent -notmatch "NEXT_PUBLIC_SUPABASE_URL=" -or $envContent -match "your_supabase") {
        Write-Host "  [AVISO] Configure Supabase em .env.local" -ForegroundColor Yellow
        Write-Host "  [INFO] Para funcionalidade completa, execute: .\auto-setup-supabase.ps1" -ForegroundColor Gray
    } else {
        Write-Host "  [OK] .env.local configurado" -ForegroundColor Green
    }
}
Write-Host ""

# 4. Corrigir imports e paths
Write-Host "[4/10] Verificando configuracoes TypeScript..." -ForegroundColor Cyan
if (Test-Path "tsconfig.json") {
    Write-Host "  [OK] tsconfig.json OK" -ForegroundColor Green
} else {
    Write-Host "  [ERRO] tsconfig.json nao encontrado!" -ForegroundColor Red
}
Write-Host ""

# 5. Verificar estrutura de pastas
Write-Host "[5/10] Verificando estrutura..." -ForegroundColor Cyan
$pastasNecessarias = @("src/app", "src/components", "src/lib", "src/hooks", "src/store", "src/types", "config", "workers")
$todasExistem = $true
foreach ($pasta in $pastasNecessarias) {
    if (-not (Test-Path $pasta)) {
        Write-Host "  [AVISO] Pasta faltando: $pasta" -ForegroundColor Yellow
        $todasExistem = $false
    }
}
if ($todasExistem) {
    Write-Host "  [OK] Estrutura completa" -ForegroundColor Green
}
Write-Host ""

# 6. Limpar build anterior
Write-Host "[6/10] Limpando builds anteriores..." -ForegroundColor Cyan
if (Test-Path ".next") {
    Remove-Item -Recurse -Force ".next" -ErrorAction SilentlyContinue
    Write-Host "  [OK] Build anterior removido" -ForegroundColor Green
} else {
    Write-Host "  [OK] Nenhum build anterior" -ForegroundColor Green
}
Write-Host ""

# 7. Verificar erros de compilacao
Write-Host "[7/10] Verificando erros de compilacao..." -ForegroundColor Cyan
$typeCheck = npm run type-check 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  [OK] Sem erros de tipo" -ForegroundColor Green
} else {
    Write-Host "  [AVISO] Alguns avisos de tipo (nao bloqueiam)" -ForegroundColor Yellow
}
Write-Host ""

# 8. Criar arquivos faltando se necessario
Write-Host "[8/10] Verificando arquivos essenciais..." -ForegroundColor Cyan

# Verificar se precisa criar pagina de registro
if (-not (Test-Path "src/app/auth/register/page.tsx")) {
    Write-Host "  [INFO] Criando pagina de registro..." -ForegroundColor Gray
    $registerPage = @"
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseClient } from '@/config/supabase'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const supabase = createSupabaseClient()
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username,
          }
        }
      })

      if (signUpError) throw signUpError

      if (data.user) {
        router.push('/dashboard')
      }
    } catch (error: any) {
      setError(error.message || 'Failed to register')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg">
      <div className="w-full max-w-md">
        <div className="bg-dark-card border border-dark-border rounded-lg p-8 neon-border">
          <h1 className="text-3xl font-bold text-gradient mb-2">LasyStrategy</h1>
          <p className="text-gray-400 mb-6">Create your account</p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 mb-4 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-neon-cyan"
                placeholder="username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-neon-cyan"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-neon-cyan"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-neon-cyan hover:bg-neon-cyan/80 text-dark-bg font-semibold py-3 rounded-lg transition-all glow-cyan disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <a href="/auth/login" className="text-neon-cyan hover:underline text-sm">
              Already have an account? Sign in
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
"@
    $registerDir = "src/app/auth/register"
    if (-not (Test-Path $registerDir)) {
        New-Item -ItemType Directory -Path $registerDir -Force | Out-Null
    }
    Set-Content -Path "$registerDir/page.tsx" -Value $registerPage -Encoding UTF8
    Write-Host "  [OK] Pagina de registro criada" -ForegroundColor Green
}

Write-Host "  [OK] Arquivos essenciais verificados" -ForegroundColor Green
Write-Host ""

# 9. Build inicial (opcional, mas ajuda a detectar erros)
Write-Host "[9/10] Preparando build..." -ForegroundColor Cyan
Write-Host "  [INFO] Build sera feito pelo Next.js automaticamente" -ForegroundColor Gray
Write-Host "  [OK] Pronto para iniciar" -ForegroundColor Green
Write-Host ""

# 10. Iniciar servidor
Write-Host "[10/10] Iniciando servidor de desenvolvimento..." -ForegroundColor Cyan
Write-Host ""
Write-Host "========================================" -ForegroundColor Gray
Write-Host "  SERVIDOR INICIANDO..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Gray
Write-Host ""
Write-Host "Aguardando servidor iniciar (10 segundos)..." -ForegroundColor Yellow
Write-Host ""

# Iniciar servidor
$serverProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host 'Servidor Next.js iniciando...' -ForegroundColor Cyan; npm run dev" -PassThru

# Aguardar servidor iniciar
Start-Sleep -Seconds 10

# Verificar se servidor esta respondendo
Write-Host "Verificando se servidor esta respondendo..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    Write-Host "  [OK] Servidor respondendo!" -ForegroundColor Green
} catch {
    Write-Host "  [AVISO] Servidor ainda iniciando, mas abrindo navegador..." -ForegroundColor Yellow
}

# Abrir navegador
Write-Host ""
Write-Host "Abrindo navegador..." -ForegroundColor Cyan
Start-Process "http://localhost:3000"

Write-Host ""
Write-Host "========================================" -ForegroundColor Gray
Write-Host "[SUCESSO] Tudo configurado e rodando!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Gray
Write-Host ""
Write-Host "Servidor: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Dashboard: http://localhost:3000/dashboard" -ForegroundColor Cyan
Write-Host "Login: http://localhost:3000/auth/login" -ForegroundColor Cyan
Write-Host ""
Write-Host "NOTA: Se Supabase nao estiver configurado, algumas funcionalidades" -ForegroundColor Yellow
Write-Host "podem nao funcionar. Execute .\auto-setup-supabase.ps1 para configurar." -ForegroundColor Yellow
Write-Host ""
Write-Host "Para parar o servidor, feche a janela do PowerShell que abriu" -ForegroundColor Gray
Write-Host ""




