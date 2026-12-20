import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export function triggerHaptic(
  style: 'selection' | 'light' | 'medium' | 'success' = 'light',
  enabled = true
): void {
  if (!enabled || Platform.OS === 'web') return;

  if (style === 'selection') {
    Haptics.selectionAsync().catch(() => {});
    return;
  }
  if (style === 'success') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    return;
  }
  const impact =
    style === 'medium'
      ? Haptics.ImpactFeedbackStyle.Medium
      : Haptics.ImpactFeedbackStyle.Light;
  Haptics.impactAsync(impact).catch(() => {});
}
