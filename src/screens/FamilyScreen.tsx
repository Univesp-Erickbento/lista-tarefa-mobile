import { useCallback, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, Modal, TextInput, Switch, ScrollView, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { adicionarMembroFamilia, listarFamilia, listarGrausParentesco, listarFamilias, criarRamoFamilia } from "../api/tarefas";
import type { User, GrauParentesco, Family } from "../types";

const CATEGORIA_LABEL: Record<string, string> = { DIRETO: "Parentesco direto", AFINIDADE: "Parentesco por afinidade", SOCIOAFETIVO: "Civil / socioafetivo" };

export function FamilyScreen({ navigation }: any) {
  const [membros, setMembros] = useState<User[]>([]);
  const [graus, setGraus] = useState<GrauParentesco[]>([]);
  const [familias, setFamilias] = useState<Family[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [novoRamoAberto, setNovoRamoAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [grauId, setGrauId] = useState<number | null>(null);
  const [admin, setAdmin] = useState(false);
  const [nomeRamo, setNomeRamo] = useState("");
  const [enderecoRamo, setEnderecoRamo] = useState("");
  const [salvando, setSalvando] = useState(false);

  useFocusEffect(useCallback(() => {
    listarFamilia().then(setMembros).catch(() => setMembros([]));
    listarGrausParentesco().then(setGraus).catch(() => setGraus([]));
    listarFamilias().then(setFamilias).catch(() => setFamilias([]));
  }, []));

  const grausPorCategoria = graus.reduce<Record<string, GrauParentesco[]>>((acc, grau) => { (acc[grau.categoria] ??= []).push(grau); return acc; }, {});

  function atribuir(assignedToId: string) { navigation.navigate("Hoje", { screen: "AdicionarTarefa", params: { assignedToId }, initial: false }); }

  async function adicionar() {
    if (!nome.trim() || grauId == null) { Alert.alert("Preencha o nome e escolha o grau de parentesco."); return; }
    setSalvando(true);
    try {
      const novo = await adicionarMembroFamilia({ nome, email: email || undefined, grauParentescoId: grauId, podeGerenciarTarefas: admin });
      setMembros((atuais) => [...atuais, novo]); setModalAberto(false); setNome(""); setEmail(""); setGrauId(null); setAdmin(false);
    } catch (err: any) { Alert.alert(err?.response?.data?.mensagem ?? "Não foi possível adicionar."); }
    finally { setSalvando(false); }
  }

  async function criarRamo() {
    if (!nomeRamo.trim()) return;
    try {
      const ramo = await criarRamoFamilia({ nome: nomeRamo.trim(), endereco: enderecoRamo.trim() || undefined });
      setFamilias((atuais) => [...atuais, ramo]); setNovoRamoAberto(false); setNomeRamo(""); setEnderecoRamo("");
      Alert.alert("Ramo criado", `Código ${ramo.codigoConvite}`);
    } catch (err: any) { Alert.alert(err?.response?.data?.mensagem ?? "Não foi possível criar o ramo."); }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}><View><Text style={styles.titulo}>Família</Text><Text style={styles.subtitulo}>{membros.length} {membros.length === 1 ? "pessoa cadastrada" : "pessoas cadastradas"}</Text></View><Pressable style={styles.botaoNovo} onPress={() => setModalAberto(true)}><Text style={styles.botaoNovoTexto}>+ Membro</Text></Pressable></View>
      <FlatList data={membros} keyExtractor={(item) => item.id} contentContainerStyle={{ gap: 8, paddingBottom: 180 }} ListEmptyComponent={<Text style={styles.vazio}>Nenhum membro cadastrado ainda.</Text>} renderItem={({ item }) => <View style={styles.card}><View style={styles.avatar}><Text style={styles.avatarTexto}>{item.nome.charAt(0).toUpperCase()}</Text></View><View style={{ flex: 1 }}><Text style={styles.nome}>{item.nome}</Text><Text style={styles.meta}>{item.grauParentesco} · {item.podeGerenciarTarefas ? "Administrador" : "Membro"}</Text><Text style={styles.meta}>{item.email ?? "sem e-mail"}</Text></View><Pressable style={styles.botaoAtribuir} onPress={() => atribuir(item.id)}><Text style={styles.botaoAtribuirTexto}>Atribuir</Text></Pressable></View>} ListFooterComponent={familias.length > 0 ? <View style={styles.ramos}><View style={styles.ramosHeader}><Text style={styles.modalTitulo}>Famílias e ramos</Text><Pressable onPress={() => setNovoRamoAberto(true)}><Text style={styles.link}>+ Novo ramo</Text></Pressable></View>{familias.map((familia) => <View key={familia.id} style={styles.ramo}><View><Text style={styles.nome}>{familia.nome}</Text><Text style={styles.meta}>{familia.tipo === "PRINCIPAL" ? "Família principal" : "Ramo"}{familia.endereco ? ` · ${familia.endereco}` : ""}</Text></View><Text style={styles.codigo}>{familia.codigoConvite}</Text></View>)}</View> : null} />
      <Modal visible={modalAberto} transparent animationType="slide" onRequestClose={() => setModalAberto(false)}><View style={styles.overlay}><View style={styles.modal}><ScrollView><Text style={styles.modalTitulo}>Adicionar membro da família</Text><Text style={styles.label}>Nome completo</Text><TextInput style={styles.input} value={nome} onChangeText={setNome} /><Text style={styles.label}>E-mail (opcional)</Text><TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" /><Text style={styles.label}>Grau de parentesco</Text>{Object.entries(grausPorCategoria).map(([categoria, itens]) => <View key={categoria} style={{ marginBottom: 8 }}><Text style={styles.categoria}>{CATEGORIA_LABEL[categoria] ?? categoria}</Text><View style={styles.chips}>{itens.map((grau) => <Pressable key={grau.id} onPress={() => setGrauId(grau.id)} style={[styles.chip, grauId === grau.id && styles.chipAtivo]}><Text style={[styles.chipTexto, grauId === grau.id && styles.chipTextoAtivo]}>{grau.nome}</Text></Pressable>)}</View></View>)}<View style={styles.linhaSwitch}><Text style={styles.label}>Pode gerenciar tarefas (administrador)</Text><Switch value={admin} onValueChange={setAdmin} /></View><View style={styles.acoes}><Pressable style={styles.botaoSec} onPress={() => setModalAberto(false)}><Text style={styles.botaoSecTexto}>Cancelar</Text></Pressable><Pressable style={styles.botaoPri} onPress={adicionar} disabled={salvando}><Text style={styles.botaoPriTexto}>{salvando ? "Salvando..." : "Adicionar"}</Text></Pressable></View></ScrollView></View></View></Modal>
      <Modal visible={novoRamoAberto} transparent animationType="fade" onRequestClose={() => setNovoRamoAberto(false)}><View style={styles.overlayCentro}><View style={styles.modal}><Text style={styles.modalTitulo}>Novo ramo da família</Text><Text style={styles.label}>Nome do ramo</Text><TextInput style={styles.input} value={nomeRamo} onChangeText={setNomeRamo} placeholder="Ex.: Família do Pai" /><Text style={styles.label}>Endereço (opcional)</Text><TextInput style={styles.input} value={enderecoRamo} onChangeText={setEnderecoRamo} /><View style={styles.acoes}><Pressable style={styles.botaoSec} onPress={() => setNovoRamoAberto(false)}><Text style={styles.botaoSecTexto}>Cancelar</Text></Pressable><Pressable style={styles.botaoPri} onPress={criarRamo}><Text style={styles.botaoPriTexto}>Criar ramo</Text></Pressable></View></View></View></Modal>
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: "#F5F4F0", padding: 20 }, header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }, titulo: { fontSize: 18, fontWeight: "600", color: "#1A1A18" }, subtitulo: { fontSize: 12, color: "#5F5E5A" }, vazio: { fontSize: 13, color: "#5F5E5A", textAlign: "center", marginTop: 40 }, botaoNovo: { backgroundColor: "#1A1A18", borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14 }, botaoNovoTexto: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" }, card: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFFFFF", borderRadius: 12, borderWidth: 0.5, borderColor: "#E5E3DC", padding: 12 }, avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#E6F1FB", alignItems: "center", justifyContent: "center" }, avatarTexto: { fontSize: 14, fontWeight: "600", color: "#0C447C" }, nome: { fontSize: 14, fontWeight: "500", color: "#1A1A18" }, meta: { fontSize: 12, color: "#5F5E5A", marginTop: 2 }, botaoAtribuir: { borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12 }, botaoAtribuirTexto: { fontSize: 12, fontWeight: "600", color: "#1A1A18" }, ramos: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 12, marginTop: 16, borderWidth: 0.5, borderColor: "#E5E3DC" }, ramosHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }, link: { color: "#1A1A18", fontSize: 12, fontWeight: "600" }, ramo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderTopWidth: 0.5, borderTopColor: "#E5E3DC" }, codigo: { fontSize: 12, color: "#0C447C", backgroundColor: "#E6F1FB", padding: 6, borderRadius: 12 }, overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" }, overlayCentro: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 20 }, modal: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: "90%" }, modalTitulo: { fontSize: 16, fontWeight: "600", color: "#1A1A18" }, label: { fontSize: 13, fontWeight: "500", color: "#5F5E5A", marginTop: 10, marginBottom: 6 }, input: { borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, padding: 10, fontSize: 14 }, categoria: { fontSize: 12, fontWeight: "600", color: "#888780", marginBottom: 4 }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 }, chip: { borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12 }, chipAtivo: { backgroundColor: "#1A1A18", borderColor: "#1A1A18" }, chipTexto: { fontSize: 12, color: "#1A1A18" }, chipTextoAtivo: { color: "#FFFFFF" }, linhaSwitch: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 }, acoes: { flexDirection: "row", gap: 8, marginTop: 16 }, botaoSec: { flex: 1, borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, paddingVertical: 12, alignItems: "center" }, botaoSecTexto: { fontSize: 14, color: "#1A1A18" }, botaoPri: { flex: 1, backgroundColor: "#1A1A18", borderRadius: 8, paddingVertical: 12, alignItems: "center" }, botaoPriTexto: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" } });