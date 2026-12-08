import { useCallback, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, Modal, TextInput, Switch, ScrollView, Alert, ActivityIndicator } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  adicionarMembroFamilia,
  buscarFamilia,
  criarRamoFamilia,
  editarFamilia,
  excluirFamilia,
  listarFamilia,
  listarFamilias,
  listarGrausParentesco,
  listarTodasFamilias,
  vincularRamoFamilia,
} from "../api/tarefas";
import { getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { User, GrauParentesco, Family } from "../types";

const CATEGORIA_LABEL: Record<string, string> = {
  DIRETO: "Parentesco direto",
  AFINIDADE: "Parentesco por afinidade",
  SOCIOAFETIVO: "Civil / socioafetivo",
};

export function FamilyScreen({ navigation }: any) {
  const { user } = useAuth();
  const isAdmin = user?.podeGerenciarTarefas ?? false;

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
  const [codigoRamo, setCodigoRamo] = useState("");
  const [abaRamo, setAbaRamo] = useState<"criar" | "vincular">("criar");
  const [salvando, setSalvando] = useState(false);
  const [salvandoRamo, setSalvandoRamo] = useState(false);
  const [vinculando, setVinculando] = useState(false);
  const [erroRamo, setErroRamo] = useState<string | null>(null);

  const [familiaEditando, setFamiliaEditando] = useState<Family | null>(null);
  const [nomeEdicao, setNomeEdicao] = useState("");
  const [enderecoEdicao, setEnderecoEdicao] = useState("");
  const [carregandoEdicao, setCarregandoEdicao] = useState(false);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [excluindoFamilia, setExcluindoFamilia] = useState(false);
  const [erroEdicao, setErroEdicao] = useState<string | null>(null);

  const carregarFamilias = useCallback(async () => {
    try {
      const lista = isAdmin ? await listarTodasFamilias() : await listarFamilias();
      setFamilias(lista);
    } catch {
      setFamilias([]);
    }
  }, [isAdmin]);

  useFocusEffect(useCallback(() => {
    listarFamilia().then(setMembros).catch(() => setMembros([]));
    listarGrausParentesco().then(setGraus).catch(() => setGraus([]));
    carregarFamilias();
  }, [carregarFamilias]));

  const grausPorCategoria = graus.reduce<Record<string, GrauParentesco[]>>((acc, grau) => {
    (acc[grau.categoria] ??= []).push(grau);
    return acc;
  }, {});

  function atribuir(assignedToId: string) {
    navigation.navigate("Hoje", { screen: "AdicionarTarefa", params: { assignedToId }, initial: false });
  }

  async function adicionar() {
    if (!nome.trim() || grauId == null) {
      Alert.alert("Preencha o nome e escolha o grau de parentesco.");
      return;
    }
    setSalvando(true);
    try {
      const novo = await adicionarMembroFamilia({
        nome,
        email: email || undefined,
        grauParentescoId: grauId,
        podeGerenciarTarefas: admin,
      });
      setMembros((atuais) => [...atuais, novo]);
      setModalAberto(false);
      setNome("");
      setEmail("");
      setGrauId(null);
      setAdmin(false);
    } catch (err: any) {
      Alert.alert(getApiErrorMessage(err, "Não foi possível adicionar."));
    } finally {
      setSalvando(false);
    }
  }

  async function criarRamo() {
    if (!nomeRamo.trim()) {
      setErroRamo("Informe o nome do ramo.");
      return;
    }

    setErroRamo(null);
    setSalvandoRamo(true);
    try {
      const ramo = await criarRamoFamilia({
        nome: nomeRamo.trim(),
        endereco: enderecoRamo.trim() || undefined,
      });
      await carregarFamilias();
      setNovoRamoAberto(false);
      setNomeRamo("");
      setEnderecoRamo("");
      setAbaRamo("criar");
      Alert.alert("Ramo criado", `Código ${ramo.codigoConvite}`);
    } catch (err: any) {
      setErroRamo(getApiErrorMessage(err, "Não foi possível criar o ramo."));
    } finally {
      setSalvandoRamo(false);
    }
  }

  async function vincularRamo() {
    const codigo = codigoRamo.trim().toUpperCase();
    if (!codigo) {
      setErroRamo("Informe o código da família.");
      return;
    }

    const familiaPai = familias.find((familia) => familia.tipo === "PRINCIPAL")
      ?? familias.find((familia) => !familia.parentFamilyId)
      ?? familias[0];

    if (!familiaPai) {
      setErroRamo("Não foi possível identificar a família principal.");
      return;
    }

    setErroRamo(null);
    setVinculando(true);
    try {
      await vincularRamoFamilia(familiaPai.id, codigo);
      await carregarFamilias();
      setNovoRamoAberto(false);
      setCodigoRamo("");
      setAbaRamo("criar");
      Alert.alert("Família vinculada", "O novo ramo foi vinculado com sucesso.");
    } catch (err: any) {
      setErroRamo(getApiErrorMessage(err, "Não foi possível vincular a família."));
    } finally {
      setVinculando(false);
    }
  }

  async function abrirEdicaoFamilia(familia: Family) {
    setFamiliaEditando(familia);
    setNomeEdicao(familia.nome);
    setEnderecoEdicao(familia.endereco ?? "");
    setErroEdicao(null);
    setCarregandoEdicao(true);

    try {
      const atual = await buscarFamilia(familia.id);
      setFamiliaEditando(atual);
      setNomeEdicao(atual.nome);
      setEnderecoEdicao(atual.endereco ?? "");
    } catch (err: any) {
      setErroEdicao(getApiErrorMessage(err, "Não foi possível carregar os dados da família."));
    } finally {
      setCarregandoEdicao(false);
    }
  }

  async function salvarEdicaoFamilia() {
    if (!familiaEditando) return;

    const nomeNormalizado = nomeEdicao.trim();
    if (!nomeNormalizado) {
      setErroEdicao("O nome não pode ficar vazio.");
      return;
    }

    setErroEdicao(null);
    setSalvandoEdicao(true);
    try {
      await editarFamilia(familiaEditando.id, {
        nome: nomeNormalizado,
        endereco: enderecoEdicao.trim(),
      });
      await carregarFamilias();
      setFamiliaEditando(null);
    } catch (err: any) {
      setErroEdicao(getApiErrorMessage(err, "Não foi possível salvar as alterações."));
    } finally {
      setSalvandoEdicao(false);
    }
  }

  function confirmarExclusaoFamilia() {
    if (!familiaEditando) return;
    Alert.alert(
      "Excluir ramo",
      `Deseja excluir "${familiaEditando.nome}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            setErroEdicao(null);
            setExcluindoFamilia(true);
            try {
              await excluirFamilia(familiaEditando.id);
              await carregarFamilias();
              setFamiliaEditando(null);
            } catch (err: any) {
              setErroEdicao(getApiErrorMessage(err, "Não foi possível excluir."));
            } finally {
              setExcluindoFamilia(false);
            }
          },
        },
      ]
    );
  }

  const ocupadoEdicao = carregandoEdicao || salvandoEdicao || excluindoFamilia;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.titulo}>Família</Text>
          <Text style={styles.subtitulo}>
            {membros.length} {membros.length === 1 ? "pessoa cadastrada" : "pessoas cadastradas"}
          </Text>
        </View>
        {isAdmin && (
          <Pressable style={styles.botaoNovo} onPress={() => setModalAberto(true)}>
            <Text style={styles.botaoNovoTexto}>+ Membro</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        data={membros}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8, paddingBottom: 180 }}
        ListEmptyComponent={<Text style={styles.vazio}>Nenhum membro cadastrado ainda.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>{item.nome.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.nome}>{item.nome}</Text>
              <Text style={styles.meta}>
                {item.grauParentesco} · {item.podeGerenciarTarefas ? "Administrador" : "Membro"}
              </Text>
              <Text style={styles.meta}>{item.email ?? "sem e-mail"}</Text>
            </View>
            {isAdmin && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Atribuir tarefa para ${item.nome}`}
                style={styles.botaoAtribuir}
                onPress={() => atribuir(item.id)}
              >
                <Text style={styles.botaoAtribuirTexto}>Atribuir</Text>
              </Pressable>
            )}
          </View>
        )}
        ListFooterComponent={
          <View style={styles.ramos}>
            <View style={styles.ramosHeader}>
              <Text style={styles.modalTitulo}>Famílias e ramos</Text>
              {isAdmin && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Abrir opções de novo ramo"
                  onPress={() => {
                    setAbaRamo("criar");
                    setErroRamo(null);
                    setNovoRamoAberto(true);
                  }}
                >
                  <Text style={styles.link}>+ Novo ramo</Text>
                </Pressable>
              )}
            </View>
            {familias.map((familia) => (
              <View key={familia.id} style={styles.ramo}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.nome}>{familia.nome}</Text>
                  <Text style={styles.meta}>
                    {familia.tipo === "PRINCIPAL" ? "Família principal" : "Ramo"}
                    {familia.endereco ? ` · ${familia.endereco}` : ""}
                  </Text>
                </View>
                <View style={styles.ramoAcoes}>
                  <Text style={styles.codigo}>{familia.codigoConvite}</Text>
                  {isAdmin && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Editar ${familia.nome}`}
                      style={styles.botaoEditarRamo}
                      onPress={() => abrirEdicaoFamilia(familia)}
                    >
                      <Text style={styles.botaoEditarRamoTexto}>Editar</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            ))}
          </View>
        }
      />

      <Modal visible={modalAberto} transparent animationType="slide" onRequestClose={() => setModalAberto(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <ScrollView>
              <Text style={styles.modalTitulo}>Adicionar membro da família</Text>
              <Text style={styles.label}>Nome completo</Text>
              <TextInput style={styles.input} value={nome} onChangeText={setNome} />
              <Text style={styles.label}>E-mail (opcional)</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <Text style={styles.label}>Grau de parentesco</Text>
              {Object.entries(grausPorCategoria).map(([categoria, itens]) => (
                <View key={categoria} style={{ marginBottom: 8 }}>
                  <Text style={styles.categoria}>{CATEGORIA_LABEL[categoria] ?? categoria}</Text>
                  <View style={styles.chips}>
                    {itens.map((grau) => (
                      <Pressable
                        key={grau.id}
                        onPress={() => setGrauId(grau.id)}
                        style={[styles.chip, grauId === grau.id && styles.chipAtivo]}
                      >
                        <Text style={[styles.chipTexto, grauId === grau.id && styles.chipTextoAtivo]}>
                          {grau.nome}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
              <View style={styles.linhaSwitch}>
                <Text style={styles.label}>Pode gerenciar tarefas (administrador)</Text>
                <Switch value={admin} onValueChange={setAdmin} />
              </View>
              <View style={styles.acoes}>
                <Pressable style={styles.botaoSec} onPress={() => setModalAberto(false)}>
                  <Text style={styles.botaoSecTexto}>Cancelar</Text>
                </Pressable>
                <Pressable style={styles.botaoPri} onPress={adicionar} disabled={salvando}>
                  <Text style={styles.botaoPriTexto}>{salvando ? "Salvando..." : "Adicionar"}</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={novoRamoAberto}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!salvandoRamo && !vinculando) setNovoRamoAberto(false);
        }}
      >
        <View style={styles.overlayCentro}>
          <View style={styles.modalCentro}>
            <Text style={styles.modalTitulo}>Novo ramo da família</Text>
            <View style={styles.abasRamo}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Criar novo ramo"
                style={[styles.abaRamo, abaRamo === "criar" && styles.abaRamoAtiva]}
                onPress={() => {
                  setAbaRamo("criar");
                  setErroRamo(null);
                }}
              >
                <Text style={[styles.abaRamoTexto, abaRamo === "criar" && styles.abaRamoTextoAtiva]}>
                  Criar novo ramo
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Vincular família existente"
                style={[styles.abaRamo, abaRamo === "vincular" && styles.abaRamoAtiva]}
                onPress={() => {
                  setAbaRamo("vincular");
                  setErroRamo(null);
                }}
              >
                <Text style={[styles.abaRamoTexto, abaRamo === "vincular" && styles.abaRamoTextoAtiva]}>
                  Vincular família existente
                </Text>
              </Pressable>
            </View>
            {abaRamo === "criar" ? (
              <>
                <Text style={styles.label}>Nome do ramo</Text>
                <TextInput
                  accessibilityLabel="Nome do ramo"
                  style={styles.input}
                  value={nomeRamo}
                  onChangeText={setNomeRamo}
                  placeholder="Ex.: Família do Pai"
                />
                <Text style={styles.label}>Endereço (opcional)</Text>
                <TextInput
                  accessibilityLabel="Endereço do ramo"
                  style={styles.input}
                  value={enderecoRamo}
                  onChangeText={setEnderecoRamo}
                />
              </>
            ) : (
              <>
                <Text style={styles.label}>Código da família</Text>
                <TextInput
                  accessibilityLabel="Código da família"
                  style={styles.input}
                  value={codigoRamo}
                  onChangeText={(texto) => setCodigoRamo(texto.toUpperCase())}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  placeholder="Ex.: FAM-8634C1A9"
                />
              </>
            )}
            {erroRamo && <Text style={styles.erroRamo}>{erroRamo}</Text>}
            <View style={styles.acoes}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancelar"
                style={styles.botaoSec}
                disabled={salvandoRamo || vinculando}
                onPress={() => {
                  setNovoRamoAberto(false);
                  setErroRamo(null);
                }}
              >
                <Text style={styles.botaoSecTexto}>Cancelar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={abaRamo === "criar" ? "Criar ramo" : "Vincular família"}
                style={[styles.botaoPri, (salvandoRamo || vinculando) && styles.botaoDesabilitado]}
                onPress={abaRamo === "criar" ? criarRamo : vincularRamo}
                disabled={salvandoRamo || vinculando}
              >
                {(salvandoRamo || vinculando) ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.botaoPriTexto}>
                    {abaRamo === "criar" ? "Criar ramo" : "Vincular família"}
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={familiaEditando !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!ocupadoEdicao) setFamiliaEditando(null);
        }}
      >
        <View style={styles.overlayCentro}>
          <View style={styles.modalCentro}>
            <View style={styles.modalHeaderLinha}>
              <Text style={styles.modalTitulo}>
                {familiaEditando?.tipo === "PRINCIPAL" ? "Editar família principal" : "Editar ramo"}
              </Text>
              {carregandoEdicao && <ActivityIndicator size="small" color="#1A1A18" />}
            </View>

            <Text style={styles.label}>Nome</Text>
            <TextInput
              accessibilityLabel="Nome da família ou ramo"
              style={styles.input}
              value={nomeEdicao}
              onChangeText={setNomeEdicao}
              maxLength={120}
              editable={!ocupadoEdicao}
            />

            <Text style={styles.label}>Endereço (opcional)</Text>
            <TextInput
              accessibilityLabel="Endereço da família ou ramo"
              style={styles.input}
              value={enderecoEdicao}
              onChangeText={setEnderecoEdicao}
              maxLength={255}
              placeholder="Rua, número, bairro"
              editable={!ocupadoEdicao}
            />

            {erroEdicao && <Text style={styles.erroRamo}>{erroEdicao}</Text>}

            <View style={styles.acoes}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancelar edição"
                style={styles.botaoSec}
                disabled={ocupadoEdicao}
                onPress={() => setFamiliaEditando(null)}
              >
                <Text style={styles.botaoSecTexto}>Cancelar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Salvar edição"
                style={[styles.botaoPri, ocupadoEdicao && styles.botaoDesabilitado]}
                disabled={ocupadoEdicao}
                onPress={salvarEdicaoFamilia}
              >
                {salvandoEdicao ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.botaoPriTexto}>Salvar</Text>
                )}
              </Pressable>
            </View>

            {familiaEditando?.tipo === "RAMO" && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Excluir ramo"
                style={[styles.botaoExcluir, ocupadoEdicao && styles.botaoDesabilitado]}
                disabled={ocupadoEdicao}
                onPress={confirmarExclusaoFamilia}
              >
                {excluindoFamilia ? (
                  <ActivityIndicator size="small" color="#A32D2D" />
                ) : (
                  <Text style={styles.botaoExcluirTexto}>Excluir ramo</Text>
                )}
              </Pressable>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F5F4F0", padding: 20 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  titulo: { fontSize: 18, fontWeight: "600", color: "#1A1A18" },
  subtitulo: { fontSize: 12, color: "#5F5E5A" },
  vazio: { fontSize: 13, color: "#5F5E5A", textAlign: "center", marginTop: 40 },
  botaoNovo: { backgroundColor: "#1A1A18", borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14 },
  botaoNovoTexto: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  card: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFFFFF", borderRadius: 12, borderWidth: 0.5, borderColor: "#E5E3DC", padding: 12 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#E6F1FB", alignItems: "center", justifyContent: "center" },
  avatarTexto: { fontSize: 14, fontWeight: "600", color: "#0C447C" },
  nome: { fontSize: 14, fontWeight: "500", color: "#1A1A18" },
  meta: { fontSize: 12, color: "#5F5E5A", marginTop: 2 },
  botaoAtribuir: { borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12 },
  botaoAtribuirTexto: { fontSize: 12, fontWeight: "600", color: "#1A1A18" },
  ramos: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 12, marginTop: 16, borderWidth: 0.5, borderColor: "#E5E3DC" },
  ramosHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  link: { color: "#1A1A18", fontSize: 12, fontWeight: "600" },
  ramo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderTopWidth: 0.5, borderTopColor: "#E5E3DC" },
  ramoAcoes: { flexDirection: "row", alignItems: "center", gap: 8 },
  codigo: { fontSize: 12, color: "#0C447C", backgroundColor: "#E6F1FB", paddingVertical: 5, paddingHorizontal: 8, borderRadius: 12 },
  botaoEditarRamo: { borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, paddingVertical: 5, paddingHorizontal: 10 },
  botaoEditarRamoTexto: { fontSize: 12, fontWeight: "600", color: "#1A1A18" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  overlayCentro: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 20 },
  modal: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: "90%" },
  modalCentro: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 20, maxHeight: "90%" },
  modalHeaderLinha: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  modalTitulo: { fontSize: 16, fontWeight: "600", color: "#1A1A18" },
  label: { fontSize: 13, fontWeight: "500", color: "#5F5E5A", marginTop: 10, marginBottom: 6 },
  input: { borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, padding: 10, fontSize: 14, color: "#1A1A18" },
  categoria: { fontSize: 12, fontWeight: "600", color: "#888780", marginBottom: 4 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12 },
  chipAtivo: { backgroundColor: "#1A1A18", borderColor: "#1A1A18" },
  chipTexto: { fontSize: 12, color: "#1A1A18" },
  chipTextoAtivo: { color: "#FFFFFF" },
  linhaSwitch: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  acoes: { flexDirection: "row", gap: 8, marginTop: 16 },
  botaoSec: { flex: 1, borderWidth: 0.5, borderColor: "#D3D1C7", borderRadius: 8, paddingVertical: 12, alignItems: "center" },
  botaoSecTexto: { fontSize: 14, color: "#1A1A18" },
  botaoPri: { flex: 1, backgroundColor: "#1A1A18", borderRadius: 8, paddingVertical: 12, alignItems: "center" },
  botaoPriTexto: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" },
  botaoExcluir: { marginTop: 12, borderWidth: 0.5, borderColor: "#E8B4B4", backgroundColor: "#FDF3F3", borderRadius: 8, paddingVertical: 10, alignItems: "center" },
  botaoExcluirTexto: { fontSize: 13, fontWeight: "600", color: "#A32D2D" },
  abasRamo: { flexDirection: "row", borderBottomWidth: 1, borderColor: "#E5E3DC", marginBottom: 16, marginTop: 12 },
  abaRamo: { flex: 1, paddingVertical: 12, alignItems: "center" },
  abaRamoAtiva: { borderBottomWidth: 2, borderColor: "#1A1A18" },
  abaRamoTexto: { fontSize: 14, color: "#5F5E5A", fontWeight: "500" },
  abaRamoTextoAtiva: { color: "#1A1A18", fontWeight: "600" },
  erroRamo: { fontSize: 12, color: "#D80000", marginTop: 8, textAlign: "center" },
  botaoDesabilitado: { opacity: 0.6 },
});
