import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { api, setAuthToken, setUnauthorizedHandler } from "../services/api";
import { authStorage } from "../services/authStorage";
import type { User } from "../services/types";

interface LoginResponse {
  user: User;
  token: string;
}

/** Campos aceitos por POST /auth/register — ver `registerSchema` no backend. */
export interface RegisterInput {
  nome: string;
  email: string;
  senha: string;
  telefone?: string;
  endereco?: string;
}

interface AuthContextValue {
  user: User | null;
  /** true enquanto o token salvo no dispositivo ainda está sendo validado. */
  isLoading: boolean;
  signIn: (email: string, senha: string) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
  /** Atualiza os dados do usuário logado em memória (ex.: após editar o
   * próprio perfil na tela de Membros), sem precisar de um novo login. */
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Ao abrir o app, tenta restaurar a sessão a partir do token salvo,
  // revalidando com o backend (não confia cegamente num token expirado).
  useEffect(() => {
    async function restoreSession() {
      const token = await authStorage.getToken();
      if (token) {
        setAuthToken(token);
        try {
          const { data } = await api.get<{ user: User }>("/auth/me");
          setUser(data.user);
        } catch {
          await authStorage.clearToken();
          setAuthToken(null);
        }
      }
      setIsLoading(false);
    }

    void restoreSession();
  }, []);

  async function signIn(email: string, senha: string) {
    const { data } = await api.post<LoginResponse>("/auth/login", {
      email,
      senha,
    });
    await authStorage.setToken(data.token);
    setAuthToken(data.token);
    setUser(data.user);
  }

  // Cadastro já autentica: o backend devolve token junto, igual ao login.
  async function signUp(input: RegisterInput) {
    const { data } = await api.post<LoginResponse>("/auth/register", input);
    await authStorage.setToken(data.token);
    setAuthToken(data.token);
    setUser(data.user);
  }

  async function signOut() {
    await authStorage.clearToken();
    setAuthToken(null);
    setUser(null);
  }

  // Registra o signOut como reação a um 401 vindo de qualquer chamada à API
  // (sessão expirada/revogada) — ver interceptor de response em `services/api`.
  useEffect(() => {
    setUnauthorizedHandler(() => void signOut());
    return () => setUnauthorizedHandler(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, signIn, signUp, signOut, updateUser: setUser }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth precisa ser usado dentro de um <AuthProvider>.");
  }
  return context;
}
