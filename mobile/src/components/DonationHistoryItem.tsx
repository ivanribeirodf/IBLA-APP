import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { formatCurrency } from "../lib/formatCurrency";
import type { DonationStatus, DonationSummary } from "../services/types";
import { colors, spacing, typography } from "../theme";

interface DonationHistoryItemProps {
  donation: DonationSummary;
}

const statusInfo: Record<
  DonationStatus,
  { icon: keyof typeof Ionicons.glyphMap; color: string; label: string }
> = {
  PENDENTE: { icon: "time-outline", color: colors.textSecondary, label: "Pendente" },
  PAGO: { icon: "checkmark-circle", color: colors.primary, label: "Pago" },
  EXPIRADO: { icon: "close-circle", color: colors.accent, label: "Expirado" },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function DonationHistoryItem({ donation }: DonationHistoryItemProps) {
  const info = statusInfo[donation.status];

  return (
    <View style={styles.container}>
      <View style={styles.info}>
        <Text style={styles.valor}>{formatCurrency(donation.valor)}</Text>
        <Text style={styles.data}>{formatDate(donation.createdAt)}</Text>
      </View>
      <View style={styles.statusRow}>
        <Ionicons name={info.icon} size={16} color={info.color} />
        <Text style={[styles.statusLabel, { color: info.color }]}>{info.label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  info: {
    gap: 2,
  },
  valor: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
  },
  data: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  statusLabel: {
    fontSize: typography.caption.fontSize,
  },
});