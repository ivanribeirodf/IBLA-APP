import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NewPrayerRequestScreen } from "../screens/prayerRequests/NewPrayerRequestScreen";
import { PrayerRequestsListScreen } from "../screens/prayerRequests/PrayerRequestsListScreen";
import { colors } from "../theme";
import type { PrayerRequestsStackParamList } from "./types";

const Stack = createNativeStackNavigator<PrayerRequestsStackParamList>();

/** Stack da aba Orações: lista de pedidos → novo pedido. */
export function PrayerRequestsStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="PrayerRequestsList"
        component={PrayerRequestsListScreen}
        options={{ title: "Orações" }}
      />
      <Stack.Screen
        name="NewPrayerRequest"
        component={NewPrayerRequestScreen}
        options={{ title: "Novo pedido de oração" }}
      />
    </Stack.Navigator>
  );
}