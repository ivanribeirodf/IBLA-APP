import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { usePushNotifications } from "../hooks/usePushNotifications";
import { colors } from "../theme";
import { AuthStackNavigator } from "./AuthStackNavigator";
import { MainTabNavigator } from "./MainTabNavigator";

/**
 * Alterna entre a stack de autenticação e as abas principais conforme o
 * estado de login em `AuthContext`.
 */
export function RootNavigator() {
  const { user, isLoading } = useAuth();

  // Registra o push token e cuida de navegação por toque em notificação —
  // fica aqui (raiz, dentro do NavigationContainer) e não no AuthContext
  // porque precisa da `navigationRef` já montada.
  usePushNotifications();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return user ? <MainTabNavigator /> : <AuthStackNavigator />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
});
