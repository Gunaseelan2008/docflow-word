import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/theme';
import { Doc } from '@/types/document';
import { formatRelativeTime } from '@/utils/docHelpers';

interface DocumentActionSheetProps {
  doc: Doc | null;
  onClose: () => void;
  onOpen: (doc: Doc) => void;
  onRename: (id: string, title: string) => Promise<void>;
  onTogglePin: (id: string) => Promise<void>;
  onDuplicate: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function DocumentActionSheet(props: DocumentActionSheetProps) {
  if (!props.doc) return null;
  return <DocumentActionSheetContent key={props.doc.id} {...props} doc={props.doc} />;
}

function DocumentActionSheetContent({
  doc,
  onClose,
  onOpen,
  onRename,
  onTogglePin,
  onDuplicate,
  onDelete,
}: Omit<DocumentActionSheetProps, 'doc'> & { doc: Doc }) {
  const { colors, radii, shadows } = useAppTheme();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState<'actions' | 'rename' | 'confirm-delete'>('actions');
  const [draftTitle, setDraftTitle] = useState(doc.title);

  const handleRenameSubmit = async () => {
    await onRename(doc.id, draftTitle);
    onClose();
  };

  const handleDeleteConfirm = async () => {
    await onDelete(doc.id);
    onClose();
  };

  return (
    <Modal
      visible
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: colors.modalBackdrop }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.modalSurface,
              borderTopLeftRadius: radii.xl,
              borderTopRightRadius: radii.xl,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
              shadowColor: colors.shadowColor,
            },
            shadows.lg,
          ]}>
          <View style={styles.handleRow}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
          </View>

          <View style={[styles.docHeader, { borderBottomColor: colors.divider }]}>
            <View
              style={[
                styles.docIcon,
                { backgroundColor: colors.primarySoft, borderRadius: radii.sm },
              ]}>
              <Text style={[styles.docIconText, { color: colors.primaryText }]}>W</Text>
            </View>
            <View style={styles.docInfo}>
              <Text style={[styles.docTitle, { color: colors.text }]} numberOfLines={1}>
                {doc.title}
              </Text>
              <Text style={[styles.docMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                {doc.folderName} • Updated {formatRelativeTime(doc.updatedAt)}
              </Text>
            </View>
          </View>

          {mode === 'actions' ? (
            <View style={styles.actionList}>
              <ActionRow
                icon="open-outline"
                label="Open Document"
                onPress={() => {
                  onClose();
                  onOpen(doc);
                }}
              />
              <ActionRow
                icon={doc.isPinned ? 'pin-outline' : 'pin'}
                label={doc.isPinned ? 'Unpin from Top' : 'Pin to Top'}
                onPress={async () => {
                  await onTogglePin(doc.id);
                  onClose();
                }}
              />
              <ActionRow
                icon="pencil-outline"
                label="Rename"
                onPress={() => {
                  setDraftTitle(doc.title);
                  setMode('rename');
                }}
              />
              <ActionRow
                icon="copy-outline"
                label="Make a Copy"
                onPress={async () => {
                  await onDuplicate(doc.id);
                  onClose();
                }}
              />
              <ActionRow
                icon="trash-outline"
                label="Delete Document"
                destructive
                onPress={() => setMode('confirm-delete')}
              />
            </View>
          ) : null}

          {mode === 'rename' ? (
            <View style={styles.subPanel}>
              <Text style={[styles.subTitle, { color: colors.text }]}>Rename Document</Text>
              <TextInput
                value={draftTitle}
                onChangeText={setDraftTitle}
                autoFocus
                selectTextOnFocus
                placeholder="Document title"
                placeholderTextColor={colors.searchPlaceholder}
                returnKeyType="done"
                onSubmitEditing={handleRenameSubmit}
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                    borderRadius: radii.md,
                  },
                ]}
              />
              <View style={styles.buttonRow}>
                <Pressable
                  onPress={() => setMode('actions')}
                  style={[
                    styles.secondaryBtn,
                    { backgroundColor: colors.surfaceSecondary, borderRadius: radii.md },
                  ]}>
                  <Text style={[styles.btnLabel, { color: colors.text }]}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleRenameSubmit}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: colors.primary, borderRadius: radii.md },
                  ]}>
                  <Text style={[styles.btnLabel, { color: colors.textOnPrimary }]}>Save Name</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {mode === 'confirm-delete' ? (
            <View style={styles.subPanel}>
              <Text style={[styles.subTitle, { color: colors.text }]}>Delete Document?</Text>
              <Text style={[styles.subBody, { color: colors.textSecondary }]}>
                &ldquo;{doc.title}&rdquo; will be permanently removed from this device.
              </Text>
              <View style={styles.buttonRow}>
                <Pressable
                  onPress={() => setMode('actions')}
                  style={[
                    styles.secondaryBtn,
                    { backgroundColor: colors.surfaceSecondary, borderRadius: radii.md },
                  ]}>
                  <Text style={[styles.btnLabel, { color: colors.text }]}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleDeleteConfirm}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: colors.danger, borderRadius: radii.md },
                  ]}>
                  <Text style={[styles.btnLabel, { color: colors.textOnPrimary }]}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

function ActionRow({
  icon,
  label,
  destructive = false,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  destructive?: boolean;
  onPress: () => void;
}) {
  const { colors, radii } = useAppTheme();
  const tint = destructive ? colors.danger : colors.text;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.actionRow,
        {
          backgroundColor: pressed ? colors.surfacePressed : 'transparent',
          borderRadius: radii.md,
        },
      ]}>
      <Ionicons name={icon} size={20} color={tint} />
      <Text style={[styles.actionLabel, { color: tint }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  handleRow: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
  },
  docHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  docIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docIconText: {
    fontSize: 17,
    fontWeight: '800',
  },
  docInfo: {
    flex: 1,
    minWidth: 0,
  },
  docTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  docMeta: {
    fontSize: 12.5,
    marginTop: 2,
  },
  actionList: {
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  actionLabel: {
    fontSize: 15.5,
    fontWeight: '500',
  },
  subPanel: {
    padding: 20,
    gap: 12,
  },
  subTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  subBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  secondaryBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  primaryBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  btnLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});
