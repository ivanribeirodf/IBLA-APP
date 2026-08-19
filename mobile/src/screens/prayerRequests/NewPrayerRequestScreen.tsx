import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import axios from "axios";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { useCreatePrayerRequest } from "../../hooks/useCreatePrayerRequest";
import type { PrayerRequestsStackParamList } from "../../navigation/types";
import { colors, radii, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<PrayerRequestsStackParamList, "NewPrayerRequest">;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) {
    return error.response.data.error.message as string;
  }
  return fallback;
}

export function NewPrayerRequestScreen({ navigation }: Props) {
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [anonimo, setAnonimo] = useState(false);
  const [error, setError] = useState<string>();
  const { mutateAsync, isPending } = useCreatePrayerRequest();

  async function handleSubmit() {
    setError(undefined);
    try {
      await mutateAsync({ titulo, descricao, anonimo });
      navigation.goBack();
    } catch (err) {
      setError(extractErrorMessage(err, "Não foi possível enviar seu pedido."));
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Input label="Título" fieldType="text" value={titulo} onChangeText={setTitulo} />
      <Input
        label="Seu pedido"
        fieldType="text"
        value={descricao}
        onChangeText={setDescricao}
        multiline
      />

      <Pressable style={styles.anonimoRow} onPress={() => setAnonimo((value) => !value)}>
        <View style={[styles.checkbox, anonimo && styles.checkboxChecked]}>
          {anonimo ? <Ionicons name="checkmark" size={14} color={colors.background} /> : null}
        </View>
        <View style={styles.anonimoText}>
          <Text style={styles.anonimoLabel}>Enviar como anônimo</Text>
          <Text style={styles.anonimoDescription}>
            Seu nome não aparecerá para ninguém, nem para os administradores.
          </Text>
        </View>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        title="Enviar pedido"
        onPress={() => void handleSubmit()}
        loading={isPending}
        disabled={!titulo || !descricao}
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
  anonimoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  anonimoText: {
    flex: 1,
    gap: 2,
  },
  anonimoLabel: {
    fontSize: typography.body.fontSize,
    color: colors.text,
  },
  anonimoDescription: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
  },
  error: {
    fontSize: typography.caption.fontSize,
    color: colors.accent,
    textAlign: "center",
  },
});