import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { RootNavigation } from "./src/navigation";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F4F0" }} edges={["top"]}>
        <StatusBar style="dark" />
        <AuthProvider>
          <RootNavigation />
        </AuthProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
