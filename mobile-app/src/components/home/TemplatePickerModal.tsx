import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDocuments } from '@/context/DocumentsContext';
import { BUILT_IN_TEMPLATES } from '@/data/templates';
import { useAppTheme } from '@/theme';
import { DocTemplate, TemplateId } from '@/types/document';

type CategoryFilter = 'All' | DocTemplate['category'];
const CATEGORIES: CategoryFilter[] = ['All', 'Basic', 'Career', 'Business', 'Productivity'];

function TemplateMiniPreview({ template }: { template: DocTemplate }) {
  const { colors, isDark } = useAppTheme();
  const accent = isDark ? template.accentColorDark : template.accentColor;

  if (template.id === 'blank') {
    return (
      <View
        style={[
          styles.paperPreview,
          {
            backgroundColor: colors.cardPaper,
            borderColor: colors.border,
          },
        ]}>
        <View style={styles.blankCenter}>
          <Ionicons name="add-circle-outline" size={28} color={accent} />
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.paperPreview,
        {
          backgroundColor: colors.cardPaper,
          borderColor: colors.border,
        },
      ]}>
      {template.previewBlocks.map((block, index) => {
        if (block === 'title') {
          return (
            <View
              key={`${template.id}-b-${index}`}
              style={[styles.lineTitle, { backgroundColor: accent }]}
            />
          );
        }
        if (block === 'subtitle') {
          return (
            <View
              key={`${template.id}-b-${index}`}
              style={[styles.lineSubtitle, { backgroundColor: colors.cardPaperLine }]}
            />
          );
        }
        if (block === 'divider') {
          return (
            <View
              key={`${template.id}-b-${index}`}
              style={[styles.lineDivider, { backgroundColor: accent, opacity: 0.35 }]}
            />
          );
        }
        if (block === 'bullets') {
          return (
            <View key={`${template.id}-b-${index}`} style={styles.bulletGroup}>
              <View style={styles.bulletRow}>
                <View style={[styles.bulletDot, { backgroundColor: accent }]} />
                <View
                  style={[styles.lineShort, { backgroundColor: colors.cardPaperLine }]}
                />
              </View>
              <View style={styles.bulletRow}>
                <View style={[styles.bulletDot, { backgroundColor: accent }]} />
                <View
                  style={[styles.lineMedium, { backgroundColor: colors.cardPaperLine }]}
                />
              </View>
            </View>
          );
        }
        return (
          <View key={`${template.id}-b-${index}`} style={styles.paragraphGroup}>
            <View style={[styles.lineFull, { backgroundColor: colors.cardPaperLine }]} />
            <View style={[styles.lineMedium, { backgroundColor: colors.cardPaperLine }]} />
          </View>
        );
      })}
    </View>
  );
}

export function TemplatePickerModal() {
  const { isTemplateModalOpen, closeTemplateModal, createDocumentFromTemplate } = useDocuments();
  const { colors, isDark, radii, shadows } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [creatingId, setCreatingId] = useState<TemplateId | null>(null);

  const filteredTemplates = useMemo(() => {
    if (selectedCategory === 'All') return BUILT_IN_TEMPLATES;
    return BUILT_IN_TEMPLATES.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  const numColumns = width >= 720 ? 3 : 2;
  const cardWidthPercent = numColumns === 3 ? '31.8%' : '48.2%';

  const handleSelectTemplate = async (template: DocTemplate) => {
    if (creatingId) return;
    setCreatingId(template.id);
    try {
      const newDoc = await createDocumentFromTemplate(template.id);
      closeTemplateModal();
      setSelectedCategory('All');
      router.push(`/editor/${newDoc.id}`);
    } finally {
      setCreatingId(null);
    }
  };

  const handleClose = () => {
    if (creatingId) return;
    closeTemplateModal();
  };

  return (
    <Modal
      visible={isTemplateModalOpen}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={handleClose}>
      <View style={[styles.overlay, { backgroundColor: colors.modalBackdrop }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleClose}
          accessibilityLabel="Close template picker"
        />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.modalSurface,
              borderTopLeftRadius: radii.xl,
              borderTopRightRadius: radii.xl,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
              maxHeight: height * 0.88,
              shadowColor: colors.shadowColor,
            },
            shadows.lg,
          ]}>
          <View style={styles.handleRow}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
          </View>

          <View style={[styles.header, { borderBottomColor: colors.divider }]}>
            <View style={styles.headerTextGroup}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>New Document</Text>
              <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
                Choose a template to start writing
              </Text>
            </View>
            <Pressable
              onPress={handleClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close template picker"
              style={({ pressed }) => [
                styles.closeButton,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}>
              <Ionicons name="close" size={20} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryBar}>
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  style={({ pressed }) => [
                    styles.categoryChip,
                    {
                      backgroundColor: isActive
                        ? colors.chipActiveBackground
                        : colors.chipBackground,
                      borderRadius: radii.pill,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.categoryChipText,
                      {
                        color: isActive ? colors.chipActiveText : colors.chipText,
                      },
                    ]}>
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContainer}>
            <View style={styles.grid}>
              {filteredTemplates.map((template) => {
                const accent = isDark ? template.accentColorDark : template.accentColor;
                const isCreating = creatingId === template.id;

                return (
                  <Pressable
                    key={template.id}
                    onPress={() => handleSelectTemplate(template)}
                    disabled={Boolean(creatingId)}
                    accessibilityRole="button"
                    accessibilityLabel={`Create ${template.name}`}
                    style={({ pressed }) => [
                      styles.card,
                      {
                        width: cardWidthPercent,
                        backgroundColor: pressed ? colors.surfacePressed : colors.surfaceSecondary,
                        borderColor: isCreating ? accent : colors.border,
                        borderRadius: radii.lg,
                      },
                    ]}>
                    <TemplateMiniPreview template={template} />

                    <View style={styles.cardBody}>
                      <View style={styles.cardHeaderRow}>
                        <View
                          style={[
                            styles.templateIconBadge,
                            {
                              backgroundColor: isDark
                                ? 'rgba(255, 255, 255, 0.08)'
                                : 'rgba(24, 90, 189, 0.09)',
                              borderRadius: radii.sm,
                            },
                          ]}>
                          <Ionicons
                            name={template.iconName as React.ComponentProps<typeof Ionicons>['name']}
                            size={16}
                            color={accent}
                          />
                        </View>
                        <Text style={[styles.categoryTag, { color: colors.textTertiary }]}>
                          {template.category}
                        </Text>
                      </View>

                      <Text style={[styles.templateName, { color: colors.text }]} numberOfLines={1}>
                        {template.name}
                      </Text>
                      <Text
                        style={[styles.templateSubtitle, { color: colors.textSecondary }]}
                        numberOfLines={2}>
                        {template.subtitle}
                      </Text>
                    </View>

                    {isCreating ? (
                      <View
                        style={[
                          styles.creatingOverlay,
                          {
                            backgroundColor: colors.modalBackdrop,
                            borderRadius: radii.lg,
                          },
                        ]}>
                        <ActivityIndicator size="small" color={colors.textOnPrimary} />
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  handleRow: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTextGroup: {
    flex: 1,
    paddingRight: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  modalSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  closeButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryBar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  gridContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    borderWidth: 1,
    padding: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  paperPreview: {
    height: 92,
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    gap: 5,
    justifyContent: 'flex-start',
  },
  blankCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lineTitle: {
    height: 7,
    width: '62%',
    borderRadius: 3,
  },
  lineSubtitle: {
    height: 5,
    width: '44%',
    borderRadius: 3,
  },
  lineDivider: {
    height: 2,
    width: '100%',
    borderRadius: 1,
    marginVertical: 1,
  },
  bulletGroup: {
    gap: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  bulletDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  lineShort: {
    height: 4,
    width: '55%',
    borderRadius: 2,
  },
  lineMedium: {
    height: 4,
    width: '72%',
    borderRadius: 2,
  },
  lineFull: {
    height: 4,
    width: '94%',
    borderRadius: 2,
  },
  paragraphGroup: {
    gap: 4,
  },
  cardBody: {
    marginTop: 10,
    gap: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  templateIconBadge: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTag: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  templateName: {
    fontSize: 15,
    fontWeight: '700',
  },
  templateSubtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
  creatingOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
