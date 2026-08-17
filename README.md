# IBLA App

Aplicativo para gestão e engajamento da igreja, incluindo diretório de membros, eventos/calendário,
doações via Pix, pedidos de oração e notificações push.

## Estrutura do repositório

Este é um monorepo dividido em duas partes:

```
IBLA-APP/
├── backend/    # API (Node.js + Express + Prisma ORM + PostgreSQL)
├── mobile/     # App mobile (React Native + Expo + TypeScript)
├── CLAUDE.md   # Contexto do projeto para o Claude Code
└── README.md
```

### `backend/`
API construída com Node.js e Express, usando Prisma ORM sobre um banco PostgreSQL
(rodando localmente via Docker). Autenticação via JWT.

### `mobile/`
Aplicativo mobile construído com React Native e Expo, em TypeScript.

## Status

Projeto em fase inicial — apenas a estrutura de pastas e arquivos de configuração
foram criados. Nenhuma funcionalidade foi implementada ainda.

## Requisitos (previstos)

- Node.js
- Docker (para o PostgreSQL local)
- Expo CLI
