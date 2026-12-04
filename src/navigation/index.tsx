import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { HomeScreen } from "../screens/HomeScreen";
import { AddTaskScreen } from "../screens/AddTaskScreen";
import { RankingScreen } from "../screens/RankingScreen";
import { CatalogScreen } from "../screens/CatalogScreen";
import { FamilyScreen } from "../screens/FamilyScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { RegisterScreen } from "../screens/RegisterScreen";

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Cadastro" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeInicio" component={HomeScreen} />
      <HomeStack.Screen
        name="AdicionarTarefa"
        component={AddTaskScreen}
        options={{ headerShown: true, title: "Nova tarefa", presentation: "modal" }}
      />
    </HomeStack.Navigator>
  );
}

export function RootNavigation() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#F5F4F0", alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#1A1A18" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: "#1A1A18" }}>
          <Tab.Screen name="Hoje" component={HomeStackNavigator} />
          <Tab.Screen name="Catálogo" component={CatalogScreen} />
          <Tab.Screen name="Família" component={FamilyScreen} />
          <Tab.Screen name="Ranking" component={RankingScreen} />
        </Tab.Navigator>
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
}
