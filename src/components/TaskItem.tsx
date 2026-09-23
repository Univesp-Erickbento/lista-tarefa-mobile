import { View, Text, Pressable, StyleSheet } from "react-native";
import type { Task } from "../types";
import { AVALIACAO_INFO } from "../types";

interface Props {
  task: Task;
  onConcluir: (task: Task) => void;
}

export function TaskItem({ task, onConcluir }: Props) {
  const concluida = task.status === "CONCLUIDA";
  const horaFormatada = new Date(task.horario).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Pressable
          onPress={() => !concluida && onConcluir(task)}
          style={[styles.checkbox, concluida && styles.checkboxDone]}
        >
          {concluida && <Text style={styles.checkmark}>✓</Text>}
        </Pressable>

        <View style={{ flex: 1 }}>
          <Text style={[styles.titulo, concluida && styles.tituloConcluido]}>{task.titulo}</Text>
          <Text style={styles.meta}>
            {horaFormatada} · por {task.createdBy.nome} ({task.createdBy.grauParentesco})
          </Text>
        </View>

        <Text style={styles.pontos}>
          {task.pontosGanhos != null ? `+${task.pontosGanhos}` : `até +${task.pontos}`}
        </Text>
      </View>

      {task.avaliacao && (
        <View style={styles.avaliacaoBox}>
          <Text style={styles.avaliacaoTexto}>
            Avaliação: <Text style={styles.avaliacaoValor}>{AVALIACAO_INFO[task.avaliacao].label}</Text>
          </Text>
        </View>
      )}

      {concluida && !task.avaliacao && (
        <View style={styles.avaliacaoBox}>
          <Text style={styles.aguardando}>Aguardando avaliação da família</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 0.5,
    borderColor: "#E5E3DC",
    borderRadius: 12,
    padding: 12,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#D3D1C7",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxDone: { backgroundColor: "#639922", borderWidth: 0 },
  checkmark: { color: "#FFFFFF", fontSize: 12, fontWeight: "bold" },
  titulo: { fontSize: 14, fontWeight: "500", color: "#1A1A18" },
  tituloConcluido: { textDecorationLine: "line-through", color: "#888780" },
  meta: { fontSize: 12, color: "#888780", marginTop: 2 },
  pontos: { fontSize: 12, fontWeight: "600", color: "#633806" },
  avaliacaoBox: { marginTop: 8, paddingTop: 8, borderTopWidth: 0.5, borderTopColor: "#E5E3DC" },
  avaliacaoTexto: { fontSize: 12, color: "#5F5E5A" },
  avaliacaoValor: { color: "#1A1A18", fontWeight: "600" },
  aguardando: { fontSize: 12, color: "#633806" },
});
