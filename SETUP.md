# 🚀 Guia Rápido de Setup - LasyStrategyMaster

## Pré-requisitos

- Node.js 18+ instalado
- Conta no Supabase (gratuita)
- Conta no Vercel (gratuita)
- Git instalado

## Passo a Passo

### 1. Clone e Instale

```bash
git clone <seu-repositorio>
cd LasyStrategyMaster
npm install
```

### 2. Configure o Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um projeto
2. Vá em **SQL Editor**
3. Execute o arquivo `database/supabase.schema.sql` (copie e cole)
4. Execute o arquivo `database/seed.sql` (opcional, para dados iniciais)
5. Vá em **Settings > API** e copie:
   - Project URL
   - anon/public key
   - service_role key (secret)

### 3. Configure Variáveis de Ambiente

Crie o arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role

# Opcional - Kirvano
KIRVANO_API_URL=https://api.kirvano.com/v1
KIRVANO_API_KEY=sua-chave-kirvano

# Opcional - WebSocket
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### 4. Execute Localmente

```bash
npm run dev
```

Acesse: `http://localhost:3000`

### 5. Deploy no Vercel

1. Conecte seu repositório GitHub ao Vercel
2. Configure as variáveis de ambiente no painel do Vercel
3. Deploy automático será feito

## 🔧 Configuração Adicional

### Workers (Opcional)

Os workers podem ser executados em um servidor separado ou como funções serverless:

```typescript
import { workerManager } from './workers'

// Iniciar todos os workers
await workerManager.startAll()
```

### Autenticação

O sistema usa Supabase Auth. Para criar usuários:

1. Use o painel do Supabase (Authentication > Users)
2. Ou implemente uma página de registro

## ✅ Checklist

- [ ] Supabase configurado
- [ ] Schema SQL executado
- [ ] Variáveis de ambiente configuradas
- [ ] Projeto rodando localmente
- [ ] Deploy no Vercel (opcional)

## 🆘 Problemas Comuns

### Erro de autenticação
- Verifique se as chaves do Supabase estão corretas
- Verifique se o schema foi executado

### Erro de build
- Execute `npm run type-check` para ver erros de TypeScript
- Verifique se todas as dependências estão instaladas

### Workers não funcionam
- Workers precisam ser executados separadamente
- Verifique as variáveis de ambiente

## 📚 Próximos Passos

1. Configure autenticação de usuários
2. Configure integração com exchanges (Binance, Bybit)
3. Configure Kirvano API (se disponível)
4. Personalize o tema e cores
5. Adicione mais estratégias

---

**Precisa de ajuda?** Abra uma issue no GitHub!

