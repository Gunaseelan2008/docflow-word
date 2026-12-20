import { create } from 'zustand';

import {
  ActiveFormats,
  DrawTool,
  EditorStats,
  LayoutMode,
  PageMarginPreset,
  PageOrientation,
  PageSizePreset,
  RibbonTabKey,
  SaveStatus,
} from '@/types/document';

export const DEFAULT_ACTIVE_FORMATS: ActiveFormats = {
  bold: false,
  italic: false,
  underline: false,
  strikethrough: false,
  subscript: false,
  superscript: false,
  code: false,
  blockType: 'p',
  align: 'left',
  list: 'none',
  bulletStyle: 'none',
  numberingStyle: 'none',
  textDirection: 'ltr',
  specialIndent: 'none',
  spaceBefore: false,
  spaceAfter: true,
  wordStyle: 'normal',
  hasFormatClip: false,
  textColor: '#111827',
  highlightColor: 'transparent',
  fontFamily: 'sans',
  fontName: 'Aptos',
  fontSize: 16,
  lineSpacing: 1.16,
  canUndo: false,
  canRedo: false,
  selectedText: '',
  inTable: false,
};

export const DEFAULT_EDITOR_STATS: EditorStats = {
  wordCount: 0,
  charCount: 0,
  paragraphCount: 0,
  readingMinutes: 0,
};

interface EditorStoreState {
  layoutMode: LayoutMode;
  zoomScale: number;
  pageCount: number;
  pageMargins: PageMarginPreset;
  pageOrientation: PageOrientation;
  pageSize: PageSizePreset;
  pageColumns: 1 | 2 | 3;
  showRuler: boolean;
  showFormattingMarks: boolean;
  userReadOnly: boolean;
  forceTopRibbon: boolean;
  drawMode: boolean;
  drawTool: DrawTool;
  drawColor: string;
  drawWidth: number;
  isRibbonOpen: boolean;
  ribbonTab: RibbonTabKey;
  ribbonSnapIndex: number;
  activeFormats: ActiveFormats;
  stats: EditorStats;
  saveStatus: SaveStatus;
  lastSavedAt: number | null;
  isFindReplaceOpen: boolean;
  isAiSheetOpen: boolean;
  isEnhanceSheetOpen: boolean;
  isExportSheetOpen: boolean;
  setLayoutMode: (mode: LayoutMode) => void;
  toggleLayoutMode: () => void;
  setZoomScale: (scale: number) => void;
  stepZoom: (delta: number) => void;
  setPageCount: (pageCount: number) => void;
  setPageMargins: (margins: PageMarginPreset) => void;
  setPageOrientation: (orientation: PageOrientation) => void;
  setPageSize: (size: PageSizePreset) => void;
  setPageColumns: (cols: 1 | 2 | 3) => void;
  setShowRuler: (show: boolean) => void;
  setShowFormattingMarks: (show: boolean) => void;
  setUserReadOnly: (readOnly: boolean) => void;
  setForceTopRibbon: (force: boolean) => void;
  setDrawMode: (enabled: boolean) => void;
  setDrawTool: (tool: DrawTool) => void;
  setDrawColor: (color: string) => void;
  setDrawWidth: (width: number) => void;
  openRibbon: (tab?: RibbonTabKey, snapIndex?: number) => void;
  closeRibbon: () => void;
  toggleRibbon: () => void;
  setRibbonTab: (tab: RibbonTabKey) => void;
  setRibbonSnapIndex: (index: number) => void;
  setActiveFormats: (formats: Partial<ActiveFormats>) => void;
  setStats: (stats: EditorStats) => void;
  setSaveStatus: (status: SaveStatus, savedAt?: number) => void;
  setFindReplaceOpen: (open: boolean) => void;
  setAiSheetOpen: (open: boolean) => void;
  setEnhanceSheetOpen: (open: boolean) => void;
  setExportSheetOpen: (open: boolean) => void;
  resetForDocument: (options?: {
    layoutMode?: LayoutMode;
    pageMargins?: PageMarginPreset;
  }) => void;
}

export const useEditorStore = create<EditorStoreState>((set) => ({
  layoutMode: 'print',
  zoomScale: 1,
  pageCount: 1,
  pageMargins: 'normal',
  pageOrientation: 'portrait',
  pageSize: 'a4',
  pageColumns: 1,
  showRuler: false,
  showFormattingMarks: false,
  userReadOnly: false,
  forceTopRibbon: false,
  drawMode: false,
  drawTool: 'pen',
  drawColor: '#185ABD',
  drawWidth: 4,
  isRibbonOpen: false,
  ribbonTab: 'home',
  ribbonSnapIndex: 0,
  activeFormats: DEFAULT_ACTIVE_FORMATS,
  stats: DEFAULT_EDITOR_STATS,
  saveStatus: 'idle',
  lastSavedAt: null,
  isFindReplaceOpen: false,
  isAiSheetOpen: false,
  isEnhanceSheetOpen: false,
  isExportSheetOpen: false,

  setLayoutMode: (layoutMode) =>
    set({
      layoutMode,
      zoomScale: layoutMode === 'print' ? 1 : 1,
    }),

  toggleLayoutMode: () =>
    set((state) => ({
      layoutMode: state.layoutMode === 'reflow' ? 'print' : 'reflow',
      zoomScale: 1,
    })),

  setZoomScale: (scale) =>
    set({ zoomScale: Math.max(0.5, Math.min(2.2, Number(scale.toFixed(2)))) }),

  stepZoom: (delta) =>
    set((state) => ({
      zoomScale: Math.max(
        0.5,
        Math.min(2.2, Number((state.zoomScale + delta).toFixed(2)))
      ),
    })),

  setPageCount: (pageCount) => set({ pageCount: Math.max(1, pageCount) }),

  setPageMargins: (pageMargins) => set({ pageMargins }),
  setPageOrientation: (pageOrientation) => set({ pageOrientation }),
  setPageSize: (pageSize) => set({ pageSize }),
  setPageColumns: (pageColumns) => set({ pageColumns }),
  setShowRuler: (showRuler) => set({ showRuler }),
  setShowFormattingMarks: (showFormattingMarks) => set({ showFormattingMarks }),
  setUserReadOnly: (userReadOnly) => set({ userReadOnly }),
  setForceTopRibbon: (forceTopRibbon) => set({ forceTopRibbon }),
  setDrawMode: (drawMode) => set({ drawMode }),
  setDrawTool: (drawTool) => set({ drawTool }),
  setDrawColor: (drawColor) => set({ drawColor }),
  setDrawWidth: (drawWidth) => set({ drawWidth }),

  openRibbon: (tab, snapIndex = 0) =>
    set((state) => ({
      isRibbonOpen: true,
      ribbonTab: tab ?? state.ribbonTab,
      ribbonSnapIndex: snapIndex,
    })),

  closeRibbon: () => set({ isRibbonOpen: false }),

  toggleRibbon: () =>
    set((state) => ({
      isRibbonOpen: !state.isRibbonOpen,
      ribbonSnapIndex: state.isRibbonOpen ? state.ribbonSnapIndex : 0,
    })),

  setRibbonTab: (ribbonTab) => set({ ribbonTab }),

  setRibbonSnapIndex: (ribbonSnapIndex) => set({ ribbonSnapIndex }),

  setActiveFormats: (patch) =>
    set((state) => ({
      activeFormats: { ...state.activeFormats, ...patch },
    })),

  setStats: (stats) => set({ stats }),

  setSaveStatus: (saveStatus, savedAt) =>
    set((state) => ({
      saveStatus,
      lastSavedAt: savedAt ?? state.lastSavedAt,
    })),

  setFindReplaceOpen: (isFindReplaceOpen) => set({ isFindReplaceOpen }),
  setAiSheetOpen: (isAiSheetOpen) => set({ isAiSheetOpen }),
  setEnhanceSheetOpen: (isEnhanceSheetOpen) => set({ isEnhanceSheetOpen }),
  setExportSheetOpen: (isExportSheetOpen) => set({ isExportSheetOpen }),

  resetForDocument: (options) =>
    set({
      layoutMode: options?.layoutMode ?? 'print',
      zoomScale: 1,
      pageCount: 1,
      pageMargins: options?.pageMargins ?? 'normal',
      pageOrientation: 'portrait',
      pageSize: 'a4',
      pageColumns: 1,
      userReadOnly: false,
      drawMode: false,
      isRibbonOpen: false,
      ribbonTab: 'home',
      ribbonSnapIndex: 0,
      activeFormats: DEFAULT_ACTIVE_FORMATS,
      stats: DEFAULT_EDITOR_STATS,
      saveStatus: 'saved',
      isFindReplaceOpen: false,
      isAiSheetOpen: false,
      isEnhanceSheetOpen: false,
      isExportSheetOpen: false,
    }),
}));
