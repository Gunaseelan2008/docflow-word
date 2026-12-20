import {
  BlockFormat,
  BulletStyle,
  DrawTool,
  FontFamilyPreset,
  LayoutMode,
  NumberingStyle,
  PageMarginPreset,
  PageOrientation,
  PageSizePreset,
  SpecialIndent,
  TextAlign,
  TextDirection,
  WordStylePreset,
} from '@/types/document';

export type EditorCommand =
  | { type: 'bold' }
  | { type: 'italic' }
  | { type: 'underline' }
  | { type: 'strikethrough' }
  | { type: 'subscript' }
  | { type: 'superscript' }
  | { type: 'changeCase'; mode: 'upper' | 'lower' | 'sentence' | 'capitalize' }
  | { type: 'code' }
  | { type: 'clearFormatting' }
  | { type: 'copyFormat' }
  | { type: 'applyFormat' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'setBlock'; block: BlockFormat }
  | { type: 'setWordStyle'; style: WordStylePreset }
  | { type: 'setAlign'; align: TextAlign }
  | { type: 'setTextDirection'; dir: TextDirection }
  | { type: 'setSpecialIndent'; mode: SpecialIndent }
  | { type: 'toggleSpaceBefore' }
  | { type: 'toggleSpaceAfter' }
  | { type: 'toggleBulletList' }
  | { type: 'toggleOrderedList' }
  | { type: 'toggleChecklist' }
  | { type: 'setBulletStyle'; style: BulletStyle }
  | { type: 'setNumberingStyle'; style: NumberingStyle }
  | { type: 'indent' }
  | { type: 'outdent' }
  | { type: 'setTextColor'; color: string }
  | { type: 'setHighlightColor'; color: string }
  | { type: 'setFontFamily'; fontFamily: FontFamilyPreset }
  | { type: 'setFontName'; fontName: string; cssStack: string }
  | { type: 'setFontSize'; fontSize: number }
  | { type: 'stepFontSize'; delta: number }
  | { type: 'setLineSpacing'; lineSpacing: number }
  | { type: 'insertTable'; rows: number; cols: number }
  | {
      type: 'tableAction';
      action:
        | 'addRowBelow'
        | 'addRowAbove'
        | 'addColRight'
        | 'addColLeft'
        | 'deleteRow'
        | 'deleteCol'
        | 'deleteTable';
    }
  | { type: 'insertImage'; dataUri: string; alt?: string }
  | {
      type: 'insertShape';
      shape: 'rect' | 'rounded' | 'circle' | 'arrow' | 'banner' | 'diamond';
    }
  | { type: 'insertTextBox' }
  | { type: 'insertSymbol'; symbol: string }
  | { type: 'insertComment'; text: string }
  | { type: 'insertCallout'; tone?: 'info' | 'tip' | 'warn' }
  | { type: 'insertDivider' }
  | { type: 'insertPageBreak' }
  | { type: 'insertLink'; url: string; label?: string }
  | { type: 'insertDate' }
  | {
      type: 'setDrawMode';
      enabled: boolean;
      tool?: DrawTool;
      color?: string;
      width?: number;
    }
  | { type: 'undoDrawStroke' }
  | { type: 'clearDrawCanvas' }
  | { type: 'commitDrawCanvas' }
  | { type: 'replaceSelection'; html: string }
  | { type: 'insertHtmlAtCursor'; html: string }
  | { type: 'replaceDocumentHtml'; html: string; animateReveal?: boolean }
  | { type: 'setAiModifying'; active: boolean; label?: string }
  | { type: 'requestSnapshot'; requestId: string }
  | { type: 'findQuery'; query: string }
  | { type: 'replaceOne'; query: string; replacement: string }
  | { type: 'replaceAll'; query: string; replacement: string }
  | { type: 'focus' }
  | { type: 'blur' };

export interface EditorAppearanceConfig {
  isDark: boolean;
  layoutMode: LayoutMode;
  pageMargins: PageMarginPreset;
  pageOrientation?: PageOrientation;
  pageSize?: PageSizePreset;
  pageColumns?: 1 | 2 | 3;
  showFormattingMarks?: boolean;
  zoomScale: number;
  readOnly: boolean;
  viewportWidth: number;
}

export interface FindState {
  query: string;
  totalMatches: number;
}

export interface RichTextCanvasRef {
  runCommand: (command: EditorCommand) => void;
  setHtml: (html: string) => void;
  getLatestHtml: () => Promise<string>;
  focus: () => void;
  blur: () => void;
}
