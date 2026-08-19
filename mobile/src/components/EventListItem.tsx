import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Event } from "../services/types";
import { colors, radii, spacing, typography } from "../theme";

interface EventListItemProps {
  event: Event;
  onPress: () => void;
}

function formatDayMonth(iso: string): { dia: string; mes: string } {
  const date = new Date(iso);
  return {
    dia: date.toLocaleDateString("pt-BR", { day: "2-digit" }),
    mes: date.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
  };
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function EventListItem({ event, onPress }: EventListItemProps) {
  const { dia, mes } = formatDayMonth(event.dataInicio);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <View style={styles.dateBadge}>
        <Text style={styles.dateDay}>{dia}</Text>
        <Text style={styles.dateMonth}>{mes}</Text>
      </View>

      {event.imagemUrl ? (
        <Image source={{ uri: event.imagemUrl }} style={styles.thumbnail} />
      ) : null}

      <View style={styles.info}>
        <Text style={styles.titulo} numberOfLines={1}>
          {event.titulo}
        </Text>
        <Text style={styles.subtitulo} numberOfLines={1}>
          {formatTime(event.dataInicio)} · {event.local}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  pressed: {
    opacity: 0.7,
  },
  dateBadge: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  dateDay: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.primary,
  },
  dateMonth: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
    textTransform: "uppercase",
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  titulo: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
  },
  subtitulo: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
});