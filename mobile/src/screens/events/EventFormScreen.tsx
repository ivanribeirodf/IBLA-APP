import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import axios from "axios";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { Button } from "../../components/Button";
import { DateTimeField } from "../../components/DateTimeField";
import { FeedbackState } from "../../components/FeedbackState";
import { Input } from "../../components/Input";
import { useEvent } from "../../hooks/useEvent";
import { useSaveEvent } from "../../hooks/useSaveEvent";
import type { EventsStackParamList } from "../../navigation/types";
import { colors, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<EventsStackParamList, "EventForm">;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) {
    return error.response.data.error.message as string;
  }
  return fallback;
}

// Um novo evento começa daqui a uma hora, com 2h de duração — só um ponto de
// partida razoável; o usuário ajusta os dois campos antes de salvar.
function defaultStartDate(): Date {
  const date = new Date();
  date.setMinutes(0, 0, 0);
  date.setHours(date.getHours() + 1);
  return date;
}

export function EventFormScreen({ route, navigation }: Props) {
  const eventId = route.params?.eventId;
  const isEditing = !!eventId;

  const { data: existingEvent, isLoading, isError, refetch } = useEvent(eventId);
  const { mutateAsync, isPending } = useSaveEvent(eventId);

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [local, setLocal] = useState("");
  const [imagemUrl, setImagemUrl] = useState("");
  const [dataInicio, setDataInicio] = useState(defaultStartDate);
  const [dataFim, setDataFim] = useState(() => {
    const date = defaultStartDate();
    date.setHours(date.getHours() + 2);
    return date;
  });
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (existingEvent) {
      setTitulo(existingEvent.titulo);
      setDescricao(existingEvent.descricao);
      setLocal(existingEvent.local);
      setImagemUrl(existingEvent.imagemUrl ?? "");
      setDataInicio(new Date(existingEvent.dataInicio));
      setDataFim(new Date(existingEvent.dataFim));
    }
  }, [existingEvent]);

  const canSubmit = !!titulo && !!descricao && !!local && dataFim >= dataInicio;

  async function handleSubmit() {
    setError(undefined);
    try {
      await mutateAsync({
        titulo,
        descricao,
        local,
        imagemUrl: imagemUrl || undefined,
        dataInicio: dataInicio.toISOString(),
        dataFim: dataFim.toISOString(),
      });
      navigation.goBack();
    } catch (err) {
      setError(extractErrorMessage(err, "Não foi possível salvar o evento."));
    }
  }

  if (isEditing && isLoading) {
    return <FeedbackState variant="loading" title="Carregando evento…" />;
  }

  if (isEditing && (isError || !existingEvent)) {
    return (
      <FeedbackState
        variant="error"
        title="Não foi possível carregar este evento."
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
      <Input label="Título" fieldType="text" value={titulo} onChangeText={setTitulo} />
      <Input
        label="Descrição"
        fieldType="text"
        value={descricao}
        onChangeText={setDescricao}
        multiline
      />
      <Input label="Local" fieldType="location" value={local} onChangeText={setLocal} />
      <Input
        label="URL da imagem (opcional)"
        fieldType="text"
        placeholder="https://..."
        value={imagemUrl}
        onChangeText={setImagemUrl}
        autoCapitalize="none"
      />

      <DateTimeField label="Início" value={dataInicio} onChange={setDataInicio} />
      <DateTimeField
        label="Fim"
        value={dataFim}
        onChange={setDataFim}
        minimumDate={dataInicio}
      />
      {dataFim < dataInicio ? (
        <Text style={styles.error}>O fim deve ser igual ou posterior ao início.</Text>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        title={isEditing ? "Salvar alterações" : "Criar evento"}
        onPress={() => void handleSubmit()}
        loading={isPending}
        disabled={!canSubmit}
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