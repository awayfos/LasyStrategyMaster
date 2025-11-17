# 🤖 Sistema de Automação Completo

Este projeto inclui scripts PowerShell que automatizam **TUDO** que você precisa fazer!

## 🚀 Script Master (Recomendado)

Execute este script e ele faz **TUDO automaticamente**:

```powershell
.\auto-master.ps1
```

Ou com seu username do GitHub:

```powershell
.\auto-master.ps1 -githubUsername seu-username
```

### O que o script master faz:

✅ Verifica Node.js, npm e Git  
✅ Instala dependências automaticamente  
✅ Cria .env.local se não existir  
✅ Configura Git e cria commit  
✅ Configura remote do GitHub  
✅ Verifica configuração do Supabase  
✅ Mostra resumo e próximos passos  

---

## 📋 Scripts Individuais

### 1. Instalar Dependências
```powershell
.\auto-install-deps.ps1
```
Instala todas as dependências do `package.json`.

### 2. Configurar .env.local
```powershell
.\auto-setup-env.ps1
```
Cria `.env.local` a partir de `.env.example` e abre no editor.

### 3. Setup Supabase (Guia Interativo)
```powershell
.\auto-setup-supabase.ps1
```
Guia passo a passo para configurar Supabase:
- Cria projeto
- Obtém credenciais
- Configura .env.local
- Executa schema SQL

### 4. Iniciar Desenvolvimento
```powershell
.\auto-dev.ps1
```
Verifica tudo e inicia o servidor de desenvolvimento.

### 5. Build de Produção
```powershell
.\auto-build.ps1
```
Executa type-check e build completo.

---

## 🎯 Fluxo Recomendado

### Primeira Vez:

1. **Execute o master:**
   ```powershell
   .\auto-master.ps1 -githubUsername seu-username
   ```

2. **Configure Supabase:**
   ```powershell
   .\auto-setup-supabase.ps1
   ```

3. **Inicie desenvolvimento:**
   ```powershell
   .\auto-dev.ps1
   ```

### Desenvolvimento Diário:

```powershell
.\auto-dev.ps1
```

---

## 🔧 Configuração Rápida

### GitHub Username

**Opção 1 - Via parâmetro:**
```powershell
.\auto-master.ps1 -githubUsername seu-username
```

**Opção 2 - Via arquivo:**
1. Edite `config-github.txt`
2. Coloque: `GITHUB_USERNAME=seu-username`
3. Execute: `.\auto-master.ps1`

---

## ✅ Checklist Automático

O script master verifica automaticamente:

- [ ] Node.js instalado
- [ ] npm instalado
- [ ] Git instalado
- [ ] Dependências instaladas
- [ ] .env.local configurado
- [ ] Supabase configurado
- [ ] Git configurado
- [ ] Repositório inicializado

---

## 🆘 Resolução de Problemas

### "Node.js não encontrado"
```powershell
# Instale de: https://nodejs.org
# Depois execute: .\auto-install-deps.ps1
```

### "Git não encontrado"
```powershell
# Instale de: https://git-scm.com/download/win
# Depois execute: .\auto-master.ps1
```

### ".env.local não configurado"
```powershell
.\auto-setup-env.ps1
.\auto-setup-supabase.ps1
```

### "Dependências não instaladas"
```powershell
.\auto-install-deps.ps1
```

---

## 📝 Notas

- Todos os scripts são **seguros** e podem ser executados múltiplas vezes
- Os scripts **não sobrescrevem** arquivos existentes sem permissão
- O token GitHub é configurado automaticamente na sessão
- Os scripts mostram **mensagens claras** sobre o que está sendo feito

---

## 🎉 Pronto!

Agora você tem um sistema completo de automação. Basta executar:

```powershell
.\auto-master.ps1 -githubUsername seu-username
```

E tudo será feito automaticamente! 🚀

