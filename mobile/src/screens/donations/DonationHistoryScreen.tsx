import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { DonationHistoryItem } from "../../components/DonationHistoryItem";
import { FeedbackState } from "../../components/FeedbackState";
import { useMyDonations } from "../../hooks/useMyDonations";
import type { DonationSummary } from "../../services/types";
import { colors, spacing } from "../../theme";

export function DonationHistoryScreen() {
  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMyDonations();

  const donations = data?.pages.flatMap((page) => page.data) ?? [];

  if (isLoading) {
    return <FeedbackState variant="loading" title="Carregando histórico…" />;
  }

  if (isError) {
    return (
      <FeedbackState
        variant="error"
        title="Não foi possível carregar seu histórico."
        actionLabel="Tentar novamente"
        onAction={() => void refetch()}
      />
    );
  }

  return (
    <FlatList<DonationSummary>
      style={styles.container}
      data={donations}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <DonationHistoryItem donation={item} />}
      contentContainerStyle={[
        styles.listContent,
        donations.length === 0 && styles.emptyContainer,
      ]}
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
          icon="heart-outline"
          title="Nenhuma doação ainda."
          description="Suas doações via Pix aparecerão aqui."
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
    paddingVertical: spacing.md,
  },
  separator: {
    height: 1,
    backgroundColor: colors.surface,
    marginLeft: spacing.lg,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  footerLoading: {
    paddingVertical: spacing.lg,
  },
});