# IBLA App

Aplicativo para gestão e engajamento da igreja, incluindo diretório de membros, eventos/calendário,
doações via Pix, pedidos de oração e notificações push.

## Estrutura do repositório

Este é um monorepo dividido em duas partes (sem workspace unificado — cada uma tem suas
próprias dependências e é rodada separadamente):

```
IBLA-APP/
├── backend/    # API (Node.js + Express + Prisma ORM + PostgreSQL)
├── mobile/     # App mobile (React Native + Expo + TypeScript)
├── CLAUDE.md   # Contexto do projeto para o Claude Code
└── README.md
```

### `backend/`
API construída com Node.js e Express, usando Prisma ORM sobre um banco PostgreSQL.
Autenticação via JWT.

### `mobile/`
Aplicativo mobile construído com React Native e Expo, em TypeScript. Consome a API do
backend, com diretório de membros, calendário de eventos (+ integração com o calendário
nativo do celular), doações via Pix, pedidos de oração e notificações push.

## Requisitos

- **Node.js** 20 ou superior
- **Docker** (para o PostgreSQL local — via `backend/docker-compose.yml`)
- **Expo Go** instalado no celular ([iOS](https://apps.apple.com/app/expo-go/id982107779) /
  [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)), **ou** um
  emulador Android / simulador iOS configurado
- Conta no **Mercado Pago** com credenciais de teste (necessária só para testar doações
  via Pix — o resto do app funciona sem isso; veja [Doações via Pix](#doações-via-pix-mercado-pago))
- Conta **Expo** (gratuita) — necessária só para notificações push funcionarem de
  verdade; veja [Notificações push](#notificações-push-expo)

## Rodando o projeto localmente, do zero

### 1. Backend

```bash
cd backend
npm install

# copie o .env.example e preencha os valores (ver seção "Variáveis de ambiente" abaixo)
cp .env.example .env    # no Windows (PowerShell): Copy-Item .env.example .env

# sobe o PostgreSQL local em Docker (usuário/senha/porta já batem com o .env.example)
docker compose up -d

# aplica as migrations existentes no banco e gera o Prisma Client
npx prisma migrate dev

# inicia o servidor em modo watch
npm run dev
```

O servidor sobe em `http://localhost:3000` por padrão (configurável via `PORT`). Teste
com:

```bash
curl http://localhost:3000/health
# {"status":"ok"}
```

### Testes automatizados (backend)

Rodam contra um banco **separado** do de desenvolvimento (`postgres-test`, no
mesmo `docker-compose.yml`) — `npm test` nunca toca no banco que você usa pra
testar o app manualmente.

```bash
cd backend

docker compose up -d postgres-test

cp .env.test.example .env.test    # Windows: Copy-Item .env.test.example .env.test

npm run test:migrate    # aplica as migrations no banco de testes (só precisa 1x,
                         # e de novo sempre que houver uma migration nova)
npm test
```

Cobre registro/login, CRUD de eventos, criação de pedido de oração e criação de doação
(mockando a chamada ao Mercado Pago — os testes nunca batem na API de verdade). Como
proteção extra, `tests/setup.ts` recusa rodar se `DATABASE_URL` não parecer claramente
ser um banco de testes.

### 2. Mobile

Com o backend já rodando:

```bash
cd mobile
npm install

cp .env.example .env    # Windows: Copy-Item .env.example .env
# edite EXPO_PUBLIC_API_URL em mobile/.env — o valor certo depende de como você vai
# abrir o app (ver comentários no próprio .env.example: localhost, 10.0.2.2 ou o IP da
# sua máquina na rede local)

npm start
```

Isso abre o Metro Bundler no terminal. Para abrir o app:
- **Celular físico**: escaneie o QR code com o app **Expo Go** (Android) ou a câmera
  (iOS) — celular e computador precisam estar na mesma rede Wi-Fi.
- **Emulador Android**: com o emulador já aberto, pressione `a` no terminal do Metro.
- **Simulador iOS** (só em macOS): pressione `i` no terminal do Metro.

### Comandos úteis

| Onde | Comando | O que faz |
|---|---|---|
| `backend/` | `npm run dev` | Sobe a API em modo watch |
| `backend/` | `npx prisma migrate dev` | Aplica migrations pendentes (cria uma nova a partir de mudanças no `schema.prisma`, se houver) |
| `backend/` | `npx prisma studio` | Abre uma UI web para inspecionar o banco |
| `backend/` | `docker compose down` | Para os containers do PostgreSQL (dados persistem nos volumes) |
| `backend/` | `npm test` | Roda os testes automatizados contra o banco de testes |
| `backend/` | `npm run typecheck` | Checa erros de tipo em `src/` e `tests/` sem gerar build |
| `mobile/` | `npm start` | Inicia o Metro Bundler |
| `mobile/` | `npx tsc --noEmit` | Checa erros de tipo sem gerar build |

## Variáveis de ambiente

Nenhuma credencial fica hardcoded no código — tudo vem de `.env` (git-ignorado; só os
`.env.example` são versionados).

### `backend/.env`

| Variável | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | Sim | Connection string do PostgreSQL. O valor em `.env.example` já casa com o `docker-compose.yml` incluído no repo. |
| `PORT` | Não (padrão `3000`) | Porta HTTP do servidor. |
| `JWT_SECRET` | Sim (mín. 32 caracteres) | Segredo usado para assinar/validar os tokens JWT. Gere um valor forte com `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. |
| `JWT_EXPIRES_IN` | Não (padrão `7d`) | Validade do token de acesso. |
| `MERCADOPAGO_ACCESS_TOKEN` | Sim | Access Token do Mercado Pago (Pix). Use uma credencial **de teste** em desenvolvimento — veja [Doações via Pix](#doações-via-pix-mercado-pago). |

O servidor valida essas variáveis na inicialização (`backend/src/config/env.ts`) e falha
rápido, com uma mensagem clara, se algo obrigatório estiver ausente ou inválido — em vez
de deixar um `undefined` vazar silenciosamente (ex.: para dentro do `JWT_SECRET`).

### `mobile/.env`

| Variável | Obrigatória | Descrição |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | Sim | URL base do backend. Variáveis com prefixo `EXPO_PUBLIC_` são embutidas no build pelo Expo e ficam **visíveis no app** — nunca coloque segredos aqui, só a URL da API. |

Notificações push **não** são configuradas por variável de ambiente — o identificador do
projeto Expo (`extra.eas.projectId`) vive em `mobile/app.json` e é obtido rodando
`eas init` (veja [Notificações push](#notificações-push-expo)).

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

## Notificações push (Expo)

O app mobile usa `expo-notifications`: pede permissão, obtém um Expo Push Token e manda
pro backend (`POST /push-tokens`) assim que o usuário faz login. O backend usa esse
token para avisar sobre eventos novos, respostas a pedidos de oração e avisos gerais.

Sem nenhuma configuração adicional, isso **não quebra nada** — o app detecta a ausência
de configuração, avisa no console e simplesmente não registra o push token. Mas para
notificações funcionarem de verdade, falta um passo manual — veja abaixo.

## Passos manuais que você ainda precisa fazer

Nada disso o Claude Code consegue fazer por você — todos exigem login interativo numa
conta sua (Mercado Pago, Expo/EAS) ou uma decisão de produto (assets visuais).

- [ ] **Gerar um `JWT_SECRET` forte** para `backend/.env` (comando na tabela de variáveis
      acima) — o valor em `.env.example` é só um placeholder e o servidor recusa iniciar
      com um `JWT_SECRET` curto demais.
- [ ] **Criar uma aplicação no [Mercado Pago Developers](https://www.mercadopago.com.br/developers)**
      e copiar o **Access Token de teste** para `MERCADOPAGO_ACCESS_TOKEN` em
      `backend/.env` — sem isso, `POST /donations` falha (o servidor sobe normalmente,
      só a geração de cobrança Pix que não funciona).
- [ ] **Configurar o webhook do Mercado Pago** apontando para
      `https://<seu-domínio-ou-túnel>/donations/webhook` (passo a passo em
      [Doações via Pix](#doações-via-pix-mercado-pago)) — sem isso, o app até gera a
      cobrança Pix, mas o status nunca é atualizado para "pago" automaticamente.
- [ ] **Rodar `eas init`** dentro de `mobile/` com uma conta Expo (gratuita) — isso
      cria um projeto EAS e preenche `extra.eas.projectId` em `mobile/app.json`,
      necessário para `getExpoPushTokenAsync` conseguir emitir um token de verdade.
      Sem isso, notificações push simplesmente não são registradas (mas o resto do app
      funciona normalmente).
- [ ] **Testar notificações push num dispositivo físico** — simulador iOS e emulador
      Android não recebem push notifications de verdade; o app já detecta isso e avisa
      no console em vez de tentar mesmo assim.
- [ ] **Substituir os ícones/splash placeholder** em `mobile/assets/` (gerados pelo
      template padrão do Expo) pela identidade visual real da igreja, quando o Figma
      estiver definido (ver `mobile/src/theme/colors.ts` para o que já foi aplicado nas
      cores).
- [ ] **Antes de publicar de verdade** (fora do escopo deste guia de desenvolvimento
      local): trocar `MERCADOPAGO_ACCESS_TOKEN` pela credencial de **produção** (só após
      aprovação da conta pelo Mercado Pago), e configurar `eas build`/`eas submit` para
      gerar os builds de loja (o que inclui, no iOS, credenciais de push da Apple —
      o EAS pode gerar isso automaticamente durante o build).

## Status

Backend completo: autenticação, diretório de membros, eventos, pedidos de oração,
notificações push, doações via Pix e anúncios — com testes automatizados (Jest +
Supertest) cobrindo os fluxos principais. App mobile completo: as 5 telas
principais (Membros, Eventos, Doações, Pedidos de Oração, Perfil) implementadas e
conectadas à API, incluindo integração com o calendário nativo do celular e
notificações push.