import { useCallback, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, Modal, TextInput, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { criarTemplateNoCatalogo, estatisticasDoTemplate, listarCatalogo } from "../api/tarefas";
import type { TaskTemplate, TemplateUserStats } from "../types";

export function CatalogScreen({ navigation }: any) {
  const [templates, setTemplates] = useState<TaskTemplate[]>([]);
  const [expandido, setExpandido] = useState<string | null>(null);
  const [stats, setStats] = useState<Record<string, TemplateUserStats[]>>({});
  const [modalAberto, setModalAberto] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState("");
  const [pontos, setPontos] = useState("10");
  const [salvando, setSalvando] = useState(false);

  useFocusEffect(useCallback(() => { listarCatalogo().then(setTemplates).catch(() => setTemplates([])); }, []));

  async function alternar(id: string) {
    if (expandido === id) { setExpandido(null); return; }
    setExpandido(id);
    if (!stats[id]) {
      try { const dados = await estatisticasDoTemplate(id); setStats((prev) => ({ ...prev, [id]: dados })); } catch { setStats((prev) => ({ ...prev, [id]: [] })); }
    }
  }

  function atribuir(templateId: string) {
    navigation.navigate("Hoje", { screen: "AdicionarTarefa", params: { templateId }, initial: false });
  }

  async function criar() {
    if (!titulo.trim()) { Alert.alert("Preencha o título."); return; }
    setSalvando(true);
    try {
      const novo = await criarTemplateNoCatalogo({ tituloPadrao: titulo, descricaoPadrao: descricao || undefined, categoria: categoria || undefined, pontosPadrao: Number(pontos) || 1 });
      setTemplates((prev) => [...prev, novo]);
      setModalAberto(false); setTitulo(""); setDescricao(""); setCategoria(""); setPontos("10");
    } catch (err: any) { Alert.alert(err?.response?.data?.mensagem ?? "Não foi possível criar."); }
    finally { setSalvando(false); }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}><View style={{ flex: 1 }}><Text style={styles.titulo}>Catálogo de tarefas</Text><Text style={styles.subtitulo}>Tipos de tarefa padronizados da família</Text></View><Pressable style={styles.botaoNovo} onPress={() => setModalAberto(true)}><Text style={styles.botaoNovoTexto}>+ Nova</Text></Pressable></View>
      <FlatList data={templates} keyExtractor={(item) => item.id} contentContainerStyle={{ gap: 8 }} ListEmptyComponent={<Text style={styles.vazio}>Catálogo vazio — toque em "+ Nova" para começar.</Text>} renderItem={({ item }) => {
        const aberto = expandido === item.id;
        const lista = stats[item.id] ?? [];
        return <View style={styles.card}><Pressable onPress={() => alternar(item.id)} style={styles.cardTopo}><View style={{ flex: 1 }}><Text style={styles.cardTitulo}>{item.tituloPadrao}</Text><Text style={styles.cardMeta}>{item.categoria ?? "Sem categoria"} · {item.pontosPadrao} pts padrão</Text></View><Text style={styles.seta}>{aberto ? "▲" : "▼"}</Text></Pressable><Pressable style={styles.botaoAtribuir} onPress={() => atribuir(item.id)}><Text style={styles.botaoAtribuirTexto}>Atribuir tarefa</Text></Pressable>{aberto && <View style={{ marginTop: 10, gap: 6 }}>{lista.map((stat) => <View key={stat.userId} style={styles.stat}><Text style={styles.statNome}>{stat.userNome}</Text><Text style={styles.statMeta}>{stat.vezesExecutada} execuções · {stat.pontosAcumulados} pts · ⭐ {stat.mediaAvaliacao.toFixed(1)}</Text></View>)}{lista.length === 0 && <Text style={styles.cardMeta}>Ninguém executou essa tarefa ainda.</Text>}</View>}</View>;
      }} />
      <Modal visible={modalAberto} transparent animationType="fade" onRequestClose={() => setModalAberto(false)}><View style={styles.overlay}><View style={styles.modal}><Text style={styles.modalTitulo}>Nova tarefa no catálogo</Text><Text style={styles.label}>Título</Text><TextInput style={styles.input} value={titulo} onChangeText={setTitulo} placeholder="Ex: Arrumar a cama" /><Text style={styles.label}>Descrição (opcional)</Text><TextInput style={styles.input} value={descricao} onChangeText={setDescricao} /><Text style={styles.label}>Categoria (opcional)</Text><TextInput style={styles.input} value={categoria} onChangeText={setCategoria} placeholder="Casa, Estudo..." /><Text style={styles.label}>Pontos padrão</Text><TextInput style={styles.input} value={pontos} onChangeText={setPontos} keyboardType="numeric" /><View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}><Pressable style={styles.botaoSec} onPress={() => setModalAberto(false)}><Text style={styles.botaoSecTexto}>Cancelar</Text></Pressable><Pressable style={styles.botaoPri} onPress={criar} disabled={salvando}><Text style={styles.botaoPriTexto}>{salvando ? "Criando..." : "Criar"}</Text></Pressable></View></View></View></Modal>
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: "#F5F4F0", padding: 20 }, header: { flexDirection: "row", alignItems: "center", marginBottom: 16, gap: 12 }, titulo: { fontSize: 18, fontWeight: "600", color: "#1A1A18" }, subtitulo: { fontSize: 12, color: "#5F5E5A" }, botaoNovo: { backgroundColor: "#1A1A18", borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14 }, botaoNovoTexto: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" }, vazio: { fontSize: 13, color: "#5F5E5A", textAlign: "center", marginTop: 40 }, card: { backgroundColor: "#FFFFFF", borderRadius: 12, borderWidth: 0.5, borderColor: "#E5E3DC", padding: 14 }, cardTopo: { flexDirection: "row", alignItems: "center", gap: 10 }, cardTitulo: { fontSize: 15, fontWeight: "500", color: "#1A1A18" }, cardMeta: { fontSize: 12, color: "#5F5E5A", marginTop: 2 }, seta: { fontSize: 14, color: "#888780" }, botaoAtribuir: { alignSelf: "flex-start", borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, paddingVertical: 5, paddingHorizontal: 12, marginTop: 10 }, botaoAtribuirTexto: { fontSize: 12, fontWeight: "600", color: "#1A1A18" }, stat: { backgroundColor: "#F5F4F0", borderRadius: 8, padding: 10 }, statNome: { fontSize: 13, fontWeight: "500", color: "#1A1A18" }, statMeta: { fontSize: 12, color: "#5F5E5A" }, overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 20 }, modal: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 20 }, modalTitulo: { fontSize: 16, fontWeight: "600", marginBottom: 8, color: "#1A1A18" }, label: { fontSize: 13, fontWeight: "500", color: "#5F5E5A", marginTop: 10, marginBottom: 6 }, input: { borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, padding: 10, fontSize: 14 }, botaoSec: { flex: 1, borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, paddingVertical: 12, alignItems: "center" }, botaoSecTexto: { fontSize: 14, color: "#1A1A18" }, botaoPri: { flex: 1, backgroundColor: "#1A1A18", borderRadius: 8, paddingVertical: 12, alignItems: "center" }, botaoPriTexto: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" } });