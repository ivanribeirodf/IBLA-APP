import { StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { useAuth } from "../contexts/AuthContext";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { colors, spacing, typography } from "../theme";

const papelLabel: Record<string, string> = {
  ADMIN: "Administrador",
  LIDER: "Líder",
  MEMBRO: "Membro",
};

export function ProfileScreen() {
  const { signOut } = useAuth();
  const { data: user } = useCurrentUser();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.nome}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {user ? (
          <Text style={styles.role}>{papelLabel[user.papel] ?? user.papel}</Text>
        ) : null}
      </View>

      <Button title="Sair" variant="secondary" onPress={() => void signOut()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    justifyContent: "space-between",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  name: {
    fontSize: typography.title.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
  },
  email: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.textSecondary,
  },
  role: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.primary,
  },
});
