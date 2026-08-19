import { agent, createTestUser } from "./helpers";

describe("Pedidos de oração", () => {
  it("cria um pedido de oração autenticado", async () => {
    const { token, user } = await createTestUser();

    const response = await agent()
      .post("/prayer-requests")
      .set("Authorization", `Bearer ${token}`)
      .send({
        titulo: "Por minha família",
        descricao: "Peço oração pela saúde da minha família.",
      });

    expect(response.status).toBe(201);
    expect(response.body.prayerRequest).toMatchObject({
      titulo: "Por minha família",
      status: "ABERTO",
      prayingCount: 0,
      jaOrei: false,
    });
    expect(response.body.prayerRequest.autor).toMatchObject({
      id: user.id,
      nome: user.nome,
    });
  });

  it("esconde o autor quando anonimo=true", async () => {
    const { token } = await createTestUser();

    const response = await agent()
      .post("/prayer-requests")
      .set("Authorization", `Bearer ${token}`)
      .send({
        titulo: "Pedido anônimo",
        descricao: "Prefiro não me identificar.",
        anonimo: true,
      });

    expect(response.status).toBe(201);
    expect(response.body.prayerRequest.anonimo).toBe(true);
    expect(response.body.prayerRequest.autor).toBeNull();
  });

  it("rejeita pedido sem autenticação", async () => {
    const response = await agent().post("/prayer-requests").send({
      titulo: "Sem login",
      descricao: "Não deveria funcionar.",
    });

    expect(response.status).toBe(401);
  });

  it("rejeita pedido sem título", async () => {
    const { token } = await createTestUser();

    const response = await agent()
      .post("/prayer-requests")
      .set("Authorization", `Bearer ${token}`)
      .send({ descricao: "Faltou o título." });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("aparece na listagem, mais recente primeiro", async () => {
    const { token } = await createTestUser();
    const auth = { Authorization: `Bearer ${token}` };

    await agent().post("/prayer-requests").set(auth).send({
      titulo: "Primeiro pedido",
      descricao: "O mais antigo.",
    });
    await agent().post("/prayer-requests").set(auth).send({
      titulo: "Segundo pedido",
      descricao: "O mais recente.",
    });

    const response = await agent().get("/prayer-requests").set(auth);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0].titulo).toBe("Segundo pedido");
    expect(response.body.data[1].titulo).toBe("Primeiro pedido");
  });
});