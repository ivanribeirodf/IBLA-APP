import { MercadoPagoConfig, Payment } from "mercadopago";
import { env } from "../config/env";

const mercadoPagoConfig = new MercadoPagoConfig({
  accessToken: env.MERCADOPAGO_ACCESS_TOKEN,
});

export const mpPaymentClient = new Payment(mercadoPagoConfig);
