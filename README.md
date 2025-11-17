# LasyStrategyMaster

Sistema profissional de sinais de trading com IA, integração completa com Supabase, validação Kirvano, e interface moderna dark neon.

## 🚀 Stack Tecnológico

- **Frontend/Backend**: Next.js 14 + React 18
- **Database & Auth**: Supabase (PostgreSQL + Auth)
- **Validação IA**: Kirvano API
- **Estado Global**: Zustand
- **Estilização**: Tailwind CSS (Dark Neon Theme)
- **Deploy**: Vercel
- **CI/CD**: GitHub Actions

## 📁 Estrutura do Projeto

```
LasyStrategyMaster/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/          # API Routes
│   │   └── dashboard/   # Dashboard pages
│   ├── components/       # React components
│   ├── hooks/           # Custom hooks
│   ├── lib/             # Utilities
│   ├── store/           # Zustand store
│   └── types/           # TypeScript types
├── workers/             # Background workers
├── config/              # Configuration files
├── database/            # SQL schemas and seeds
└── public/              # Static assets
```

## 🛠️ Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/LasyStrategyMaster.git
cd LasyStrategyMaster
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Copie o arquivo `.env.example` para `.env.local` e preencha com suas credenciais:

```bash
cp .env.example .env.local
```

**Variáveis obrigatórias:**
- `NEXT_PUBLIC_SUPABASE_URL`: URL do seu projeto Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Chave anônima do Supabase
- `SUPABASE_SERVICE_ROLE_KEY`: Chave de serviço do Supabase (para workers)

**Variáveis opcionais:**
- `KIRVANO_API_URL`: URL da API Kirvano (padrão: https://api.kirvano.com/v1)
- `KIRVANO_API_KEY`: Chave da API Kirvano
- `NEXT_PUBLIC_WS_URL`: URL do WebSocket para realtime

### 4. Configure o Supabase

1. Crie um projeto no [Supabase](https://supabase.com)
2. Execute o schema SQL:

```bash
# No Supabase SQL Editor, execute:
database/supabase.schema.sql
```

3. Execute o seed (opcional):

```bash
# No Supabase SQL Editor, execute:
database/seed.sql
```

### 5. Execute o projeto

```bash
# Desenvolvimento
npm run dev

# Build de produção
npm run build

# Iniciar produção
npm start
```

O projeto estará disponível em `http://localhost:3000`

## 🔧 Configuração dos Workers

Os workers são processos em background que executam tarefas automatizadas:

- **scanner.ts**: Monitora ativos e gera sinais brutos
- **pairing.ts**: Organiza sinais por ativo, timeframe e estratégia
- **validate.kirvano.ts**: Valida sinais com IA Kirvano
- **backtest.ts**: Executa backtests automáticos
- **autoAdjust.ts**: Ajusta QSC Engine baseado na accuracy
- **reconcile.ts**: Garante consistência entre realtime e DB

Para executar os workers, você pode criar um script separado ou integrá-los com um serviço de filas (ex: Bull, BullMQ).

## 📡 API Routes

### `/api/signals`
- `GET`: Lista sinais (com filtros opcionais)
- `POST`: Cria novo sinal

### `/api/kirvano`
- `POST`: Valida sinal com Kirvano AI

### `/api/charts`
- `GET`: Lista charts
- `POST`: Cria novo chart

### `/api/vip`
- `GET`: Lista tiers VIP e status do usuário

### `/api/auth`
- `GET`: Retorna usuário autenticado

### `/api/strategies`
- `GET`: Lista estratégias ativas

### `/api/user`
- `GET`: Perfil do usuário
- `PATCH`: Atualiza perfil

## 🎨 UI Dark Neon

O tema dark neon foi inspirado em interfaces de exchanges como Binance e Bybit:

- **Cores principais**: Cyan, Green, Purple, Pink
- **Backgrounds**: Dark (#0a0a0a, #111111, #1a1a1a)
- **Efeitos**: Glow, neon borders, gradientes

## 🔒 Segurança

- **Row Level Security (RLS)**: Habilitado em todas as tabelas
- **Rate Limiting**: Implementado em todas as rotas API
- **Validação Zod**: Todos os inputs são validados
- **Middleware Auth**: Proteção de rotas autenticadas
- **Service Role**: Isolado para operações administrativas

## 🚀 Deploy no Vercel

### 1. Conecte o repositório ao Vercel

1. Acesse [Vercel](https://vercel.com)
2. Importe o repositório GitHub
3. Configure as variáveis de ambiente no painel do Vercel

### 2. Configure as variáveis de ambiente

No painel do Vercel, adicione todas as variáveis do `.env.example`

### 3. Deploy automático

O deploy será automático a cada push na branch `main` (configurado no GitHub Actions).

## 📊 Funcionalidades

### ✅ Implementado

- [x] Autenticação com Supabase
- [x] Dashboard completo
- [x] Sistema de sinais
- [x] Integração Kirvano
- [x] Sistema VIP
- [x] XP/Level system
- [x] Wallet
- [x] Estratégias
- [x] Charts (estrutura)
- [x] Realtime WebSocket
- [x] Rate limiting
- [x] Validação Zod
- [x] UI Dark Neon

### 🚧 Em desenvolvimento

- [ ] Gráficos avançados (TradingView integration)
- [ ] Notificações push
- [ ] Backtesting UI
- [ ] API pública
- [ ] Mobile app

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 🆘 Suporte

Para suporte, abra uma issue no GitHub ou entre em contato através do email: support@lasystrategymaster.com

## 🙏 Agradecimentos

- Supabase pela infraestrutura
- Vercel pelo deploy
- Comunidade open source

---

**Desenvolvido com ❤️ para traders profissionais**

