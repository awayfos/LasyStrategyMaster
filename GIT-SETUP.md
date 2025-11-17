# 🔧 Guia de Setup Git e GitHub

## Pré-requisito: Instalar Git

Se o Git não estiver instalado, baixe e instale:
- **Windows**: https://git-scm.com/download/win
- Após instalar, reinicie o terminal

## Opção 1: Script Automático (Recomendado)

1. **Instale o Git** (se ainda não tiver)

2. **Execute o script**:
```powershell
.\setup-git.ps1
```

O script irá:
- ✅ Configurar o token GitHub
- ✅ Inicializar o repositório
- ✅ Criar o commit inicial
- ✅ Preparar para push

3. **Crie o repositório no GitHub**:
   - Acesse: https://github.com/new
   - Nome: `LasyStrategyMaster` (ou outro de sua escolha)
   - **NÃO** inicialize com README, .gitignore ou license

4. **Conecte e faça push**:
```powershell
# Substitua USERNAME pelo seu usuário GitHub
git remote add origin https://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@github.com/USERNAME/LasyStrategyMaster.git
git branch -M main
git push -u origin main
```

## Opção 2: Manual

### 1. Configurar variável de ambiente
```powershell
$env:GITHUB_TOKEN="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"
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
# Crie o repositório no GitHub primeiro, depois:
git remote add origin https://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@github.com/USERNAME/REPO.git
git branch -M main
git push -u origin main
```

## 🔒 Segurança

⚠️ **IMPORTANTE**: 
- O token está no script apenas para facilitar
- Após o primeiro push, considere remover o token do script
- Use GitHub Secrets para CI/CD
- Nunca faça commit do token no código

## ✅ Verificação

Após o push, verifique:
- ✅ Repositório criado no GitHub
- ✅ Todos os arquivos foram enviados
- ✅ README.md está visível
- ✅ .gitignore está funcionando (node_modules não aparece)

## 🚀 Próximos Passos

1. Configure GitHub Actions secrets (se necessário)
2. Configure Vercel para deploy automático
3. Adicione colaboradores (se aplicável)

---

**Problemas?** Verifique:
- Git está instalado: `git --version`
- Token está válido
- Repositório foi criado no GitHub
- URL do remote está correta

