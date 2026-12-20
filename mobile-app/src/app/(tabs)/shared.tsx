import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { HomeDashboardShell } from '@/components/home/HomeDashboardShell';
import { useDocuments } from '@/context/DocumentsContext';
import { useAppTheme } from '@/theme';
import { filterAndSortDocs } from '@/utils/docHelpers';

type PermissionFilter = 'all' | 'edit' | 'view';

const PERMISSION_FILTERS: { key: PermissionFilter; label: string }[] = [
  { key: 'all', label: 'All Shared' },
  { key: 'edit', label: 'Can Edit' },
  { key: 'view', label: 'View Only' },
];

export default function SharedScreen() {
  const { docs, searchQuery, sortOrder } = useDocuments();
  const { colors, radii } = useAppTheme();
  const [permissionFilter, setPermissionFilter] = useState<PermissionFilter>('all');

  const sharedDocs = useMemo(
    () =>
      filterAndSortDocs(docs, {
        query: searchQuery,
        sortOrder,
        onlyShared: true,
        sharedPermission: permissionFilter,
      }),
    [docs, searchQuery, sortOrder, permissionFilter]
  );

  const filterBar = (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterRow}>
      {PERMISSION_FILTERS.map((item) => {
        const isActive = permissionFilter === item.key;
        return (
          <Pressable
            key={item.key}
            onPress={() => setPermissionFilter(item.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: isActive ? colors.chipActiveBackground : colors.chipBackground,
                borderRadius: radii.pill,
                opacity: pressed ? 0.8 : 1,
              },
            ]}>
            <Text
              style={[
                styles.chipText,
                { color: isActive ? colors.chipActiveText : colors.chipText },
              ]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  return (
    <HomeDashboardShell
      title="Shared with Me"
      subtitle="Collaborations & reviews"
      docs={sharedDocs}
      listHeader={filterBar}
      sectionTitle="Shared Documents"
      emptyTitle="No shared documents"
      emptySubtitle="Documents shared with you by teammates will appear here for quick access."
      emptyIcon="people-outline"
      searchPlaceholder="Search shared docs or authors…"
    />
  );
}

const styles = StyleSheet.create({
  filterRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
