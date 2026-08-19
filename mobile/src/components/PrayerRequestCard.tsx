import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import type { PrayerRequest } from "../services/types";
import { colors, radii, spacing, typography } from "../theme";

interface PrayerRequestCardProps {
  prayerRequest: PrayerRequest;
  onPray: () => void;
  isPraying: boolean;
  /** Só passado quando o usuário logado é admin/líder e o pedido está aberto. */
  onMarkAsAnswered?: () => void;
  isMarkingAsAnswered: boolean;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function PrayerRequestCard({
  prayerRequest,
  onPray,
  isPraying,
  onMarkAsAnswered,
  isMarkingAsAnswered,
}: PrayerRequestCardProps) {
  const respondido = prayerRequest.status === "RESPONDIDO";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo} numberOfLines={2}>
          {prayerRequest.titulo}
        </Text>
        {respondido ? (
          <View style={styles.badge}>
            <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
            <Text style={styles.badgeText}>Respondido</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.autor}>
        {prayerRequest.autor ? prayerRequest.autor.nome : "Anônimo"} ·{" "}
        {formatDate(prayerRequest.createdAt)}
      </Text>

      <Text style={styles.descricao}>{prayerRequest.descricao}</Text>

      <View style={styles.actions}>
        <Pressable
          onPress={onPray}
          disabled={prayerRequest.jaOrei || isPraying}
          style={({ pressed }) => [
            styles.prayButton,
            prayerRequest.jaOrei && styles.prayButtonDone,
            pressed && !prayerRequest.jaOrei && styles.pressed,
          ]}
        >
          {isPraying ? (
            <ActivityIndicator
              size="small"
              color={prayerRequest.jaOrei ? colors.background : colors.primary}
            />
          ) : (
            <Ionicons
              name={prayerRequest.jaOrei ? "checkmark" : "hand-left-outline"}
              size={16}
              color={prayerRequest.jaOrei ? colors.background : colors.primary}
            />
          )}
          <Text
            style={[styles.prayButtonText, prayerRequest.jaOrei && styles.prayButtonTextDone]}
          >
            {prayerRequest.jaOrei ? "Você orou" : "Orar por isso"} ·{" "}
            {prayerRequest.prayingCount}
          </Text>
        </Pressable>

        {onMarkAsAnswered ? (
          <Pressable
            onPress={onMarkAsAnswered}
            disabled={isMarkingAsAnswered}
            style={({ pressed }) => [styles.answeredButton, pressed && styles.pressed]}
          >
            {isMarkingAsAnswered ? (
              <ActivityIndicator size="small" color={colors.textSecondary} />
            ) : (
              <Text style={styles.answeredButtonText}>Marcar como respondido</Text>
            )}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  titulo: {
    flex: 1,
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  badgeText: {
    fontSize: typography.caption.fontSize,
    color: colors.primary,
  },
  autor: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
  descricao: {
    fontSize: typography.body.fontSize,
    color: colors.text,
    lineHeight: typography.body.lineHeight,
    marginTop: spacing.xs,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  prayButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  prayButtonDone: {
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  prayButtonText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.primary,
  },
  prayButtonTextDone: {
    color: colors.background,
  },
  answeredButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  answeredButtonText: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
    textDecorationLine: "underline",
  },
});
