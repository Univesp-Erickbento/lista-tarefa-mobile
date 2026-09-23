import { api } from "./client";
import type { Task, RankingEntry, User } from "../types";

export async function login(email: string, senha: string): Promise<{ token: string; user: User }> {
  const { data } = await api.post("/auth/login", { email, senha });
  return data;
}

export async function listarMinhasTarefas(userId: string, data?: string): Promise<Task[]> {
  const { data: tasks } = await api.get("/tasks", { params: { assignedTo: userId, data } });
  return tasks;
}

export async function concluirTarefa(id: string): Promise<Task> {
  const { data } = await api.patch(`/tasks/${id}/concluir`);
  return data;
}

export async function criarTarefaRapida(payload: {
  taskTemplateId: string;
  horario: string;
  assignedToId: string;
  pontos: number;
}): Promise<Task> {
  const { data } = await api.post("/tasks", payload);
  return data;
}

export async function meuRanking(periodo: "semana" | "mes" = "semana"): Promise<RankingEntry[]> {
  const { data } = await api.get("/ranking", { params: { periodo } });
  return data;
}
