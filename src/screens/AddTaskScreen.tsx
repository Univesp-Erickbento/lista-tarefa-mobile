import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { criarTarefaRapida } from "../api/tarefas";

export function AddTaskScreen({ navigation }: any) {
  const [titulo, setTitulo] = useState("");
  const [pontos, setPontos] = useState("10");
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (!titulo.trim()) {
      Alert.alert("Preencha o título da tarefa");
      return;
    }
    setSalvando(true);
    try {
      // NOTA: em produção, taskTemplateId viria de um seletor do catálogo
      // (mesmo catálogo consolidado usado no web) - aqui simplificado.
      await criarTarefaRapida({
        taskTemplateId: "placeholder-selecionar-do-catalogo",
        horario: new Date().toISOString(),
        assignedToId: "temp-user-id",
        pontos: Number(pontos) || 10,
      });
      navigation.goBack();
    } catch {
      Alert.alert("Não foi possível criar a tarefa. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.titulo}>Nova tarefa</Text>

      <Text style={styles.label}>Título</Text>
      <TextInput style={styles.input} value={titulo} onChangeText={setTitulo} placeholder="Ex: Arrumar a cama" />

      <Text style={styles.label}>Pontos</Text>
      <TextInput style={styles.input} value={pontos} onChangeText={setPontos} keyboardType="numeric" />

      <Pressable style={styles.botao} onPress={salvar} disabled={salvando}>
        <Text style={styles.botaoTexto}>{salvando ? "Salvando..." : "Adicionar tarefa"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF", padding: 20 },
  titulo: { fontSize: 18, fontWeight: "600", marginBottom: 20, color: "#1A1A18" },
  label: { fontSize: 13, fontWeight: "500", color: "#5F5E5A", marginBottom: 6 },
  input: {
    borderWidth: 0.5,
    borderColor: "#D3D1C7",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 16,
  },
  botao: { backgroundColor: "#1A1A18", borderRadius: 8, paddingVertical: 12, alignItems: "center", marginTop: 8 },
  botaoTexto: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
});
