# CLAUDE.md

Contexto do projeto para orientar o trabalho do Claude Code neste repositório.

## Sobre o projeto

App para uma igreja, com as seguintes funcionalidades previstas:

- Diretório de membros
- Eventos / calendário
- Doações via Pix
- Pedidos de oração
- Notificações push

## Estrutura do monorepo

- `backend/` — API do servidor
- `mobile/` — aplicativo mobile

## Stack técnica

### Backend (`backend/`)
- Node.js
- Express
- Prisma ORM
- PostgreSQL (já rodando localmente via Docker)
- Autenticação: JWT

### Mobile (`mobile/`)
- React Native com Expo
- TypeScript

## Status atual

Apenas a estrutura de pastas e arquivos de configuração do repositório foi criada.
Nenhuma funcionalidade foi implementada ainda.
