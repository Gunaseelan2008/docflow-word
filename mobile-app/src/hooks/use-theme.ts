import { Colors } from '@/constants/theme';
import { useAppTheme } from '@/theme';

export function useTheme() {
  const { mode } = useAppTheme();
  return Colors[mode];
}
