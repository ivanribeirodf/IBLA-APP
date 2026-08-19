import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { DonationCheckoutScreen } from "../screens/donations/DonationCheckoutScreen";
import { DonationHistoryScreen } from "../screens/donations/DonationHistoryScreen";
import { DonationsHomeScreen } from "../screens/donations/DonationsHomeScreen";
import { colors } from "../theme";
import type { DonationsStackParamList } from "./types";

const Stack = createNativeStackNavigator<DonationsStackParamList>();

/** Stack da aba Doações: escolher valor → checkout Pix, e o histórico. */
export function DonationsStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="DonationsHome"
        component={DonationsHomeScreen}
        options={{ title: "Doações" }}
      />
      <Stack.Screen
        name="DonationCheckout"
        component={DonationCheckoutScreen}
        options={{ title: "Pagamento Pix" }}
      />
      <Stack.Screen
        name="DonationHistory"
        component={DonationHistoryScreen}
        options={{ title: "Histórico de doações" }}
      />
    </Stack.Navigator>
  );
}