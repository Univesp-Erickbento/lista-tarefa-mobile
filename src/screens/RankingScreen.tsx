import { useCallback, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { meuRanking } from "../api/tarefas";
import type { RankingEntry } from "../types";

export function RankingScreen() {
  const [entradas, setEntradas] = useState<RankingEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      meuRanking("semana").then(setEntradas).catch(() => setEntradas([]));
    }, [])
  );

  return (
    <View style={styles.screen}>
      <Text style={styles.titulo}>Ranking da semana</Text>
      <FlatList
        data={entradas}
        keyExtractor={(item) => item.user.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.posicao}>{item.posicao}º</Text>
            <Text style={styles.nome}>{item.user.nome}</Text>
            <Text style={styles.pontos}>{item.pontosSemana} pts</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF", padding: 20 },
  titulo: { fontSize: 18, fontWeight: "600", marginBottom: 16, color: "#1A1A18" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E5E3DC",
  },
  posicao: { width: 32, fontSize: 14, fontWeight: "600", color: "#888780" },
  nome: { flex: 1, fontSize: 14, color: "#1A1A18" },
  pontos: { fontSize: 14, fontWeight: "600", color: "#1A1A18" },
});
