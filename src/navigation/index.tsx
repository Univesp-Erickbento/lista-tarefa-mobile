import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HomeScreen } from "../screens/HomeScreen";
import { AddTaskScreen } from "../screens/AddTaskScreen";
import { RankingScreen } from "../screens/RankingScreen";
import { CatalogScreen } from "../screens/CatalogScreen";
import { FamilyScreen } from "../screens/FamilyScreen";

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();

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
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: "#1A1A18" }}>
        <Tab.Screen name="Hoje" component={HomeStackNavigator} />
        <Tab.Screen name="Catálogo" component={CatalogScreen} />
        <Tab.Screen name="Família" component={FamilyScreen} />
        <Tab.Screen name="Ranking" component={RankingScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
