import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ProfileScreen } from "../screens/ProfileScreen";
import { colors } from "../theme";
import { DonationsStackNavigator } from "./DonationsStackNavigator";
import { EventsStackNavigator } from "./EventsStackNavigator";
import { MembersStackNavigator } from "./MembersStackNavigator";
import { PrayerRequestsStackNavigator } from "./PrayerRequestsStackNavigator";
import type { MainTabParamList } from "./types";

const Tab = createBottomTabNavigator<MainTabParamList>();

const iconByRoute: Record<keyof MainTabParamList, keyof typeof Ionicons.glyphMap> = {
  Members: "people-outline",
  Events: "calendar-outline",
  Donations: "heart-outline",
  PrayerRequests: "hand-left-outline",
  Profile: "person-outline",
};

const labelByRoute: Record<keyof MainTabParamList, string> = {
  Members: "Membros",
  Events: "Eventos",
  Donations: "Doações",
  PrayerRequests: "Orações",
  Profile: "Perfil",
};

/** As 5 abas principais do app, exibidas quando há um usuário logado. */
export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.surface },
        tabBarLabel: labelByRoute[route.name],
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={iconByRoute[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Members" component={MembersStackNavigator} />
      <Tab.Screen name="Events" component={EventsStackNavigator} />
      <Tab.Screen name="Donations" component={DonationsStackNavigator} />
      <Tab.Screen name="PrayerRequests" component={PrayerRequestsStackNavigator} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
