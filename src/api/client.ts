import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

const apiUrlFromEnvironment = process.env.EXPO_PUBLIC_API_URL?.trim();
const apiUrl =
  apiUrlFromEnvironment ||
  (Constants.expoConfig?.extra?.apiUrl as string) ||
  "http://10.0.2.2:8080";

// 10.0.2.2 é o alias que o emulador Android usa para acessar o "localhost"
// da máquina onde ele está rodando. Em um device físico, troque pelo IP
// real da máquina/servidor na mesma rede.

export const api = axios.create({
  baseURL: apiUrl,
  timeout: 10000,
});

export function getApiErrorMessage(error: any, fallback: string): string {
  if (
    !error?.response &&
    (error?.code === "ECONNABORTED" ||
      error?.code === "ERR_NETWORK" ||
      error?.message?.includes("Network"))
  ) {
    return "Não foi possível conectar ao servidor. Verifique sua conexão e a configuração da API.";
  }
  return (
    error?.response?.data?.mensagem ??
    error?.response?.data?.message ??
    fallback
  );
}

let onUnauthorized: (() => void) | null = null;

export function setOnUnauthorized(callback: (() => void) | null) {
  onUnauthorized = callback;
}

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove(["token", "usuario"]);
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);
