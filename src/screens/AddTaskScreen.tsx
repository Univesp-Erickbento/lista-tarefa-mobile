import { useEffect, useState } from "react";
import { Text, TextInput, Pressable, StyleSheet, Alert, ScrollView } from "react-native";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { criarTarefaRapida, listarCatalogo, listarFamilia } from "../api/tarefas";
import type { TaskTemplate, User } from "../types";

function dois(n: number) { return String(n).padStart(2, "0"); }
function formatarDataHora(d: Date) {
  return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()} ${dois(d.getHours())}:${dois(d.getMinutes())}`;
}

export function AddTaskScreen({ navigation, route }: any) {
  const paramTemplateId: string | undefined = route?.params?.templateId;
  const paramAssignedToId: string | undefined = route?.params?.assignedToId;
  const [catalogo, setCatalogo] = useState<TaskTemplate[]>([]);
  const [familia, setFamilia] = useState<User[]>([]);
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [responsavelId, setResponsavelId] = useState<string | null>(null);
  const [horario, setHorario] = useState(new Date());
  const [pontos, setPontos] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    listarCatalogo().then(setCatalogo).catch(() => setCatalogo([]));
    listarFamilia().then(setFamilia).catch(() => setFamilia([]));
  }, []);

  useEffect(() => {
    if (paramTemplateId && catalogo.length) {
      const template = catalogo.find((item) => item.id === paramTemplateId);
      if (template) { setTemplateId(template.id); setPontos(String(template.pontosPadrao)); }
    }
  }, [paramTemplateId, catalogo]);

  useEffect(() => {
    if (paramAssignedToId) setResponsavelId(paramAssignedToId);
  }, [paramAssignedToId]);

  function escolherTemplate(template: TaskTemplate) {
    setTemplateId(template.id);
    setPontos(String(template.pontosPadrao));
  }

  function escolherDataHora() {
    DateTimePickerAndroid.open({
      value: horario,
      mode: "date",
      onChange: (evento, data) => {
        if (evento.type !== "set" || !data) return;
        DateTimePickerAndroid.open({
          value: data,
          mode: "time",
          is24Hour: true,
          onChange: (eventoHora, hora) => {
            if (eventoHora.type !== "set" || !hora) return;
            const novo = new Date(data);
            novo.setHours(hora.getHours(), hora.getMinutes(), 0, 0);
            setHorario(novo);
          },
        });
      },
    });
  }

  async function salvar() {
    if (!templateId || !responsavelId) {
      Alert.alert("Escolha a tarefa do catálogo e quem vai fazer.");
      return;
    }
    const valorPontos = Number(pontos);
    if (!valorPontos || valorPontos < 1) {
      Alert.alert("Informe os pontos (mínimo 1).");
      return;
    }
    setSalvando(true);
    try {
      const task = await criarTarefaRapida({ taskTemplateId: templateId, horario: horario.toISOString(), assignedToId: responsavelId, pontos: valorPontos });
      Alert.alert("Tarefa criada", `"${task.titulo}" atribuída a ${task.assignedTo.nome} para ${formatarDataHora(new Date(task.horario))}.`);
      navigation.navigate("HomeInicio");
    } catch (err: any) {
      Alert.alert(err?.response?.data?.mensagem ?? "Não foi possível criar a tarefa. Tente novamente.");
    } finally { setSalvando(false); }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.secao}>Tarefa do catálogo</Text>
      {catalogo.length === 0 && <Text style={styles.vazio}>Catálogo vazio — crie itens na aba Catálogo primeiro.</Text>}
      {catalogo.map((template) => (
        <Pressable key={template.id} onPress={() => escolherTemplate(template)} style={[styles.opcao, templateId === template.id && styles.opcaoAtiva]}>
          <Text style={styles.opcaoTitulo}>{template.tituloPadrao}</Text>
          <Text style={styles.opcaoMeta}>{template.pontosPadrao} pts padrão</Text>
        </Pressable>
      ))}

      <Text style={styles.secao}>Quem vai fazer</Text>
      {familia.map((usuario) => (
        <Pressable key={usuario.id} onPress={() => setResponsavelId(usuario.id)} style={[styles.opcao, responsavelId === usuario.id && styles.opcaoAtiva]}>
          <Text style={styles.opcaoTitulo}>{usuario.nome}</Text>
          <Text style={styles.opcaoMeta}>{usuario.grauParentesco}</Text>
        </Pressable>
      ))}

      <Text style={styles.secao}>Data e hora</Text>
      <Pressable style={styles.opcao} onPress={escolherDataHora}>
        <Text style={styles.opcaoTitulo}>{formatarDataHora(horario)}</Text>
        <Text style={styles.opcaoMeta}>Alterar</Text>
      </Pressable>

      <Text style={styles.secao}>Pontos (valor cheio da tarefa)</Text>
      <TextInput style={styles.input} value={pontos} onChangeText={setPontos} keyboardType="numeric" />

      <Pressable style={styles.botao} onPress={salvar} disabled={salvando}>
        <Text style={styles.botaoTexto}>{salvando ? "Salvando..." : "Adicionar tarefa"}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  secao: { fontSize: 13, fontWeight: "600", color: "#5F5E5A", marginTop: 16, marginBottom: 8 },
  vazio: { fontSize: 13, color: "#5F5E5A" },
  opcao: { borderWidth: 0.5, borderColor: "#E5E3DC", borderRadius: 10, padding: 12, marginBottom: 6, flexDirection: "row", justifyContent: "space-between" },
  opcaoAtiva: { borderWidth: 1.5, borderColor: "#1A1A18", backgroundColor: "#F5F4F0" },
  opcaoTitulo: { fontSize: 14, fontWeight: "500", color: "#1A1A18", flexShrink: 1 },
  opcaoMeta: { fontSize: 12, color: "#5F5E5A", marginLeft: 8 },
  input: { borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, padding: 12, fontSize: 14 },
  botao: { backgroundColor: "#1A1A18", borderRadius: 8, paddingVertical: 14, alignItems: "center", marginTop: 24 },
  botaoTexto: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
});
