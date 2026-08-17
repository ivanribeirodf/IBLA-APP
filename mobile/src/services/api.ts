import axios from "axios";

/**
 * URL base do backend, vinda de variável de ambiente (ver `.env.example`).
 * Prefixo `EXPO_PUBLIC_` é o mecanismo nativo do Expo para expor variáveis
 * de ambiente ao código do app (embutidas em build time).
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  console.warn(
    "EXPO_PUBLIC_API_URL não definida. Crie um arquivo .env em mobile/ " +
      "(veja .env.example) apontando para o backend.",
  );
}

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

/**
 * Define (ou remove, com `null`) o header `Authorization` usado em todas as
 * chamadas subsequentes. Fica fora do React de propósito — quem sincroniza
 * isso com o estado de autenticação é o `AuthContext`, mas o client em si
 * não precisa saber nada sobre React ou Context.
 */
export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}
