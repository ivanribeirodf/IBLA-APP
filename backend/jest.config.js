/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "node",
  transform: {
    "\\.(ts|m?js)$": "@swc/jest",
  },
  // O runtime do Prisma Client (novo gerador "prisma-client", com o
  // compilador de queries em WASM) carrega uns .mjs de dentro do próprio
  // pacote via `import()` dinâmico — precisam passar pelo transform acima
  // pra virar algo que o Jest consiga rodar; por padrão o Jest ignora tudo
  // dentro de node_modules.
  transformIgnorePatterns: ["node_modules/(?!(@prisma/client)/)"],
  testMatch: ["<rootDir>/tests/**/*.test.ts"],
  // tsconfig usa moduleResolution "Node16", que exige extensão ".js" nos
  // imports relativos mesmo apontando pra um arquivo-fonte ".ts" (é o caso
  // do client do Prisma gerado em src/generated/prisma). O resolver do Jest
  // não faz esse mapeamento ".js" -> ".ts" sozinho como tsx/tsc fazem —
  // sem isso, esses imports não resolvem.
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  // Os testes compartilham um único banco Postgres de verdade (ver
  // tests/setup.ts) — rodar em série evita dois testes disputando/limpando
  // as mesmas tabelas ao mesmo tempo.
  maxWorkers: 1,
  clearMocks: true,
};