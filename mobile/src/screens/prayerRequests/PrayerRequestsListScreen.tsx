import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useLayoutEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
} from "react-native";
import axios from "axios";
import { FeedbackState } from "../../components/FeedbackState";
import { PrayerRequestCard } from "../../components/PrayerRequestCard";
import { useAuth } from "../../contexts/AuthContext";
import { usePrayerRequests } from "../../hooks/usePrayerRequests";
import { usePrayForRequest } from "../../hooks/usePrayForRequest";
import { useUpdatePrayerRequestStatus } from "../../hooks/useUpdatePrayerRequestStatus";
import type { PrayerRequestsStackParamList } from "../../navigation/types";
import type { PrayerRequest } from "../../services/types";
import { colors, spacing } from "../../theme";

type Props = NativeStackScreenProps<PrayerRequestsStackParamList, "PrayerRequestsList">;

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) {
    return error.response.data.error.message as string;
  }
  return fallback;
}

export function PrayerRequestsListScreen({ navigation }: Props) {
  const { user } = useAuth();
  const podeMarcarComoRespondido = user?.papel === "ADMIN" || user?.papel === "LIDER";

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => navigation.navigate("NewPrayerRequest")} hitSlop={8}>
          <Ionicons name="add" size={26} color={colors.primary} />
        </Pressable>
      ),
    });
  }, [navigation]);

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePrayerRequests();

  const prayMutation = usePrayForRequest();
  const statusMutation = useUpdatePrayerRequestStatus();

  const prayerRequests = data?.pages.flatMap((page) => page.data) ?? [];

  function handlePray(id: string) {
    prayMutation.mutate(id, {
      onError: (error) =>
        Alert.alert("Erro", extractErrorMessage(error, "Não foi possível registrar sua oração.")),
    });
  }

  function handleMarkAsAnswered(id: string) {
    statusMutation.mutate(
      { id, status: "RESPONDIDO" },
      {
        onError: (error) =>
          Alert.alert(
            "Erro",
            extractErrorMessage(error, "Não foi possível marcar como respondido."),
          ),
      },
    );
  }

  if (isLoading) {
    return <FeedbackState variant="loading" title="Carregando pedidos de oração…" />;
  }

  if (isError) {
    return (
      <FeedbackState
        variant="error"
        title="Não foi possível carregar os pedidos."
        description="Verifique sua conexão e tente novamente."
        actionLabel="Tentar novamente"
        onAction={() => void refetch()}
      />
    );
  }

  return (
    <FlatList<PrayerRequest>
      style={styles.container}
      data={prayerRequests}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <PrayerRequestCard
          prayerRequest={item}
          onPray={() => handlePray(item.id)}
          isPraying={prayMutation.isPending && prayMutation.variables === item.id}
          onMarkAsAnswered={
            podeMarcarComoRespondido && item.status === "ABERTO"
              ? () => handleMarkAsAnswered(item.id)
              : undefined
          }
          isMarkingAsAnswered={
            statusMutation.isPending && statusMutation.variables?.id === item.id
          }
        />
      )}
      contentContainerStyle={[
        styles.listContent,
        prayerRequests.length === 0 && styles.emptyContainer,
      ]}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching && !isFetchingNextPage}
          onRefresh={() => void refetch()}
          tintColor={colors.primary}
        />
      }
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      }}
      ListEmptyComponent={
        <FeedbackState
          variant="empty"
          icon="hand-left-outline"
          title="Nenhum pedido de oração ainda."
          description="Toque em + para compartilhar o primeiro."
        />
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <ActivityIndicator style={styles.footerLoading} color={colors.primary} />
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingTop: spacing.md,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  footerLoading: {
    paddingVertical: spacing.lg,
  },
});