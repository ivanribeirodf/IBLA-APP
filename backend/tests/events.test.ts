import { agent, createTestUser } from "./helpers";

function futureDate(hoursFromNow: number): string {
  return new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString();
}

describe("Eventos (CRUD)", () => {
  it("MEMBRO não pode criar evento", async () => {
    const { token } = await createTestUser({ papel: "MEMBRO" });

    const response = await agent()
      .post("/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        titulo: "Culto de domingo",
        descricao: "Culto especial de aniversário da igreja",
        local: "Templo sede",
        dataInicio: futureDate(24),
        dataFim: futureDate(26),
      });

    expect(response.status).toBe(403);
  });

  it("sem autenticação retorna 401", async () => {
    const response = await agent().get("/events");
    expect(response.status).toBe(401);
  });

  it("ADMIN cria, lista, busca, edita e remove um evento", async () => {
    const { token } = await createTestUser({ papel: "ADMIN" });
    const auth = { Authorization: `Bearer ${token}` };

    // Criar
    const createResponse = await agent().post("/events").set(auth).send({
      titulo: "Culto de domingo",
      descricao: "Culto especial de aniversário da igreja",
      local: "Templo sede",
      dataInicio: futureDate(24),
      dataFim: futureDate(26),
    });
    expect(createResponse.status).toBe(201);
    expect(createResponse.body.event.titulo).toBe("Culto de domingo");
    const eventId = createResponse.body.event.id as string;

    // Listar
    const listResponse = await agent().get("/events").set(auth);
    expect(listResponse.status).toBe(200);
    expect(listResponse.body.data).toHaveLength(1);
    expect(listResponse.body.data[0].id).toBe(eventId);

    // Buscar por id
    const getResponse = await agent().get(`/events/${eventId}`).set(auth);
    expect(getResponse.status).toBe(200);
    expect(getResponse.body.event.id).toBe(eventId);

    // Editar
    const updateResponse = await agent()
      .put(`/events/${eventId}`)
      .set(auth)
      .send({ titulo: "Culto de domingo (atualizado)" });
    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.event.titulo).toBe("Culto de domingo (atualizado)");

    // Remover
    const deleteResponse = await agent().delete(`/events/${eventId}`).set(auth);
    expect(deleteResponse.status).toBe(204);

    const getAfterDeleteResponse = await agent().get(`/events/${eventId}`).set(auth);
    expect(getAfterDeleteResponse.status).toBe(404);
  });

  it("LIDER também pode criar e remover eventos", async () => {
    const { token } = await createTestUser({ papel: "LIDER" });
    const auth = { Authorization: `Bearer ${token}` };

    const createResponse = await agent().post("/events").set(auth).send({
      titulo: "Reunião de líderes",
      descricao: "Alinhamento mensal",
      local: "Sala de reuniões",
      dataInicio: futureDate(48),
      dataFim: futureDate(50),
    });
    expect(createResponse.status).toBe(201);

    const deleteResponse = await agent()
      .delete(`/events/${createResponse.body.event.id}`)
      .set(auth);
    expect(deleteResponse.status).toBe(204);
  });

  it("rejeita dataFim anterior a dataInicio", async () => {
    const { token } = await createTestUser({ papel: "ADMIN" });

    const response = await agent()
      .post("/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        titulo: "Evento com datas trocadas",
        descricao: "dataFim antes de dataInicio",
        local: "Templo sede",
        dataInicio: futureDate(26),
        dataFim: futureDate(24),
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
});