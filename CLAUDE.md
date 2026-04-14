# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup        # First-time setup: install deps + Prisma generate + migrate
npm run dev          # Start dev server with Turbopack
npm run build        # Production build
npm run lint         # ESLint
npm run test         # Run Vitest tests
npm run db:reset     # Reset SQLite database
```

Run a single test file:
```bash
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx
```

## Environment

Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY`. If the key is absent, the app falls back to a `MockLanguageModel` that returns static sample components (useful for UI-only work).

## Architecture

UIGen is a Next.js 15 App Router app that lets users generate React components through a chat interface with live preview.

### Request flow

1. User types a prompt in `ChatInterface` → state managed by `chat-context.tsx`
2. Context POSTs to `/api/chat/route.ts` with the message history and current virtual file system
3. The route calls Claude (via Vercel AI SDK + `@ai-sdk/anthropic`) with two tools: `str_replace_editor` (targeted edits) and `file_manager` (create/delete files)
4. Claude's tool calls are streamed back and applied to the **VirtualFileSystem** (in-memory, not disk)
5. File system changes trigger `PreviewFrame` to re-render the component inside an iframe sandbox

### Virtual file system (`src/lib/file-system.ts`)

All generated code lives in a `VirtualFileSystem` instance — a Map-based in-memory tree. It is serialized to JSON and stored in the database `Project.data` column for authenticated users. The context wrapper is `src/lib/contexts/file-system-context.tsx`.

### Preview (`src/components/preview/PreviewFrame.tsx`)

The iframe uses Babel standalone (`@babel/standalone`) to transform JSX → JS at runtime and an import map pointing to `esm.sh` for React/ReactDOM. No bundler step is involved in the preview.

### Authentication

JWT tokens in httpOnly cookies, managed in `src/lib/auth.ts`. Server actions in `src/actions/index.ts` handle sign-up/sign-in/sign-out. Anonymous users can generate components but cannot save projects.

### LLM provider (`src/lib/provider.ts`)

Exports `getProvider()` which returns either the Anthropic provider (when `ANTHROPIC_API_KEY` is set) or a `MockLanguageModel`. The system prompt lives in `src/lib/prompts/generation.tsx`.

### Database

Prisma + SQLite. Two models: `User` and `Project`. Projects store the full conversation history (`messages` JSON) and file tree (`data` JSON). Schema: `prisma/schema.prisma`.

### Key paths

| Path | Purpose |
|------|---------|
| `src/app/api/chat/route.ts` | Streaming chat endpoint (120 s timeout) |
| `src/lib/file-system.ts` | VirtualFileSystem class |
| `src/lib/transform/jsx-transformer.ts` | Babel transform pipeline |
| `src/lib/contexts/chat-context.tsx` | Chat state + AI streaming integration |
| `src/lib/contexts/file-system-context.tsx` | File system React context |
| `src/lib/tools/` | Claude tool definitions (`str_replace`, `file_manager`) |
| `src/actions/` | Next.js Server Actions for auth + projects |

### Testing

Tests use Vitest + jsdom + React Testing Library. Test files live in `__tests__` directories co-located with the code they test. The vitest config is `vitest.config.mts`.
