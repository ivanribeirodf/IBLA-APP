import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { api, setAuthToken } from "../services/api";
import { authStorage } from "../services/authStorage";
import type { User } from "../services/types";

interface LoginResponse {
  user: User;
  token: string;
}

interface AuthContextValue {
  user: User | null;
  /** true enquanto o token salvo no dispositivo ainda está sendo validado. */
  isLoading: boolean;
  signIn: (email: string, senha: string) => Promise<void>;
  signOut: () => Promise<void>;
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

  async function signOut() {
    await authStorage.clearToken();
    setAuthToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, isLoading, signIn, signOut }),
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
