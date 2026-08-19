import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import axios from "axios";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { Button } from "../../components/Button";
import { FeedbackState } from "../../components/FeedbackState";
import { Input } from "../../components/Input";
import { useAuth } from "../../contexts/AuthContext";
import { useMember } from "../../hooks/useMember";
import { useUpdateMember } from "../../hooks/useUpdateMember";
import type { MembersStackParamList } from "../../navigation/types";
import { colors, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<MembersStackParamList, "EditProfile">;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) {
    return error.response.data.error.message as string;
  }
  return fallback;
}

export function EditProfileScreen({ navigation }: Props) {
  const { user, updateUser } = useAuth();
  const memberId = user!.id;

  const { data: member, isLoading, isError, refetch } = useMember(memberId);
  const { mutateAsync, isPending } = useUpdateMember(memberId);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [ministerio, setMinisterio] = useState("");
  const [error, setError] = useState<string>();

  // Preenche o formulário assim que o perfil carrega — não dá pra fazer isso
  // no useState inicial porque `member` ainda não existe no primeiro render.
  useEffect(() => {
    if (member) {
      setNome(member.nome);
      setEmail(member.email);
      setTelefone(member.telefone ?? "");
      setEndereco(member.endereco ?? "");
      setMinisterio(member.ministerio ?? "");
    }
  }, [member]);

  async function handleSubmit() {
    setError(undefined);
    try {
      const updated = await mutateAsync({
        nome,
        email,
        telefone: telefone || undefined,
        endereco: endereco || undefined,
        ministerio: ministerio || undefined,
      });
      updateUser({
        id: updated.id,
        nome: updated.nome,
        email: updated.email,
        papel: updated.papel,
      });
      navigation.goBack();
    } catch (err) {
      setError(extractErrorMessage(err, "Não foi possível salvar as alterações."));
    }
  }

  if (isLoading) {
    return <FeedbackState variant="loading" title="Carregando perfil…" />;
  }

  if (isError || !member) {
    return (
      <FeedbackState
        variant="error"
        title="Não foi possível carregar seu perfil."
        actionLabel="Tentar novamente"
        onAction={() => void refetch()}
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Input label="Nome" fieldType="name" value={nome} onChangeText={setNome} />
      <Input label="E-mail" fieldType="email" value={email} onChangeText={setEmail} />
      <Input
        label="Celular"
        fieldType="phone"
        value={telefone}
        onChangeText={setTelefone}
      />
      <Input
        label="Endereço"
        fieldType="location"
        value={endereco}
        onChangeText={setEndereco}
      />
      <Input
        label="Ministério"
        fieldType="text"
        value={ministerio}
        onChangeText={setMinisterio}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        title="Salvar alterações"
        onPress={() => void handleSubmit()}
        loading={isPending}
        disabled={!nome || !email}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  error: {
    fontSize: typography.caption.fontSize,
    color: colors.accent,
    textAlign: "center",
  },
});