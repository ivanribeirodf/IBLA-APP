import { prisma } from "../src/lib/prisma";

// Camada extra de segurança: nunca limpar tabelas se a URL não parecer
// claramente ser o banco de testes — evita apagar dados de desenvolvimento
// caso backend/.env.test esteja ausente ou mal configurado (e o comando
// acabe lendo o backend/.env de verdade por engano).
const databaseUrl = process.env.DATABASE_URL ?? "";
if (!databaseUrl.includes("test")) {
  throw new Error(
    "DATABASE_URL não parece apontar para um banco de testes (falta 'test' " +
      "no nome do banco/URL). Configure backend/.env.test (veja " +
      ".env.test.example) e rode os testes com `npm test` (que já carrega " +
      "esse arquivo) — nunca aponte os testes para o banco de desenvolvimento.",
  );
}

/**
 * Limpa todas as tabelas antes de cada teste, pra cada teste começar de um
 * estado conhecido e não depender de ordem de execução entre arquivos.
 *
 * Ordem respeita as constraints de FK: PrayerInteraction depende de
 * PrayerRequest e User; Event -> User é onDelete Restrict (não cascade),
 * então Event precisa ser removido antes do User.
 */
beforeEach(async () => {
  await prisma.prayerInteraction.deleteMany();
  await prisma.pushToken.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.event.deleteMany();
  await prisma.prayerRequest.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});