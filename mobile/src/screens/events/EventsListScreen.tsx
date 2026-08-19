import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useLayoutEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { EventListItem } from "../../components/EventListItem";
import { FeedbackState } from "../../components/FeedbackState";
import { useAuth } from "../../contexts/AuthContext";
import { useEvents } from "../../hooks/useEvents";
import type { EventsStackParamList } from "../../navigation/types";
import type { EventsPeriodo } from "../../services/events";
import type { Event } from "../../services/types";
import { colors, radii, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<EventsStackParamList, "EventsList">;

const periodos: { value: EventsPeriodo; label: string }[] = [
  { value: "futuros", label: "Futuros" },
  { value: "passados", label: "Passados" },
];

export function EventsListScreen({ navigation }: Props) {
  const { user } = useAuth();
  const podeCriar = user?.papel === "ADMIN" || user?.papel === "LIDER";
  const [periodo, setPeriodo] = useState<EventsPeriodo>("futuros");

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: podeCriar
        ? () => (
            <Pressable
              onPress={() => navigation.navigate("EventForm", undefined)}
              hitSlop={8}
            >
              <Ionicons name="add" size={26} color={colors.primary} />
            </Pressable>
          )
        : undefined,
    });
  }, [navigation, podeCriar]);

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useEvents(periodo);

  const events = data?.pages.flatMap((page) => page.data) ?? [];

  function renderContent() {
    if (isLoading) {
      return <FeedbackState variant="loading" title="Carregando eventos…" />;
    }

    if (isError) {
      return (
        <FeedbackState
          variant="error"
          title="Não foi possível carregar os eventos."
          description="Verifique sua conexão e tente novamente."
          actionLabel="Tentar novamente"
          onAction={() => void refetch()}
        />
      );
    }

    return (
      <FlatList<Event>
        data={events}
        keyExtractor={(event) => event.id}
        renderItem={({ item }) => (
          <EventListItem
            event={item}
            onPress={() => navigation.navigate("EventDetail", { eventId: item.id })}
          />
        )}
        contentContainerStyle={events.length === 0 && styles.emptyContainer}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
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
            icon="calendar-outline"
            title={
              periodo === "futuros"
                ? "Nenhum evento futuro por enquanto."
                : "Nenhum evento passado ainda."
            }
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Eventos</Text>
        <View style={styles.segmented}>
          {periodos.map((option) => {
            const selected = option.value === periodo;
            return (
              <Pressable
                key={option.value}
                onPress={() => setPeriodo(option.value)}
                style={[styles.segment, selected && styles.segmentSelected]}
              >
                <Text style={[styles.segmentLabel, selected && styles.segmentLabelSelected]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {renderContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontSize: typography.title.fontSize,
    fontWeight: typography.title.fontWeight,
    color: colors.text,
  },
  segmented: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    alignItems: "center",
  },
  segmentSelected: {
    backgroundColor: colors.primary,
  },
  segmentLabel: {
    fontSize: typography.body.fontSize,
    color: colors.textSecondary,
  },
  segmentLabelSelected: {
    color: colors.background,
    fontWeight: typography.title.fontWeight,
  },
  separator: {
    height: 1,
    backgroundColor: colors.surface,
    marginLeft: spacing.lg + 48 + spacing.md,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  footerLoading: {
    paddingVertical: spacing.lg,
  },
});