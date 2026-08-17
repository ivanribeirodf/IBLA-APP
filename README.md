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

## Doações via Pix (Mercado Pago)

O backend usa o SDK oficial do Mercado Pago para gerar cobranças Pix (`POST /donations`)
e recebe notificações de pagamento em `POST /donations/webhook`.

### Variável de ambiente

Defina `MERCADOPAGO_ACCESS_TOKEN` em `backend/.env` (veja `backend/.env.example`).
Para desenvolvimento, use uma **credencial de teste**: painel do Mercado Pago
→ "Suas integrações" → sua aplicação → "Credenciais de teste". Nunca commite esse
valor — o `.env` já está no `.gitignore`.

### Configurando o webhook no painel do Mercado Pago

1. No painel do Mercado Pago, abra sua aplicação → **Webhooks** (ou "Notificações").
2. Em modo sandbox, use o modo de teste dessa mesma tela (as credenciais de teste têm sua
   própria configuração de webhook, independente da de produção).
3. Configure a URL de notificação como:
   `https://<seu-domínio-ou-túnel>/donations/webhook`
4. Selecione o tópico **Pagamentos** (`payment`).
5. **Rodando localmente**: o Mercado Pago exige uma URL pública em HTTPS — `localhost`
   não funciona. Use um túnel (ex.: `ngrok http 3000` ou Cloudflare Tunnel) e aponte o
   webhook para `https://<subdomínio-do-túnel>/donations/webhook` enquanto testa.
6. Salve. A partir daí, toda mudança de status de um pagamento Pix (aprovado, cancelado
   etc.) gera um `POST` nessa URL.

### Sobre a segurança do webhook

O backend **não confia no corpo da notificação recebida** — qualquer um poderia fazer
`POST` nessa rota fingindo que um pagamento foi aprovado. Ao receber uma notificação, o
backend reconsulta o pagamento diretamente na API do Mercado Pago
(`GET /v1/payments/:id`, autenticado com `MERCADOPAGO_ACCESS_TOKEN`) e só então decide se
atualiza o status da doação — a notificação em si só dispara a checagem, nunca é a fonte
da verdade. Validação da assinatura `x-signature` do webhook (camada adicional recomendada
pelo Mercado Pago para produção) ainda não foi implementada.

## Status

Backend com autenticação, diretório de membros, eventos, pedidos de oração,
notificações push e doações via Pix implementados. App mobile ainda não iniciado.

## Requisitos

- Node.js
- Docker (para o PostgreSQL local)
- Expo CLI
- Conta no Mercado Pago com credenciais de teste (para doações via Pix em desenvolvimento)
