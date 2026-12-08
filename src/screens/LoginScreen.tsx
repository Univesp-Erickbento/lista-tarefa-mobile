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
import { login } from "../api/tarefas";
import { getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export function LoginScreen({ navigation }: any) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !senha) {
      setErro("Informe e-mail e senha.");
      return;
    }

    setErro(null);
    setEntrando(true);
    try {
      const { token, user } = await login(email.trim(), senha);
      await signIn(token, user);
    } catch (err: any) {
      setErro(getApiErrorMessage(err, "E-mail ou senha inválidos."));
    } finally {
      setEntrando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.titulo}>Lista de tarefas</Text>
          <Text style={styles.subtitulo}>Entre com sua conta da família</Text>

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            placeholder="seu@email.com"
            aria-label="E-mail"
          />

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
            placeholder="••••••"
            aria-label="Senha"
          />

          {erro && <Text style={styles.erro}>{erro}</Text>}

          <Pressable
            style={[styles.botao, entrando && styles.botaoDesabilitado]}
            onPress={handleLogin}
            disabled={entrando}
          >
            <Text style={styles.botaoTexto}>{entrando ? "Entrando..." : "Entrar"}</Text>
          </Pressable>

          <Pressable style={styles.linkContainer} onPress={() => navigation.navigate("Cadastro")}>
            <Text style={styles.linkTexto}>Ainda não tem conta? Criar conta</Text>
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
