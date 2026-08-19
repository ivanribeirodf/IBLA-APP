import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FeedbackState } from "../../components/FeedbackState";
import { Input } from "../../components/Input";
import { MemberListItem } from "../../components/MemberListItem";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useMembers } from "../../hooks/useMembers";
import type { MembersStackParamList } from "../../navigation/types";
import type { Member } from "../../services/types";
import { colors, spacing, typography } from "../../theme";

type Props = NativeStackScreenProps<MembersStackParamList, "MembersList">;

export function MembersListScreen({ navigation }: Props) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMembers(debouncedSearch);

  const members = data?.pages.flatMap((page) => page.data) ?? [];

  function renderContent() {
    if (isLoading) {
      return <FeedbackState variant="loading" title="Carregando membros…" />;
    }

    if (isError) {
      return (
        <FeedbackState
          variant="error"
          title="Não foi possível carregar os membros."
          description="Verifique sua conexão e tente novamente."
          actionLabel="Tentar novamente"
          onAction={() => void refetch()}
        />
      );
    }

    return (
      <FlatList<Member>
        data={members}
        keyExtractor={(member) => member.id}
        renderItem={({ item }) => (
          <MemberListItem
            member={item}
            onPress={() =>
              navigation.navigate("MemberDetail", { memberId: item.id })
            }
          />
        )}
        contentContainerStyle={members.length === 0 && styles.emptyContainer}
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
            icon="people-outline"
            title={
              debouncedSearch
                ? "Nenhum membro encontrado."
                : "Nenhum membro cadastrado ainda."
            }
            description={
              debouncedSearch ? "Tente buscar por outro nome." : undefined
            }
          />
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator
              style={styles.footerLoading}
              color={colors.primary}
            />
          ) : null
        }
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Membros</Text>
        <Input
          fieldType="search"
          placeholder="Buscar por nome"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />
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
  separator: {
    height: 1,
    backgroundColor: colors.surface,
    marginLeft: spacing.lg + 44 + spacing.md,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  footerLoading: {
    paddingVertical: spacing.lg,
  },
});