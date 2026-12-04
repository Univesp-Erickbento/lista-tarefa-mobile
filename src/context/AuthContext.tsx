import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setOnUnauthorized } from "../api/client";
import type { User } from "../types";

interface AuthContextData {
  user: User | null;
  loading: boolean;
  signIn: (token: string, user: User) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setOnUnauthorized(() => {
      setUser(null);
    });

    async function carregarSessao() {
      try {
        const [token, usuarioJson] = await Promise.all([
          AsyncStorage.getItem("token"),
          AsyncStorage.getItem("usuario"),
        ]);
        if (token && usuarioJson) {
          setUser(JSON.parse(usuarioJson) as User);
        } else {
          await AsyncStorage.multiRemove(["token", "usuario"]);
        }
      } catch {
        await AsyncStorage.multiRemove(["token", "usuario"]);
      } finally {
        setLoading(false);
      }
    }

    carregarSessao();

    return () => setOnUnauthorized(null);
  }, []);

  async function signIn(token: string, usuario: User) {
    await AsyncStorage.setItem("token", token);
    await AsyncStorage.setItem("usuario", JSON.stringify(usuario));
    setUser(usuario);
  }

  async function signOut() {
    await AsyncStorage.multiRemove(["token", "usuario"]);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return ctx;
}
