import { agent } from "./helpers";

describe("Autenticação", () => {
  describe("POST /auth/register", () => {
    it("cria um usuário e devolve token", async () => {
      const response = await agent().post("/auth/register").send({
        nome: "Maria Silva",
        email: "maria@example.com",
        senha: "senha12345",
      });

      expect(response.status).toBe(201);
      expect(response.body.user).toMatchObject({
        nome: "Maria Silva",
        email: "maria@example.com",
        papel: "MEMBRO",
      });
      expect(response.body.user).not.toHaveProperty("senha");
      expect(typeof response.body.token).toBe("string");
    });

    it("rejeita e-mail duplicado", async () => {
      await agent().post("/auth/register").send({
        nome: "Maria Silva",
        email: "maria@example.com",
        senha: "senha12345",
      });

      const response = await agent().post("/auth/register").send({
        nome: "Outra Maria",
        email: "maria@example.com",
        senha: "outrasenha123",
      });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe("CONFLICT");
    });

    it("rejeita dados inválidos (senha curta demais)", async () => {
      const response = await agent().post("/auth/register").send({
        nome: "Maria Silva",
        email: "maria@example.com",
        senha: "123",
      });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("POST /auth/login", () => {
    async function registerMaria() {
      return agent().post("/auth/register").send({
        nome: "Maria Silva",
        email: "maria@example.com",
        senha: "senha12345",
      });
    }

    it("autentica com credenciais corretas", async () => {
      await registerMaria();

      const response = await agent()
        .post("/auth/login")
        .send({ email: "maria@example.com", senha: "senha12345" });

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe("maria@example.com");
      expect(typeof response.body.token).toBe("string");
    });

    it("rejeita senha incorreta", async () => {
      await registerMaria();

      const response = await agent()
        .post("/auth/login")
        .send({ email: "maria@example.com", senha: "senhaerrada" });

      expect(response.status).toBe(401);
    });

    it("rejeita e-mail inexistente", async () => {
      const response = await agent()
        .post("/auth/login")
        .send({ email: "ninguem@example.com", senha: "qualquercoisa" });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /auth/me", () => {
    it("devolve o usuário dono do token", async () => {
      const registerResponse = await agent().post("/auth/register").send({
        nome: "Maria Silva",
        email: "maria@example.com",
        senha: "senha12345",
      });
      const token = registerResponse.body.token as string;

      const response = await agent().get("/auth/me").set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe("maria@example.com");
    });

    it("sem token retorna 401", async () => {
      const response = await agent().get("/auth/me");
      expect(response.status).toBe(401);
    });
  });
});