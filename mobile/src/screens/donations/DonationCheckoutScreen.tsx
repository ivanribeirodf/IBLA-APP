import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useDonationStatus } from "../../hooks/useDonationStatus";
import { formatCurrency } from "../../lib/formatCurrency";
import type { DonationsStackParamList } from "../../navigation/types";
import { colors, radii, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<DonationsStackParamList, "DonationCheckout">;

const statusInfo = {
  PENDENTE: {
    icon: "time-outline" as const,
    color: colors.textSecondary,
    label: "Aguardando pagamento",
  },
  PAGO: {
    icon: "checkmark-circle" as const,
    color: colors.primary,
    label: "Pagamento confirmado!",
  },
  EXPIRADO: {
    icon: "close-circle" as const,
    color: colors.accent,
    label: "Cobrança expirada",
  },
};

export function DonationCheckoutScreen({ route }: Props) {
  const { donation } = route.params;
  const [copiado, setCopiado] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const { data: status, isFetching, refetch } = useDonationStatus(
    donation.id,
    donation.status,
  );

  const info = statusInfo[status];

  async function handleCopiar() {
    await Clipboard.setStringAsync(donation.pixCopiaECola);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  // Não usa `isFetching` direto no RefreshControl: ele também fica true
  // durante o polling automático em segundo plano, o que faria o indicador
  // nativo de pull-to-refresh piscar sozinho a cada 5s sem o usuário puxar.
  async function handleManualRefresh() {
    setIsManualRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsManualRefreshing(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isManualRefreshing}
          onRefresh={() => void handleManualRefresh()}
          tintColor={colors.primary}
        />
      }
    >
      <View style={styles.statusRow}>
        {status === "PENDENTE" && isFetching ? (
          <ActivityIndicator color={info.color} />
        ) : (
          <Ionicons name={info.icon} size={22} color={info.color} />
        )}
        <Text style={[styles.statusLabel, { color: info.color }]}>{info.label}</Text>
      </View>

      <Text style={styles.valor}>{formatCurrency(donation.valor)}</Text>

      {status !== "EXPIRADO" ? (
        <>
          <Image
            source={{ uri: `data:image/png;base64,${donation.pixQrCode}` }}
            style={styles.qrCode}
            resizeMode="contain"
          />

          <Text style={styles.instrucao}>
            Escaneie o QR code com o app do seu banco, ou copie o código abaixo.
          </Text>

          <View style={styles.codeBox}>
            <Text style={styles.code} numberOfLines={3}>
              {donation.pixCopiaECola}
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [styles.copyButton, pressed && styles.pressed]}
            onPress={() => void handleCopiar()}
          >
            <Ionicons
              name={copiado ? "checkmark" : "copy-outline"}
              size={18}
              color={colors.background}
            />
            <Text style={styles.copyButtonText}>
              {copiado ? "Copiado!" : "Copiar código"}
            </Text>
          </Pressable>

          {status === "PENDENTE" ? (
            <Text style={styles.hint}>
              Assim que o pagamento for confirmado, esta tela atualiza sozinha.
            </Text>
          ) : null}
        </>
      ) : (
        <Text style={styles.hint}>
          Essa cobrança não é mais válida. Volte e gere um novo Pix.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    alignItems: "center",
    gap: spacing.md,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  statusLabel: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
  },
  valor: {
    fontSize: 32,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
  },
  qrCode: {
    width: 240,
    height: 240,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    marginTop: spacing.sm,
  },
  instrucao: {
    fontSize: typography.body.fontSize,
    color: colors.textSecondary,
    textAlign: "center",
  },
  codeBox: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  code: {
    fontSize: typography.caption.fontSize,
    color: colors.text,
    fontFamily: "monospace",
  },
  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  pressed: {
    opacity: 0.85,
  },
  copyButtonText: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.background,
  },
  hint: {
    fontSize: typography.caption.fontSize,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.sm,
  },
});