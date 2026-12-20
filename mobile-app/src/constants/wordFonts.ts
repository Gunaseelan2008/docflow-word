import {
  BulletStyle,
  NumberingStyle,
  WordStylePreset,
} from '@/types/document';

export interface WordFontItem {
  id: string;
  name: string;
  role?: '(Headings)' | '(Body)';
  cssStack: string;
  rnFontFamily?: string;
}

export const THEME_FONTS: WordFontItem[] = [
  {
    id: 'theme-aptos-display',
    name: 'Aptos Display',
    role: '(Headings)',
    cssStack: '"Aptos Display", "Segoe UI", Roboto, sans-serif',
  },
  {
    id: 'theme-aptos-body',
    name: 'Aptos',
    role: '(Body)',
    cssStack: 'Aptos, "Segoe UI", Roboto, sans-serif',
  },
  {
    id: 'theme-tnr-headings',
    name: 'Times New Roman',
    role: '(Headings)',
    cssStack: '"Times New Roman", Times, Georgia, serif',
    rnFontFamily: 'serif',
  },
  {
    id: 'theme-tnr-body',
    name: 'Times New Roman',
    role: '(Body)',
    cssStack: '"Times New Roman", Times, Georgia, serif',
    rnFontFamily: 'serif',
  },
];

export const ALL_FONTS: WordFontItem[] = [
  {
    id: 'font-abadi',
    name: 'Abadi',
    cssStack: 'Abadi, "Segoe UI", Arial, sans-serif',
  },
  {
    id: 'font-abadi-extralight',
    name: 'Abadi ExtraLight',
    cssStack: '"Abadi ExtraLight", Abadi, "Segoe UI", sans-serif',
  },
  {
    id: 'font-adlam-display',
    name: 'ADLaM Display',
    cssStack: '"ADLaM Display", "Trebuchet MS", "Segoe UI", sans-serif',
  },
  {
    id: 'font-agency-fb',
    name: 'Agency FB',
    cssStack: '"Agency FB", Impact, "Arial Narrow", sans-serif',
  },
  {
    id: 'font-aptos',
    name: 'Aptos',
    cssStack: 'Aptos, "Segoe UI", Roboto, sans-serif',
  },
  {
    id: 'font-aptos-display',
    name: 'Aptos Display',
    cssStack: '"Aptos Display", "Segoe UI", Roboto, sans-serif',
  },
  {
    id: 'font-arial',
    name: 'Arial',
    cssStack: 'Arial, Helvetica, sans-serif',
  },
  {
    id: 'font-calibri',
    name: 'Calibri',
    cssStack: 'Calibri, "Segoe UI", Roboto, sans-serif',
  },
  {
    id: 'font-cambria',
    name: 'Cambria',
    cssStack: 'Cambria, Georgia, serif',
    rnFontFamily: 'serif',
  },
  {
    id: 'font-comic-sans',
    name: 'Comic Sans MS',
    cssStack: '"Comic Sans MS", "Chalkboard SE", cursive, sans-serif',
  },
  {
    id: 'font-consolas',
    name: 'Consolas',
    cssStack: 'Consolas, ui-monospace, "Courier New", monospace',
    rnFontFamily: 'monospace',
  },
  {
    id: 'font-courier-new',
    name: 'Courier New',
    cssStack: '"Courier New", Courier, monospace',
    rnFontFamily: 'monospace',
  },
  {
    id: 'font-garamond',
    name: 'Garamond',
    cssStack: 'Garamond, Georgia, serif',
    rnFontFamily: 'serif',
  },
  {
    id: 'font-georgia',
    name: 'Georgia',
    cssStack: 'Georgia, "Times New Roman", serif',
    rnFontFamily: 'serif',
  },
  {
    id: 'font-impact',
    name: 'Impact',
    cssStack: 'Impact, "Arial Black", sans-serif',
  },
  {
    id: 'font-palatino',
    name: 'Palatino Linotype',
    cssStack: '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif',
    rnFontFamily: 'serif',
  },
  {
    id: 'font-segoe-ui',
    name: 'Segoe UI',
    cssStack: '"Segoe UI", Roboto, Helvetica, sans-serif',
  },
  {
    id: 'font-tahoma',
    name: 'Tahoma',
    cssStack: 'Tahoma, Verdana, sans-serif',
  },
  {
    id: 'font-times-new-roman',
    name: 'Times New Roman',
    cssStack: '"Times New Roman", Times, Georgia, serif',
    rnFontFamily: 'serif',
  },
  {
    id: 'font-trebuchet',
    name: 'Trebuchet MS',
    cssStack: '"Trebuchet MS", Helvetica, sans-serif',
  },
  {
    id: 'font-verdana',
    name: 'Verdana',
    cssStack: 'Verdana, Geneva, sans-serif',
  },
];

export const WORD_FONT_SIZES: number[] = [
  8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72,
];

export const WORD_LINE_SPACINGS: number[] = [
  1.0, 1.15, 1.16, 1.5, 2.0, 2.5, 3.0,
];

export const BULLET_STYLE_OPTIONS: {
  key: BulletStyle;
  label: string;
  symbol: string;
}[] = [
  { key: 'none', label: 'None', symbol: 'None' },
  { key: 'disc', label: 'Filled Circle', symbol: '•' },
  { key: 'circle', label: 'Hollow Circle', symbol: '○' },
  { key: 'square', label: 'Filled Square', symbol: '▪' },
  { key: 'diamond', label: 'Four Diamond', symbol: '❖' },
  { key: 'arrow', label: 'Arrowhead', symbol: '➢' },
  { key: 'check', label: 'Checkmark', symbol: '✓' },
];

export const NUMBERING_STYLE_OPTIONS: {
  key: NumberingStyle;
  label: string;
  lines: string[];
}[] = [
  { key: 'none', label: 'None', lines: [] },
  { key: 'decimal', label: '1. 2. 3.', lines: ['1.', '2.', '3.'] },
  { key: 'decimal-paren', label: '1) 2) 3)', lines: ['1)', '2)', '3)'] },
  { key: 'upper-roman', label: 'I. II. III.', lines: ['I.', 'II.', 'III.'] },
  { key: 'upper-alpha', label: 'A. B. C.', lines: ['A.', 'B.', 'C.'] },
  { key: 'lower-alpha-paren', label: 'a) b) c)', lines: ['a)', 'b)', 'c)'] },
  { key: 'lower-alpha', label: 'a. b. c.', lines: ['a.', 'b.', 'c.'] },
  { key: 'lower-roman', label: 'i. ii. iii.', lines: ['i.', 'ii.', 'iii.'] },
];

export const WORD_STYLE_PRESETS: {
  key: WordStylePreset;
  label: string;
  fontSize: number;
  fontWeight: '400' | '500' | '600' | '700' | '800';
  italic?: boolean;
  color?: string;
}[] = [
  { key: 'normal', label: 'Normal', fontSize: 14, fontWeight: '400' },
  { key: 'noSpacing', label: 'No Spacing', fontSize: 14, fontWeight: '400' },
  { key: 'h1', label: 'Heading 1', fontSize: 20, fontWeight: '700', color: '#185ABD' },
  { key: 'h2', label: 'Heading 2', fontSize: 17, fontWeight: '700', color: '#1E40AF' },
  { key: 'h3', label: 'Heading 3', fontSize: 15, fontWeight: '600', color: '#334155' },
  { key: 'title', label: 'Title', fontSize: 24, fontWeight: '700', color: '#0F172A' },
  { key: 'subtitle', label: 'Subtitle', fontSize: 15, fontWeight: '400', italic: true, color: '#64748B' },
  { key: 'quote', label: 'Quote', fontSize: 14, fontWeight: '500', italic: true, color: '#475569' },
  { key: 'intenseQuote', label: 'Intense Quote', fontSize: 14, fontWeight: '600', italic: true, color: '#185ABD' },
];

export const WORD_THEME_COLORS: string[][] = [
  ['#FFFFFF', '#000000', '#E7E6E6', '#44546A', '#185ABD', '#ED7D31', '#A5A5A5', '#FFC000', '#4472C4', '#70AD47'],
  ['#F2F2F2', '#7F7F7F', '#D0CECE', '#D6DCE4', '#D9E1F2', '#FCE4D6', '#EDEDED', '#FFF2CC', '#D9E2F3', '#E2EFDA'],
  ['#D9D9D9', '#595959', '#AEAAAA', '#ACB9CA', '#B4C6E7', '#F8CBAD', '#DBDBDB', '#FFE699', '#B4C7E7', '#C6E0B4'],
  ['#BFBFBF', '#404040', '#757171', '#8497B0', '#8EA9DB', '#F4B084', '#C9C9C9', '#FFD966', '#8FAADC', '#A9D08E'],
  ['#7F7F7F', '#262626', '#3A3838', '#333F4F', '#2F5597', '#C65911', '#7B7B7B', '#BF8F00', '#2F5496', '#548235'],
];

export const WORD_STANDARD_COLORS: string[] = [
  '#C00000',
  '#FF0000',
  '#FFC000',
  '#FFFF00',
  '#92D050',
  '#00B050',
  '#00B0F0',
  '#0070C0',
  '#002060',
  '#7030A0',
];

export const WORD_HIGHLIGHT_COLORS: { label: string; value: string }[] = [
  { label: 'No Color', value: 'transparent' },
  { label: 'Yellow', value: '#FFFF00' },
  { label: 'Bright Green', value: '#00FF00' },
  { label: 'Turquoise', value: '#00FFFF' },
  { label: 'Pink', value: '#FF00FF' },
  { label: 'Blue', value: '#0000FF' },
  { label: 'Red', value: '#FF0000' },
  { label: 'Dark Blue', value: '#000080' },
  { label: 'Teal', value: '#008080' },
  { label: 'Green', value: '#008000' },
  { label: 'Violet', value: '#800080' },
  { label: 'Dark Red', value: '#800000' },
  { label: 'Dark Yellow', value: '#808000' },
  { label: 'Gray 50%', value: '#808080' },
  { label: 'Gray 25%', value: '#C0C0C0' },
];

export const WORD_DRAW_COLORS: string[] = [
  '#000000',
  '#185ABD',
  '#DC2626',
  '#16A34A',
  '#D97706',
  '#7C3AED',
  '#FFFF00',
  '#00B0F0',
];

export const WORD_SYMBOLS: string[] = [
  '₹', '$', '€', '£', '¥', '©', '®', '™', '°', '±', '×', '÷', '≠', '≤', '≥', '√', '∞', '→', '←', '★', '✓',
];
