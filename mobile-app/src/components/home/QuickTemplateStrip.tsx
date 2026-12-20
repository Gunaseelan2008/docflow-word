import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useDocuments } from '@/context/DocumentsContext';
import { BUILT_IN_TEMPLATES } from '@/data/templates';
import { useAppTheme } from '@/theme';
import { DocTemplate } from '@/types/document';

export function QuickTemplateStrip() {
  const { colors, isDark, radii, shadows } = useAppTheme();
  const { createDocumentFromTemplate, openTemplateModal } = useDocuments();
  const router = useRouter();

  const handleQuickCreate = async (template: DocTemplate) => {
    const doc = await createDocumentFromTemplate(template.id);
    router.push(`/editor/${doc.id}`);
  };

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Start a New Document</Text>
        <Pressable
          onPress={openTemplateModal}
          hitSlop={8}
          accessibilityRole="button"
          style={({ pressed }) => [styles.moreLink, pressed && { opacity: 0.7 }]}>
          <Text style={[styles.moreLinkText, { color: colors.primaryText }]}>All Templates</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.primaryText} />
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {BUILT_IN_TEMPLATES.map((template) => {
          const accent = isDark ? template.accentColorDark : template.accentColor;
          return (
            <Pressable
              key={template.id}
              onPress={() => handleQuickCreate(template)}
              accessibilityRole="button"
              accessibilityLabel={`New ${template.name}`}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: pressed ? colors.surfacePressed : colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.lg,
                  shadowColor: colors.shadowColor,
                },
                shadows.sm,
              ]}>
              <View
                style={[
                  styles.iconBox,
                  {
                    backgroundColor: colors.primarySoft,
                    borderRadius: radii.md,
                  },
                ]}>
                <Ionicons
                  name={template.iconName as React.ComponentProps<typeof Ionicons>['name']}
                  size={20}
                  color={accent}
                />
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
                {template.name}
              </Text>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]} numberOfLines={1}>
                {template.subtitle}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  moreLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  moreLinkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 10,
    paddingBottom: 2,
  },
  card: {
    width: 134,
    padding: 12,
    borderWidth: 1,
    gap: 6,
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  cardTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 11.5,
  },
});
