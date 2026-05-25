# AI Studio

Interface conversacional de IA + estúdio de gravação de aulas operacionais.

## Stack

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS + TypeScript
- **Auth + DB**: Supabase (PostgreSQL + Storage + Auth)
- **IA Chat**: OpenAI Responses API (gpt-4o, gpt-4o-mini, o1)
- **Transcrição**: OpenAI Whisper (whisper-1)
- **Geração de roteiro**: GPT-4o com prompt estruturado

## Funcionalidades

### Fase 1 — Chat próprio
- Interface com sidebar, histórico de conversas, projetos
- Streaming de respostas via SSE
- Upload de arquivos
- Seletor de modelo (GPT-4o, GPT-4o mini, o1, o1-mini)
- Autenticação com Supabase

### Fase 2 — Estúdio de Aulas
- Gravação de narração direto no browser (MediaRecorder API)
- Upload de áudio (mp3, wav, webm, m4a)
- Transcrição automática via Whisper
- Geração de roteiro operacional estruturado:
  - Passos numerados com título e descrição
  - Lista de ações tipadas (click, type, navigate, explain, highlight)
  - Capítulos, palavras-chave, resumo
- Visualizador de roteiro com export JSON

## Setup

### 1. Instalar dependências

```bash
cd studio
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
# Preencha com suas chaves
```

### 3. Configurar Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Execute o schema em `supabase/schema.sql` no SQL Editor
3. Copie as credenciais para `.env.local`

### 4. Rodar localmente

```bash
npm run dev
# http://localhost:3000
```

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `OPENAI_API_KEY` | Chave da OpenAI |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anon do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave service role (server-side) |

## Deploy

### Vercel (recomendado)
```bash
vercel --prod
```
Configure as variáveis de ambiente no dashboard da Vercel.

## Arquitetura

```
studio/
├── app/
│   ├── api/
│   │   ├── chat/          # Streaming via OpenAI Responses API
│   │   ├── transcribe/    # Whisper transcription
│   │   └── script/        # GPT-4o script generation
│   ├── auth/              # Login + Signup
│   ├── chat/              # Interface de chat
│   └── studio/            # Estúdio de aulas
├── components/
│   ├── chat/              # MessageBubble, ChatArea, MessageInput, ModelSelector
│   ├── layout/            # Sidebar
│   └── studio/            # AudioRecorder, ScriptViewer, LessonCard
├── hooks/                 # useChat, useConversations
├── lib/                   # openai.ts, supabase.ts, utils.ts
├── supabase/
│   └── schema.sql         # Schema completo com RLS
└── types/                 # TypeScript types
```

## Próximas fases

- **Fase 3**: Dashboard com componentes próprios (prompt builder, biblioteca de prompts)
- **Fase 4**: Agente executor com Playwright
- **Fase 5**: Gravação de tela + edição automática + export MP4
- **Fase 6**: Publicação de aulas, thumbnails, capítulos
