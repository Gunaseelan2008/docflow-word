import { Ionicons } from '@expo/vector-icons';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exportDocumentAsDocx } from '@/services/exportDocx';
import { exportDocumentAsPdf } from '@/services/exportPdf';
import { useAppTheme } from '@/theme';
import { PageMarginPreset, PageOrientation, PageSizePreset } from '@/types/document';

interface ExportSheetProps {
  isOpen: boolean;
  title: string;
  html: string;
  pageMargins: PageMarginPreset;
  pageOrientation?: PageOrientation;
  pageSize?: PageSizePreset;
  onBeforeExport?: () => Promise<void>;
  onClose: () => void;
}

export function ExportSheet({
  isOpen,
  title,
  html,
  pageMargins,
  pageOrientation = 'portrait',
  pageSize = 'a4',
  onBeforeExport,
  onClose,
}: ExportSheetProps) {
  const sheetRef = useRef<BottomSheet>(null);
  const insets = useSafeAreaInsets();
  const { colors, radii } = useAppTheme();

  const [busyFormat, setBusyFormat] = useState<'pdf' | 'docx' | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const snapPoints = useMemo(() => ['56%', '80%'], []);

  useEffect(() => {
    if (isOpen) {
      sheetRef.current?.snapToIndex(0);
    } else {
      sheetRef.current?.close();
    }
  }, [isOpen]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.42}
        pressBehavior="close"
      />
    ),
    []
  );

  const handleExport = async (kind: 'pdf' | 'docx') => {
    if (busyFormat) return;
    setBusyFormat(kind);
    setStatusMsg(null);
    try {
      await onBeforeExport?.();
      const result =
        kind === 'pdf'
          ? await exportDocumentAsPdf(title, html, pageMargins, {
              orientation: pageOrientation,
              pageSize,
            })
          : await exportDocumentAsDocx(title, html);
      setStatusMsg({
        kind: 'ok',
        text: `Prepared ${result.filename}`,
      });
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : `Failed to export ${kind.toUpperCase()}.`,
      });
    } finally {
      setBusyFormat(null);
    }
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={isOpen ? 0 : -1}
      snapPoints={snapPoints}
      enablePanDownToClose
      enableDynamicSizing={false}
      backdropComponent={renderBackdrop}
      onChange={(index) => {
        if (index === -1) onClose();
      }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 42 }}
      backgroundStyle={{
        backgroundColor: colors.modalSurface,
        borderTopLeftRadius: radii.xl,
        borderTopRightRadius: radii.xl,
      }}>
      <BottomSheetView
        style={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={[styles.title, { color: colors.text }]}>Export &amp; Share</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
              {title || 'Untitled Document'}
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close export sheet"
            style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={colors.textSecondary} />
          </Pressable>
        </View>

        <View style={styles.cardsStack}>
          <Pressable
            onPress={() => handleExport('pdf')}
            disabled={busyFormat !== null}
            style={({ pressed }) => [
              styles.exportCard,
              {
                backgroundColor: pressed ? colors.surfacePressed : colors.surfaceSecondary,
                borderColor: colors.border,
                borderRadius: radii.lg,
              },
            ]}>
            <View style={[styles.iconBox, { backgroundColor: colors.dangerSoft, borderRadius: radii.md }]}>
              <Ionicons name="document-attach-outline" size={22} color={colors.danger} />
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Export as PDF</Text>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                A4 formatted document ready to print or share
              </Text>
            </View>
            {busyFormat === 'pdf' ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
            )}
          </Pressable>

          <Pressable
            onPress={() => handleExport('docx')}
            disabled={busyFormat !== null}
            style={({ pressed }) => [
              styles.exportCard,
              {
                backgroundColor: pressed ? colors.surfacePressed : colors.surfaceSecondary,
                borderColor: colors.border,
                borderRadius: radii.lg,
              },
            ]}>
            <View style={[styles.iconBox, { backgroundColor: colors.primarySoft, borderRadius: radii.md }]}>
              <Ionicons name="document-text-outline" size={22} color={colors.primaryText} />
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Export as Word (.docx)</Text>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                Preserves headings, lists, colors, and alignment
              </Text>
            </View>
            {busyFormat === 'docx' ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
            )}
          </Pressable>
        </View>

        {statusMsg ? (
          <View
            style={[
              styles.banner,
              {
                backgroundColor:
                  statusMsg.kind === 'ok' ? colors.successSoft : colors.dangerSoft,
                borderRadius: radii.md,
              },
            ]}>
            <Ionicons
              name={statusMsg.kind === 'ok' ? 'checkmark-circle' : 'alert-circle'}
              size={17}
              color={statusMsg.kind === 'ok' ? colors.success : colors.danger}
            />
            <Text
              style={[
                styles.bannerText,
                { color: statusMsg.kind === 'ok' ? colors.success : colors.danger },
              ]}>
              {statusMsg.text}
            </Text>
          </View>
        ) : null}
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 18,
    paddingTop: 6,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
  },
  closeBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardsStack: {
    gap: 10,
  },
  exportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 12.5,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
});
