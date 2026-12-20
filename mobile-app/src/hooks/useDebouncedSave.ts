import { useCallback, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

import { SaveStatus } from '@/types/document';

interface UseDebouncedSaveOptions<T> {
  delayMs?: number;
  onSave: (payload: T) => Promise<void>;
  onStatusChange?: (status: SaveStatus, savedAt?: number) => void;
}

export function useDebouncedSave<T>({
  delayMs = 800,
  onSave,
  onStatusChange,
}: UseDebouncedSaveOptions<T>) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPayloadRef = useRef<T | null>(null);
  const isSavingRef = useRef(false);
  const onSaveRef = useRef(onSave);
  const onStatusRef = useRef(onStatusChange);

  useEffect(() => {
    onSaveRef.current = onSave;
    onStatusRef.current = onStatusChange;
  }, [onSave, onStatusChange]);

  const flush = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (isSavingRef.current) return;
    isSavingRef.current = true;

    try {
      while (pendingPayloadRef.current) {
        const payload = pendingPayloadRef.current;
        pendingPayloadRef.current = null;
        onStatusRef.current?.('saving');
        try {
          await onSaveRef.current(payload);
          onStatusRef.current?.('saved', Date.now());
        } catch {
          pendingPayloadRef.current = payload;
          onStatusRef.current?.('error');
          break;
        }
      }
    } finally {
      isSavingRef.current = false;
    }
  }, []);

  const schedule = useCallback(
    (payload: T) => {
      pendingPayloadRef.current = payload;
      onStatusRef.current?.('unsaved');

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        void flush();
      }, delayMs);
    },
    [delayMs, flush]
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        void flush();
      }
    });

    return () => {
      sub.remove();
      void flush();
    };
  }, [flush]);

  return { schedule, flush };
}
