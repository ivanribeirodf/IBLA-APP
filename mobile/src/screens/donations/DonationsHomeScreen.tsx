import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import axios from "axios";
import { useLayoutEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { useCreateDonation } from "../../hooks/useCreateDonation";
import type { DonationsStackParamList } from "../../navigation/types";
import { colors, radii, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<DonationsStackParamList, "DonationsHome">;

const valoresRapidos = [20, 50, 100, 200];

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) {
    return error.response.data.error.message as string;
  }
  return fallback;
}

export function DonationsHomeScreen({ navigation }: Props) {
  const [valorSelecionado, setValorSelecionado] = useState<number>();
  const [valorPersonalizado, setValorPersonalizado] = useState("");
  const [error, setError] = useState<string>();
  const { mutateAsync, isPending } = useCreateDonation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => navigation.navigate("DonationHistory")} hitSlop={8}>
          <Ionicons name="time-outline" size={24} color={colors.primary} />
        </Pressable>
      ),
    });
  }, [navigation]);

  // Valor personalizado tem prioridade se preenchido; senão, o chip escolhido.
  const valorDigitado = Number(valorPersonalizado.replace(",", "."));
  const valor = valorPersonalizado ? valorDigitado : valorSelecionado;
  const canSubmit = !!valor && valor > 0;

  async function handleGerarPix() {
    if (!valor) return;
    setError(undefined);
    try {
      const donation = await mutateAsync(valor);
      navigation.navigate("DonationCheckout", { donation });
    } catch (err) {
      setError(extractErrorMessage(err, "Não foi possível gerar a cobrança Pix."));
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fazer uma doação</Text>
      <Text style={styles.subtitle}>Escolha um valor para gerar a cobrança via Pix.</Text>

      <View style={styles.chips}>
        {valoresRapidos.map((valorRapido) => {
          const selected = valorSelecionado === valorRapido && !valorPersonalizado;
          return (
            <Pressable
              key={valorRapido}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => {
                setValorSelecionado(valorRapido);
                setValorPersonalizado("");
              }}
            >
              <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
                R$ {valorRapido}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Input
        label="Ou digite outro valor"
        fieldType="currency"
        placeholder="0,00"
        keyboardType="decimal-pad"
        value={valorPersonalizado}
        onChangeText={(text) => {
          setValorPersonalizado(text);
          setValorSelecionado(undefined);
        }}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        title="Gerar Pix"
        onPress={() => void handleGerarPix()}
        loading={isPending}
        disabled={!canSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontSize: typography.title.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.body.fontSize,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  chipLabel: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.primary,
  },
  chipLabelSelected: {
    color: colors.background,
  },
  error: {
    fontSize: typography.caption.fontSize,
    color: colors.accent,
    textAlign: "center",
  },
});