import { mpPaymentClient } from "../src/lib/mercadoPago";
import { agent, createTestUser } from "./helpers";

// Nunca bate na API de verdade do Mercado Pago nos testes: só o client de
// pagamento é mockado, o resto da rota (auth, validação, Prisma) roda de
// verdade contra o banco de testes.
jest.mock("../src/lib/mercadoPago", () => ({
  mpPaymentClient: { create: jest.fn() },
}));

const mockedCreate = mpPaymentClient.create as jest.Mock;

function fakeMercadoPagoPayment(overrides?: { id?: number }) {
  return {
    id: overrides?.id ?? 123456789,
    point_of_interaction: {
      transaction_data: {
        qr_code: "00020126580014BR.GOV.BCB.PIX-fake-copia-e-cola",
        qr_code_base64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB-fake-qr-base64",
      },
    },
  };
}

describe("Doações (Pix)", () => {
  it("cria uma cobrança Pix", async () => {
    mockedCreate.mockResolvedValue(fakeMercadoPagoPayment());
    const { token } = await createTestUser();

    const response = await agent()
      .post("/donations")
      .set("Authorization", `Bearer ${token}`)
      .send({ valor: 50 });

    expect(response.status).toBe(201);
    expect(response.body.donation).toMatchObject({
      status: "PENDENTE",
      pixQrCode: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB-fake-qr-base64",
      pixCopiaECola: "00020126580014BR.GOV.BCB.PIX-fake-copia-e-cola",
    });
    expect(Number(response.body.donation.valor)).toBe(50);
    expect(mockedCreate).toHaveBeenCalledTimes(1);
  });

  it("rejeita valor zero ou negativo", async () => {
    const { token } = await createTestUser();

    const response = await agent()
      .post("/donations")
      .set("Authorization", `Bearer ${token}`)
      .send({ valor: 0 });

    expect(response.status).toBe(400);
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("devolve 502 quando o Mercado Pago falha", async () => {
    mockedCreate.mockRejectedValue(new Error("timeout simulado"));
    const { token } = await createTestUser();

    const response = await agent()
      .post("/donations")
      .set("Authorization", `Bearer ${token}`)
      .send({ valor: 50 });

    expect(response.status).toBe(502);
    expect(response.body.error.code).toBe("PAYMENT_GATEWAY_ERROR");
  });

  it("sem autenticação retorna 401", async () => {
    const response = await agent().post("/donations").send({ valor: 50 });
    expect(response.status).toBe(401);
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("lista o histórico de doações do próprio usuário, sem o QR code", async () => {
    mockedCreate.mockResolvedValue(fakeMercadoPagoPayment());
    const { token } = await createTestUser();
    const auth = { Authorization: `Bearer ${token}` };

    await agent().post("/donations").set(auth).send({ valor: 100 });

    const response = await agent().get("/donations/me").set(auth);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(Number(response.body.data[0].valor)).toBe(100);
    expect(response.body.data[0]).not.toHaveProperty("pixQrCode");
  });

  it("o histórico de um usuário não mostra doações de outro", async () => {
    mockedCreate.mockResolvedValue(fakeMercadoPagoPayment());
    const userA = await createTestUser();
    const userB = await createTestUser();

    await agent()
      .post("/donations")
      .set("Authorization", `Bearer ${userA.token}`)
      .send({ valor: 30 });

    const response = await agent()
      .get("/donations/me")
      .set("Authorization", `Bearer ${userB.token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(0);
  });
});