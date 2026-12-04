import { api } from "./client";
import type { Task, RankingEntry, User, TaskTemplate, TemplateUserStats, Family, GrauParentesco } from "../types";

export async function login(email: string, senha: string): Promise<{ token: string; user: User }> {
  const { data } = await api.post("/auth/login", { email, senha });
  return data;
}

export async function cadastrar(
  nome: string,
  email: string,
  senha: string,
  nomeFamilia: string,
  endereco?: string
): Promise<{ token: string; user: User }> {
  const { data } = await api.post("/auth/cadastro", { nome, email, senha, nomeFamilia, endereco });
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

export async function listarCatalogo(): Promise<TaskTemplate[]> {
  const { data } = await api.get("/task-templates");
  return data;
}

export async function criarTemplateNoCatalogo(payload: {
  tituloPadrao: string;
  descricaoPadrao?: string;
  categoria?: string;
  pontosPadrao: number;
}): Promise<TaskTemplate> {
  const { data } = await api.post("/task-templates", payload);
  return data;
}

export async function estatisticasDoTemplate(templateId: string): Promise<TemplateUserStats[]> {
  const { data } = await api.get(`/task-templates/${templateId}/stats`);
  return data;
}

export async function listarFamilia(): Promise<User[]> {
  const { data } = await api.get("/users");
  return data;
}

export async function adicionarMembroFamilia(payload: {
  nome: string;
  email?: string;
  grauParentescoId: number;
  podeGerenciarTarefas: boolean;
}): Promise<User> {
  const { data } = await api.post("/users", payload);
  return data;
}

export async function listarGrausParentesco(): Promise<GrauParentesco[]> {
  const { data } = await api.get("/graus-parentesco");
  return data;
}

export async function listarFamilias(): Promise<Family[]> {
  const { data } = await api.get("/families");
  return data;
}

export async function criarRamoFamilia(payload: { nome: string; endereco?: string }): Promise<Family> {
  const { data } = await api.post("/families", payload);
  return data;
}
