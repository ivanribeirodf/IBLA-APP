import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { FeedbackState } from "../../components/FeedbackState";
import { useAuth } from "../../contexts/AuthContext";
import { useMember } from "../../hooks/useMember";
import type { MembersStackParamList } from "../../navigation/types";
import { colors, radii, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<MembersStackParamList, "MemberDetail">;

const papelLabel: Record<string, string> = {
  ADMIN: "Administrador",
  LIDER: "Líder",
  MEMBRO: "Membro",
};

interface InfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={20} color={colors.textSecondary} />
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR");
}

export function MemberDetailScreen({ route, navigation }: Props) {
  const { memberId } = route.params;
  const { user } = useAuth();
  const { data: member, isLoading, isError, refetch } = useMember(memberId);

  if (isLoading) {
    return <FeedbackState variant="loading" title="Carregando perfil…" />;
  }

  if (isError || !member) {
    return (
      <FeedbackState
        variant="error"
        title="Não foi possível carregar este membro."
        actionLabel="Tentar novamente"
        onAction={() => void refetch()}
      />
    );
  }

  const isSelf = member.id === user?.id;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={36} color={colors.primary} />
        </View>
        <Text style={styles.nome}>{member.nome}</Text>
        <Text style={styles.papel}>{papelLabel[member.papel] ?? member.papel}</Text>
      </View>

      <View style={styles.info}>
        <InfoRow icon="mail-outline" label="E-mail" value={member.email} />
        {member.telefone ? (
          <InfoRow icon="call-outline" label="Celular" value={member.telefone} />
        ) : null}
        {member.ministerio ? (
          <InfoRow
            icon="hand-left-outline"
            label="Ministério"
            value={member.ministerio}
          />
        ) : null}
        {member.endereco ? (
          <InfoRow
            icon="location-outline"
            label="Endereço"
            value={member.endereco}
          />
        ) : null}
        {member.dataNascimento ? (
          <InfoRow
            icon="calendar-outline"
            label="Data de nascimento"
            value={formatDate(member.dataNascimento)}
          />
        ) : null}
      </View>

      {isSelf ? (
        <Button
          title="Editar perfil"
          onPress={() => navigation.navigate("EditProfile")}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.xl,
  },
  header: {
    alignItems: "center",
    gap: spacing.xs,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  nome: {
    fontSize: typography.title.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
    textAlign: "center",
  },
  papel: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
  info: {
    gap: spacing.lg,
  },
  infoRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  infoText: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: typography.body.fontSize,
    color: colors.text,
  },
});