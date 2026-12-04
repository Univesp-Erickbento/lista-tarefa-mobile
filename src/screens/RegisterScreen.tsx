import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { cadastrar } from "../api/tarefas";
import { useAuth } from "../context/AuthContext";

export function RegisterScreen({ navigation }: any) {
  const { signIn } = useAuth();
  const [nomeFamilia, setNomeFamilia] = useState("");
  const [endereco, setEndereco] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function handleRegister() {
    if (!nomeFamilia.trim() || !nome.trim() || !email.trim() || !senha) {
      setErro("Preencha os campos obrigatórios.");
      return;
    }
    if (senha !== confirmacao) {
      setErro("As senhas não coincidem.");
      return;
    }
    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    setErro(null);
    setEnviando(true);
    try {
      const { token, user } = await cadastrar(
        nome.trim(),
        email.trim(),
        senha,
        nomeFamilia.trim(),
        endereco.trim() || undefined
      );
      await signIn(token, user);
    } catch (err: any) {
      setErro(err?.response?.data?.mensagem ?? "Não foi possível criar a conta. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.titulo}>Criar sua família</Text>
          <Text style={styles.subtitulo}>
            Você será o primeiro administrador — depois pode convidar o resto da família.
          </Text>

          <Text style={styles.label}>Nome da família</Text>
          <TextInput
            style={styles.input}
            value={nomeFamilia}
            onChangeText={setNomeFamilia}
            placeholder="Ex.: Família Bento"
          />

          <Text style={styles.label}>Endereço (opcional)</Text>
          <TextInput
            style={styles.input}
            value={endereco}
            onChangeText={setEndereco}
            placeholder="Rua, número, bairro"
          />

          <Text style={styles.label}>Seu nome</Text>
          <TextInput style={styles.input} value={nome} onChangeText={setNome} />

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            placeholder="seu@email.com"
          />

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            placeholder="Mínimo 6 caracteres"
          />

          <Text style={styles.label}>Confirmar senha</Text>
          <TextInput
            style={styles.input}
            value={confirmacao}
            onChangeText={setConfirmacao}
            secureTextEntry
          />

          {erro && <Text style={styles.erro}>{erro}</Text>}

          <Pressable
            style={[styles.botao, enviando && styles.botaoDesabilitado]}
            onPress={handleRegister}
            disabled={enviando}
          >
            <Text style={styles.botaoTexto}>{enviando ? "Criando..." : "Criar conta"}</Text>
          </Pressable>

          <Pressable style={styles.linkContainer} onPress={() => navigation.goBack()}>
            <Text style={styles.linkTexto}>Já tem conta? Entrar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F5F4F0" },
  container: { flexGrow: 1, justifyContent: "center", padding: 20 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#E5E3DC",
    padding: 20,
  },
  titulo: { fontSize: 22, fontWeight: "600", color: "#1A1A18" },
  subtitulo: { fontSize: 13, color: "#5F5E5A", marginTop: 4, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "500", color: "#5F5E5A", marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 0.5,
    borderColor: "#D3D1C7",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: "#1A1A18",
    backgroundColor: "#FFFFFF",
  },
  erro: { fontSize: 13, color: "#A32D2D", marginTop: 12 },
  botao: {
    backgroundColor: "#1A1A18",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 20,
  },
  botaoDesabilitado: { opacity: 0.6 },
  botaoTexto: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
  linkContainer: { marginTop: 16, alignItems: "center" },
  linkTexto: { fontSize: 13, fontWeight: "500", color: "#1A1A18" },
});
