import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors, spacing, typography } from "../theme";
import { Button } from "./Button";

interface FeedbackStateProps {
  variant: "loading" | "error" | "empty";
  title: string;
  description?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  /** Só faz sentido para "error" — ex.: "Tentar novamente". */
  actionLabel?: string;
  onAction?: () => void;
}

const iconByVariant: Record<FeedbackStateProps["variant"], keyof typeof Ionicons.glyphMap> = {
  loading: "hourglass-outline",
  error: "alert-circle-outline",
  empty: "file-tray-outline",
};

/** Estado visual padrão para loading, erro e lista vazia — usado nas telas
 * de listagem/detalhe pra não repetir o mesmo layout em cada uma. */
export function FeedbackState({
  variant,
  title,
  description,
  icon,
  actionLabel,
  onAction,
}: FeedbackStateProps) {
  return (
    <View style={styles.container}>
      {variant === "loading" ? (
        <ActivityIndicator color={colors.primary} size="large" />
      ) : (
        <Ionicons
          name={icon ?? iconByVariant[variant]}
          size={40}
          color={colors.textSecondary}
        />
      )}
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <Button title={actionLabel} variant="secondary" onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.sm,
  },
  title: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
    textAlign: "center",
  },
  description: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
    textAlign: "center",
  },
  action: {
    marginTop: spacing.sm,
    minWidth: 160,
  },
});