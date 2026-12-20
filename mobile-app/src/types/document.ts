export type TemplateId =
  | 'blank'
  | 'resume'
  | 'cover-letter'
  | 'project-report'
  | 'notes';

export type DocSource = 'device' | 'shared' | 'cloud';

export type SharedPermission = 'edit' | 'view';

export interface Doc {
  id: string;
  title: string;
  html: string;
  preview: string;
  updatedAt: number;
  createdAt: number;
  templateId: TemplateId;
  isPinned: boolean;
  isShared: boolean;
  sharedBy?: string;
  sharedPermission?: SharedPermission;
  source: DocSource;
  folderName: string;
  wordCount: number;
}

export interface DocMeta {
  id: string;
  title: string;
  preview: string;
  updatedAt: number;
  createdAt: number;
  templateId: TemplateId;
  isPinned: boolean;
  isShared: boolean;
  sharedBy?: string;
  sharedPermission?: SharedPermission;
  source: DocSource;
  folderName: string;
  wordCount: number;
}

export interface DocTemplate {
  id: TemplateId;
  name: string;
  subtitle: string;
  description: string;
  category: 'Basic' | 'Career' | 'Business' | 'Productivity';
  iconName: string;
  accentColor: string;
  accentColorDark: string;
  defaultTitle: string;
  html: string;
  previewBlocks: ('title' | 'subtitle' | 'paragraph' | 'bullets' | 'divider')[];
}

export type HomeTabKey = 'recent' | 'shared' | 'open';

export type SortOrder = 'updated-desc' | 'updated-asc' | 'title-asc';

export type ViewMode = 'list' | 'grid';

export type ThemePreference = 'system' | 'light' | 'dark';

export type LayoutMode = 'reflow' | 'print';

export type PageMarginPreset = 'narrow' | 'moderate' | 'normal' | 'wide';

export type PageOrientation = 'portrait' | 'landscape';

export type PageSizePreset = 'a4' | 'letter' | 'legal';

export type BulletStyle =
  | 'none'
  | 'disc'
  | 'circle'
  | 'square'
  | 'diamond'
  | 'arrow'
  | 'check';

export type NumberingStyle =
  | 'none'
  | 'decimal'
  | 'decimal-paren'
  | 'upper-roman'
  | 'upper-alpha'
  | 'lower-alpha-paren'
  | 'lower-alpha'
  | 'lower-roman';

export type TextDirection = 'ltr' | 'rtl';

export type SpecialIndent = 'none' | 'firstLine' | 'hanging';

export type WordStylePreset =
  | 'normal'
  | 'noSpacing'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'title'
  | 'subtitle'
  | 'quote'
  | 'intenseQuote';

export type DrawTool = 'pen' | 'highlighter' | 'eraser';

export type RibbonTabKey = 'home' | 'insert' | 'layout' | 'review';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'unsaved' | 'error';

export type BlockFormat = 'p' | 'h1' | 'h2' | 'h3' | 'blockquote';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

export type ListFormat = 'none' | 'bullet' | 'ordered' | 'checklist';

export type FontFamilyPreset = 'sans' | 'serif' | 'mono';

export interface ActiveFormats {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  subscript: boolean;
  superscript: boolean;
  code: boolean;
  blockType: BlockFormat;
  align: TextAlign;
  list: ListFormat;
  bulletStyle: BulletStyle;
  numberingStyle: NumberingStyle;
  textDirection: TextDirection;
  specialIndent: SpecialIndent;
  spaceBefore: boolean;
  spaceAfter: boolean;
  wordStyle: WordStylePreset;
  hasFormatClip: boolean;
  textColor: string;
  highlightColor: string;
  fontFamily: FontFamilyPreset;
  fontName: string;
  fontSize: number;
  lineSpacing: number;
  canUndo: boolean;
  canRedo: boolean;
  selectedText: string;
  inTable: boolean;
}

export interface EditorStats {
  wordCount: number;
  charCount: number;
  paragraphCount: number;
  readingMinutes: number;
}

export type AiAction = 'rewrite' | 'summarize' | 'grammar';

export interface AiAssistRequest {
  text: string;
  action: AiAction;
}

export type AiAssistResponse =
  | { success: true; result: string; latencyMs?: number }
  | { success: false; error: string; statusCode?: number };

export type AiProviderId =
  | 'auto'
  | 'gemini'
  | 'openai'
  | 'anthropic'
  | 'groq'
  | 'openrouter'
  | 'deepseek'
  | 'xai'
  | 'custom';

export interface AppSettings {
  webhookUrl: string;
  webhookSecret: string;
  headerName: string;
  aiProvider?: AiProviderId;
  aiApiKey?: string;
  aiModel?: string;
  aiBaseUrl?: string;
  geminiApiKey?: string;
  defaultLayoutMode: LayoutMode;
  defaultPageMargins: PageMarginPreset;
  hapticsEnabled: boolean;
  layoutDefaultMigratedV2?: boolean;
}

