import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Alert, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { FeedbackState } from "../../components/FeedbackState";
import { useAuth } from "../../contexts/AuthContext";
import { useEvent } from "../../hooks/useEvent";
import type { EventsStackParamList } from "../../navigation/types";
import {
  addEventToDeviceCalendar,
  CalendarPermissionDeniedError,
} from "../../services/deviceCalendar";
import { colors, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<EventsStackParamList, "EventDetail">;

function formatPeriodo(dataInicio: string, dataFim: string): string {
  const inicio = new Date(dataInicio);
  const fim = new Date(dataFim);
  const data = inicio.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const horaInicio = inicio.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const horaFim = fim.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${data} · ${horaInicio} às ${horaFim}`;
}

export function EventDetailScreen({ route, navigation }: Props) {
  const { eventId } = route.params;
  const { user } = useAuth();
  const { data: event, isLoading, isError, refetch } = useEvent(eventId);
  const [isAddingToCalendar, setIsAddingToCalendar] = useState(false);

  if (isLoading) {
    return <FeedbackState variant="loading" title="Carregando evento…" />;
  }

  if (isError || !event) {
    return (
      <FeedbackState
        variant="error"
        title="Não foi possível carregar este evento."
        actionLabel="Tentar novamente"
        onAction={() => void refetch()}
      />
    );
  }

  const podeEditar =
    user?.papel === "ADMIN" || user?.papel === "LIDER" || event.criadoPorId === user?.id;

  async function handleAddToCalendar() {
    setIsAddingToCalendar(true);
    try {
      await addEventToDeviceCalendar(event!);
      Alert.alert("Pronto!", "Evento adicionado ao calendário do seu celular.");
    } catch (error) {
      if (error instanceof CalendarPermissionDeniedError) {
        Alert.alert(
          "Permissão necessária",
          "Autorize o acesso ao calendário nas configurações do celular para adicionar o evento.",
        );
      } else {
        Alert.alert("Erro", "Não foi possível adicionar o evento ao calendário.");
      }
    } finally {
      setIsAddingToCalendar(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {event.imagemUrl ? (
        <Image source={{ uri: event.imagemUrl }} style={styles.image} />
      ) : null}

      <View style={styles.content}>
        <Text style={styles.titulo}>{event.titulo}</Text>

        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.infoValue}>
            {formatPeriodo(event.dataInicio, event.dataFim)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.infoValue}>{event.local}</Text>
        </View>

        <Text style={styles.descricao}>{event.descricao}</Text>

        <Button
          title="Adicionar ao calendário"
          variant="secondary"
          onPress={() => void handleAddToCalendar()}
          loading={isAddingToCalendar}
        />

        {podeEditar ? (
          <Button
            title="Editar evento"
            onPress={() => navigation.navigate("EventForm", { eventId: event.id })}
          />
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  image: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: colors.surface,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  titulo: {
    fontSize: typography.title.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  infoValue: {
    flex: 1,
    fontSize: typography.body.fontSize,
    color: colors.text,
    textTransform: "capitalize",
  },
  descricao: {
    fontSize: typography.body.fontSize,
    color: colors.textSecondary,
    lineHeight: typography.body.lineHeight,
  },
});