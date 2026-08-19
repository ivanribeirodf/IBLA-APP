import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Member } from "../services/types";
import { colors, radii, spacing, typography } from "../theme";

interface MemberListItemProps {
  member: Member;
  onPress: () => void;
}

/** Iniciais do nome (até 2 letras) para o avatar quando não há foto. */
function getInitials(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  const iniciais = partes.length > 1 ? [partes[0], partes[partes.length - 1]] : partes;
  return iniciais.map((parte) => parte[0]?.toUpperCase() ?? "").join("");
}

export function MemberListItem({ member, onPress }: MemberListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{getInitials(member.nome)}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.nome} numberOfLines={1}>
          {member.nome}
        </Text>
        <Text style={styles.subtitulo} numberOfLines={1}>
          {member.ministerio ?? "Membro"}
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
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
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.primary,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nome: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
  },
  subtitulo: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
});