import { EditorStats } from '@/types/document';
import { stripHtml } from '@/utils/docHelpers';

const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&mdash;': '—',
  '&ndash;': '–',
  '&hellip;': '…',
  '&bull;': '•',
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rdquo;': '”',
  '&ldquo;': '“',
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp|mdash|ndash|hellip|bull|rsquo|lsquo|rdquo|ldquo);/gi, (match) => {
      const lower = match.toLowerCase();
      return ENTITY_MAP[lower] ?? match;
    })
    .replace(/&#(\d+);/g, (_, code: string) => {
      const num = Number.parseInt(code, 10);
      return Number.isFinite(num) ? String.fromCodePoint(num) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const num = Number.parseInt(hex, 16);
      return Number.isFinite(num) ? String.fromCodePoint(num) : '';
    });
}

export function stripHtmlToMultilineText(html: string): string {
  if (!html) return '';
  const withBreaks = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|div|h1|h2|h3|h4|li|blockquote|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(withBreaks)
    .replace(/\u200B/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function computeEditorStats(html: string): EditorStats {
  const plain = stripHtmlToMultilineText(html);
  const singleLine = stripHtml(html);
  const words = singleLine ? singleLine.split(/\s+/).filter(Boolean).length : 0;
  const chars = plain.replace(/\n/g, '').length;
  const paragraphs = plain
    ? plain
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean).length
    : 0;
  const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
  return {
    wordCount: words,
    charCount: chars,
    paragraphCount: paragraphs,
    readingMinutes,
  };
}

export function plainTextToHtml(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '<p><br></p>';
  const escape = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  return trimmed
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block
        .split('\n')
        .map((line) => escape(line.trim()))
        .join('<br>');
      return `<p>${lines}</p>`;
    })
    .join('');
}

export function sanitizeFilename(title: string, extension: string): string {
  const base = title
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 64);
  const safeBase = base || 'Untitled_Document';
  return `${safeBase}.${extension.replace(/^\./, '')}`;
}
