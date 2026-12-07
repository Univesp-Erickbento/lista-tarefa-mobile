import { useCallback, useState } from "react";
import { View, Text, FlatList, StyleSheet, RefreshControl, Pressable, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { concluirTarefa, listarMinhasTarefas, listarTarefasDaFamilia } from "../api/tarefas";
import { TaskItem } from "../components/TaskItem";
import { useAuth } from "../context/AuthContext";
import { intervaloDeHoje } from "../utils/data";
import type { Task } from "../types";

export function HomeScreen({ navigation }: any) {
  const { user, signOut } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const admin = user?.podeGerenciarTarefas ?? false;

  const minhasTarefas = tasks.filter((t) => t.assignedTo.id === user?.id);
  const pontosTotal = minhasTarefas.reduce((soma, t) => soma + (t.pontosGanhos ?? 0), 0);

  const carregar = useCallback(async () => {
    if (!user?.id) return;
    setRefreshing(true);
    try {
      // "Hoje" = meia-noite local até a meia-noite local seguinte (não o dia em UTC).
      const intervalo = intervaloDeHoje();
      // Admin enxerga as tarefas de toda a família; membro só as suas.
      const dados = admin
        ? await listarTarefasDaFamilia(intervalo)
        : await listarMinhasTarefas(user.id, intervalo);
      setTasks(dados);
    } catch {
      setTasks([]);
      Alert.alert("Não foi possível carregar as tarefas.");
    } finally {
      setRefreshing(false);
    }
  }, [user?.id, admin]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  async function handleConcluir(task: Task) {
    try {
      await concluirTarefa(task.id);
      carregar();
    } catch (err: any) {
      Alert.alert(err?.response?.data?.mensagem ?? "Não foi possível concluir a tarefa.");
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.saudacaoLabel}>Olá,</Text>
          <Text style={styles.saudacaoNome}>{user?.nome ?? ""}</Text>
        </View>
        <View style={styles.headerDireita}>
          <View style={styles.pontosBadge}>
            <Text style={styles.pontosBadgeTexto}>⭐ {pontosTotal} pts</Text>
          </View>
          <Pressable style={styles.botaoSair} onPress={signOut}>
            <Text style={styles.botaoSairTexto}>Sair</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8, paddingBottom: 90 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={carregar} />}
        renderItem={({ item }) => <TaskItem task={item} onConcluir={handleConcluir} />}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhuma tarefa para hoje ainda.</Text>
        }
      />

      {admin && (
        <Pressable style={styles.botaoAdicionar} onPress={() => navigation.navigate("AdicionarTarefa")}>
          <Text style={styles.botaoAdicionarTexto}>+ Adicionar tarefa</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F5F4F0", padding: 20 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  headerDireita: { flexDirection: "row", alignItems: "center", gap: 8 },
  saudacaoLabel: { fontSize: 13, color: "#5F5E5A" },
  saudacaoNome: { fontSize: 18, fontWeight: "600", color: "#1A1A18" },
  pontosBadge: { backgroundColor: "#FAEEDA", borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12 },
  pontosBadgeTexto: { fontSize: 14, fontWeight: "600", color: "#633806" },
  botaoSair: {
    borderWidth: 0.5,
    borderColor: "#D3D1C7",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  botaoSairTexto: { fontSize: 12, fontWeight: "500", color: "#5F5E5A" },
  vazio: { fontSize: 13, color: "#5F5E5A", textAlign: "center", marginTop: 40 },
  botaoAdicionar: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#1A1A18",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  botaoAdicionarTexto: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
});
