# 🚀 Instruções Rápidas - Setup GitHub

## Opção 1: Script Automático (Recomendado)

### Passo 1: Informe seu username

**Opção A - Via parâmetro:**
```powershell
.\setup-final.ps1 seu-username-github
```

**Opção B - Via arquivo de config:**
1. Edite o arquivo `config-github.txt`
2. Coloque seu username: `GITHUB_USERNAME=seu-username`
3. Execute: `.\setup-final.ps1`

### Passo 2: Criar repositório no GitHub
1. Acesse: https://github.com/new
2. Nome: `LasyStrategyMaster`
3. **NÃO** marque README, .gitignore ou license
4. Clique em "Create repository"

### Passo 3: Fazer push
```powershell
git push -u origin main
```

---

## Opção 2: Manual (Se Git não estiver instalado)

### 1. Instalar Git
- Download: https://git-scm.com/download/win
- Instale e reinicie o terminal

### 2. Executar script
```powershell
.\setup-final.ps1 seu-username-github
```

### 3. Seguir passos acima

---

## 📋 Comandos Personalizados

Após executar o script, será criado um arquivo `COMANDOS-seu-username.txt` com todos os comandos prontos para copiar/colar.

---

## ✅ Checklist

- [ ] Git instalado
- [ ] Username do GitHub informado
- [ ] Script executado
- [ ] Repositório criado no GitHub
- [ ] Push realizado

---

**Dúvidas?** Veja o arquivo `GIT-SETUP.md` para instruções detalhadas.

