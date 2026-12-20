import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CreateFab } from '@/components/home/CreateFab';
import { DocumentActionSheet } from '@/components/home/DocumentActionSheet';
import { DocumentCard } from '@/components/home/DocumentCard';
import { TopActionBar } from '@/components/home/TopActionBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { useDocuments } from '@/context/DocumentsContext';
import { useAppTheme } from '@/theme';
import { Doc, SortOrder } from '@/types/document';

interface HomeDashboardShellProps {
  title: string;
  subtitle?: string;
  docs: Doc[];
  listHeader?: React.ReactNode;
  sectionTitle?: string;
  emptyTitle: string;
  emptySubtitle: string;
  emptyIcon?: React.ComponentProps<typeof Ionicons>['name'];
  searchPlaceholder?: string;
  showViewToggle?: boolean;
}

const SORT_LABELS: Record<SortOrder, string> = {
  'updated-desc': 'Newest',
  'updated-asc': 'Oldest',
  'title-asc': 'A–Z',
};

const NEXT_SORT: Record<SortOrder, SortOrder> = {
  'updated-desc': 'title-asc',
  'title-asc': 'updated-asc',
  'updated-asc': 'updated-desc',
};

export function HomeDashboardShell({
  title,
  subtitle,
  docs,
  listHeader,
  sectionTitle,
  emptyTitle,
  emptySubtitle,
  emptyIcon = 'document-text-outline',
  searchPlaceholder,
  showViewToggle = true,
}: HomeDashboardShellProps) {
  const { colors, radii } = useAppTheme();
  const {
    isLoading,
    searchQuery,
    setSearchQuery,
    sortOrder,
    setSortOrder,
    viewMode,
    openTemplateModal,
    refreshDocuments,
    renameDocument,
    togglePinDocument,
    duplicateDocument,
    deleteDocument,
  } = useDocuments();
  const router = useRouter();

  const [selectedDoc, setSelectedDoc] = useState<Doc | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleOpenDoc = (doc: Doc) => {
    router.push(`/editor/${doc.id}`);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshDocuments();
    } finally {
      setRefreshing(false);
    }
  };

  const cycleSort = () => {
    setSortOrder(NEXT_SORT[sortOrder]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopActionBar title={title} subtitle={subtitle} showViewToggle={showViewToggle} />

      <View style={[styles.searchContainer, { borderBottomColor: colors.borderSubtle }]}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={searchPlaceholder}
          rightAccessory={
            <Pressable
              onPress={cycleSort}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Sort order: ${SORT_LABELS[sortOrder]}. Tap to change.`}
              style={({ pressed }) => [
                styles.sortPill,
                {
                  backgroundColor: colors.primarySoft,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}>
              <Ionicons name="swap-vertical" size={13} color={colors.primaryText} />
              <Text style={[styles.sortText, { color: colors.primaryText }]}>
                {SORT_LABELS[sortOrder]}
              </Text>
            </Pressable>
          }
        />
      </View>

      {isLoading && docs.length === 0 ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          key={viewMode}
          data={docs}
          keyExtractor={(item) => item.id}
          numColumns={viewMode === 'grid' ? 2 : 1}
          columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListHeaderComponent={
            <View style={styles.headerStack}>
              {listHeader}
              {sectionTitle ? (
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    {sectionTitle}
                  </Text>
                  <Text style={[styles.countText, { color: colors.textTertiary }]}>
                    {docs.length} {docs.length === 1 ? 'item' : 'items'}
                  </Text>
                </View>
              ) : null}
            </View>
          }
          renderItem={({ item }) => (
            <View style={viewMode === 'grid' ? styles.gridItem : styles.listItem}>
              <DocumentCard
                doc={item}
                viewMode={viewMode}
                onPress={handleOpenDoc}
                onMorePress={setSelectedDoc}
              />
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={searchQuery.trim() ? 'search-outline' : emptyIcon}
              title={searchQuery.trim() ? 'No matching documents' : emptyTitle}
              subtitle={
                searchQuery.trim()
                  ? `No documents match "${searchQuery.trim()}". Try another search term or clear filters.`
                  : emptySubtitle
              }
              actionLabel={searchQuery.trim() ? undefined : 'New Document'}
              onActionPress={searchQuery.trim() ? undefined : openTemplateModal}
            />
          }
        />
      )}

      <CreateFab onPress={openTemplateModal} />

      <DocumentActionSheet
        doc={selectedDoc}
        onClose={() => setSelectedDoc(null)}
        onOpen={handleOpenDoc}
        onRename={renameDocument}
        onTogglePin={togglePinDocument}
        onDuplicate={duplicateDocument}
        onDelete={deleteDocument}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  sortText: {
    fontSize: 12,
    fontWeight: '600',
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingTop: 6,
    paddingBottom: 96,
    gap: 10,
  },
  headerStack: {
    gap: 16,
    marginBottom: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  countText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  listItem: {
    paddingHorizontal: 16,
  },
  gridRow: {
    paddingHorizontal: 16,
    gap: 10,
  },
  gridItem: {
    flex: 1,
  },
});
