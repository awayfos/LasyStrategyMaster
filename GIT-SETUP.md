# ðŸ”§ Guia de Setup Git e GitHub

## PrÃ©-requisito: Instalar Git

Se o Git nÃ£o estiver instalado, baixe e instale:
- **Windows**: https://git-scm.com/download/win
- ApÃ³s instalar, reinicie o terminal

## OpÃ§Ã£o 1: Script AutomÃ¡tico (Recomendado)

1. **Instale o Git** (se ainda nÃ£o tiver)

2. **Execute o script**:
```powershell
.\setup-git.ps1
```

O script irÃ¡:
- âœ… Configurar o token GitHub
- âœ… Inicializar o repositÃ³rio
- âœ… Criar o commit inicial
- âœ… Preparar para push

3. **Crie o repositÃ³rio no GitHub**:
   - Acesse: https://github.com/new
   - Nome: `LasyStrategyMaster` (ou outro de sua escolha)
   - **NÃƒO** inicialize com README, .gitignore ou license

4. **Conecte e faÃ§a push**:
```powershell
# Substitua USERNAME pelo seu usuÃ¡rio GitHub
git remote add origin https://YOUR_GITHUB_TOKEN_HERE@github.com/USERNAME/LasyStrategyMaster.git
git branch -M main
git push -u origin main
```

## OpÃ§Ã£o 2: Manual

### 1. Configurar variÃ¡vel de ambiente
```powershell
$env:GITHUB_TOKEN="YOUR_GITHUB_TOKEN_HERE"
```

### 2. Inicializar Git
```powershell
git init
git config user.name "Seu Nome"
git config user.email "seu@email.com"
```

### 3. Adicionar arquivos
```powershell
git add .
git commit -m "Initial commit: LasyStrategyMaster"
```

### 4. Conectar ao GitHub
```powershell
# Crie o repositÃ³rio no GitHub primeiro, depois:
git remote add origin https://YOUR_GITHUB_TOKEN_HERE@github.com/USERNAME/REPO.git
git branch -M main
git push -u origin main
```

## ðŸ”’ SeguranÃ§a

âš ï¸ **IMPORTANTE**: 
- O token estÃ¡ no script apenas para facilitar
- ApÃ³s o primeiro push, considere remover o token do script
- Use GitHub Secrets para CI/CD
- Nunca faÃ§a commit do token no cÃ³digo

## âœ… VerificaÃ§Ã£o

ApÃ³s o push, verifique:
- âœ… RepositÃ³rio criado no GitHub
- âœ… Todos os arquivos foram enviados
- âœ… README.md estÃ¡ visÃ­vel
- âœ… .gitignore estÃ¡ funcionando (node_modules nÃ£o aparece)

## ðŸš€ PrÃ³ximos Passos

1. Configure GitHub Actions secrets (se necessÃ¡rio)
2. Configure Vercel para deploy automÃ¡tico
3. Adicione colaboradores (se aplicÃ¡vel)

---

**Problemas?** Verifique:
- Git estÃ¡ instalado: `git --version`
- Token estÃ¡ vÃ¡lido
- RepositÃ³rio foi criado no GitHub
- URL do remote estÃ¡ correta

