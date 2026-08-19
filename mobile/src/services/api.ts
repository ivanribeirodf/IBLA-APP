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

let authToken: string | null = null;

/**
 * Define (ou remove, com `null`) o token usado pelo interceptor de request
 * abaixo. Fica fora do React de propósito — quem sincroniza isso com o
 * estado de autenticação é o `AuthContext`, mas o client em si não precisa
 * saber nada sobre React ou Context.
 */
export function setAuthToken(token: string | null) {
  authToken = token;
}

// Injeta o JWT em toda requisição, sem cada chamador precisar se preocupar
// com isso.
api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.set("Authorization", `Bearer ${authToken}`);
  }
  return config;
});

let onUnauthorized: (() => void) | null = null;

/**
 * Registra o callback chamado quando a API responde 401 (token ausente,
 * inválido ou expirado — ver `authenticate` no backend). Quem registra é o
 * `AuthContext`, encaixando isso no `signOut`.
 */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

// Desloga automaticamente quando a sessão cai (token expirado/revogado).
// Só dispara se havia um token setado — evita confundir isso com um 401 de
// credenciais inválidas na própria tela de login (ali o token ainda é null).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && authToken) {
      authToken = null;
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);