import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { DonationsScreen } from "../screens/DonationsScreen";
import { EventsScreen } from "../screens/EventsScreen";
import { MembersScreen } from "../screens/MembersScreen";
import { PrayerRequestsScreen } from "../screens/PrayerRequestsScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { colors } from "../theme";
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
      <Tab.Screen name="Members" component={MembersScreen} />
      <Tab.Screen name="Events" component={EventsScreen} />
      <Tab.Screen name="Donations" component={DonationsScreen} />
      <Tab.Screen name="PrayerRequests" component={PrayerRequestsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
