import { api } from "./api";

export async function registerPushToken(expoPushToken: string): Promise<void> {
  await api.post("/push-tokens", { expoPushToken });
}