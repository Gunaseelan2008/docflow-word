import type { Doc, SortOrder } from '@/types/document';

export function stripHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|h1|h2|h3|h4|li|tr)>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function computeWordCount(html: string): number {
  const text = stripHtml(html);
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

export function buildPreview(html: string, maxLength = 120): string {
  const text = stripHtml(html);
  if (!text) return 'Empty document — tap to start writing';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  const diffMs = Math.max(0, now - timestamp);
  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date(now).getFullYear() ? 'numeric' : undefined,
  });
}

export function filterAndSortDocs(
  docs: Doc[],
  options: {
    query?: string;
    sortOrder?: SortOrder;
    onlyShared?: boolean;
    sharedPermission?: 'all' | 'edit' | 'view';
    sourceFilter?: 'all' | 'device' | 'shared' | 'cloud';
  }
): Doc[] {
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();
  const sortOrder = options.sortOrder ?? 'updated-desc';

  const filtered = docs.filter((doc) => {
    if (options.onlyShared && !doc.isShared) return false;
    if (
      options.sharedPermission &&
      options.sharedPermission !== 'all' &&
      doc.sharedPermission !== options.sharedPermission
    ) {
      return false;
    }
    if (options.sourceFilter && options.sourceFilter !== 'all' && doc.source !== options.sourceFilter) {
      return false;
    }
    if (!normalizedQuery) return true;

    const haystacks = [
      doc.title,
      doc.preview,
      doc.folderName,
      doc.sharedBy ?? '',
    ];
    return haystacks.some((h) => h.toLowerCase().includes(normalizedQuery));
  });

  return [...filtered].sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }
    switch (sortOrder) {
      case 'updated-asc':
        return a.updatedAt - b.updatedAt;
      case 'title-asc':
        return a.title.localeCompare(b.title);
      case 'updated-desc':
      default:
        return b.updatedAt - a.updatedAt;
    }
  });
}

export function generateDocId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `doc_${Date.now().toString(36)}_${rand}`;
}
