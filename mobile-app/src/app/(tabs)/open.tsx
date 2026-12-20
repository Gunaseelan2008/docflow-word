import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HomeDashboardShell } from '@/components/home/HomeDashboardShell';
import { useDocuments } from '@/context/DocumentsContext';
import { useAppTheme } from '@/theme';
import { DocSource } from '@/types/document';
import { filterAndSortDocs } from '@/utils/docHelpers';

type LocationFilter = 'all' | DocSource;

interface LocationOption {
  key: LocationFilter;
  label: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}

const LOCATIONS: LocationOption[] = [
  {
    key: 'all',
    label: 'All Locations',
    subtitle: 'Everything synced',
    icon: 'albums-outline',
  },
  {
    key: 'device',
    label: 'On This Device',
    subtitle: 'Offline local storage',
    icon: 'phone-portrait-outline',
  },
  {
    key: 'shared',
    label: 'Shared Workspace',
    subtitle: 'Team collaborations',
    icon: 'people-outline',
  },
  {
    key: 'cloud',
    label: 'Cloud Drive',
    subtitle: 'Synced folders',
    icon: 'cloud-outline',
  },
];

export default function OpenScreen() {
  const { docs, searchQuery, sortOrder, openTemplateModal } = useDocuments();
  const { colors, radii, shadows } = useAppTheme();
  const [selectedSource, setSelectedSource] = useState<LocationFilter>('all');

  const counts = useMemo(
    () => ({
      all: docs.length,
      device: docs.filter((d) => d.source === 'device').length,
      shared: docs.filter((d) => d.source === 'shared').length,
      cloud: docs.filter((d) => d.source === 'cloud').length,
    }),
    [docs]
  );

  const filteredDocs = useMemo(
    () =>
      filterAndSortDocs(docs, {
        query: searchQuery,
        sortOrder,
        sourceFilter: selectedSource,
      }),
    [docs, searchQuery, sortOrder, selectedSource]
  );

  const locationHeader = (
    <View style={styles.locationsSection}>
      <View style={styles.locationsHeader}>
        <Text style={[styles.locationsTitle, { color: colors.text }]}>Browse Locations</Text>
        <Pressable
          onPress={openTemplateModal}
          hitSlop={8}
          accessibilityRole="button"
          style={({ pressed }) => [styles.templateBtn, pressed && { opacity: 0.7 }]}>
          <Ionicons name="sparkles-outline" size={14} color={colors.primaryText} />
          <Text style={[styles.templateBtnText, { color: colors.primaryText }]}>
            Templates
          </Text>
        </Pressable>
      </View>

      <View style={styles.locationGrid}>
        {LOCATIONS.map((loc) => {
          const isSelected = selectedSource === loc.key;
          return (
            <Pressable
              key={loc.key}
              onPress={() => setSelectedSource(loc.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.locationCard,
                {
                  backgroundColor: isSelected
                    ? colors.primarySoft
                    : pressed
                      ? colors.surfacePressed
                      : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.border,
                  borderRadius: radii.lg,
                  shadowColor: colors.shadowColor,
                },
                shadows.sm,
              ]}>
              <View style={styles.locationTop}>
                <View
                  style={[
                    styles.locationIconBox,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceSecondary,
                      borderRadius: radii.md,
                    },
                  ]}>
                  <Ionicons
                    name={loc.icon}
                    size={18}
                    color={isSelected ? colors.textOnPrimary : colors.primaryText}
                  />
                </View>
                <Text
                  style={[
                    styles.locationCount,
                    { color: isSelected ? colors.primaryText : colors.textTertiary },
                  ]}>
                  {counts[loc.key]}
                </Text>
              </View>

              <Text style={[styles.locationName, { color: colors.text }]} numberOfLines={1}>
                {loc.label}
              </Text>
              <Text
                style={[styles.locationSub, { color: colors.textSecondary }]}
                numberOfLines={1}>
                {loc.subtitle}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const activeLocation = LOCATIONS.find((l) => l.key === selectedSource) ?? LOCATIONS[0];

  return (
    <HomeDashboardShell
      title="Open"
      subtitle="Device & cloud directories"
      docs={filteredDocs}
      listHeader={locationHeader}
      sectionTitle={activeLocation.label}
      emptyTitle={`Nothing in ${activeLocation.label}`}
      emptySubtitle="Tap + to create a new document in your local workspace."
      emptyIcon="folder-open-outline"
      searchPlaceholder="Search files and folders…"
    />
  );
}

const styles = StyleSheet.create({
  locationsSection: {
    paddingHorizontal: 16,
    gap: 10,
  },
  locationsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationsTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  templateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  templateBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  locationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  locationCard: {
    width: '48.4%',
    padding: 12,
    borderWidth: 1,
    gap: 4,
  },
  locationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  locationIconBox: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationCount: {
    fontSize: 14,
    fontWeight: '700',
  },
  locationName: {
    fontSize: 14,
    fontWeight: '700',
  },
  locationSub: {
    fontSize: 11.5,
  },
});
