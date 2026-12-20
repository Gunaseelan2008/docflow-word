import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

import { decodeHtmlEntities } from '@/utils/htmlHelpers';

type AlignmentValue = (typeof AlignmentType)[keyof typeof AlignmentType];
type HeadingValue = (typeof HeadingLevel)[keyof typeof HeadingLevel];

interface RunStyle {
  bold?: boolean;
  italics?: boolean;
  underline?: boolean;
  strike?: boolean;
  subScript?: boolean;
  superScript?: boolean;
  color?: string;
  font?: string;
  size?: number;
}

interface HtmlToken {
  type: 'open' | 'close' | 'self' | 'text';
  tag?: string;
  attrs?: Record<string, string>;
  text?: string;
}

const VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link']);

function parseAttrs(rawAttrs: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = val;
  }
  return attrs;
}

function tokenizeHtml(html: string): HtmlToken[] {
  const tokens: HtmlToken[] = [];
  const tagRegex = /<\/?([a-zA-Z0-9]+)([^>]*)>/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(html)) !== null) {
    if (match.index > lastIndex) {
      const rawText = html.slice(lastIndex, match.index);
      if (rawText) {
        tokens.push({ type: 'text', text: rawText });
      }
    }

    const fullTag = match[0];
    const tag = match[1].toLowerCase();
    const rawAttrs = match[2] ?? '';
    const isClosing = fullTag.startsWith('</');
    const isSelfClosing = fullTag.endsWith('/>') || VOID_TAGS.has(tag);

    if (isClosing) {
      tokens.push({ type: 'close', tag });
    } else {
      tokens.push({
        type: isSelfClosing ? 'self' : 'open',
        tag,
        attrs: parseAttrs(rawAttrs),
      });
    }
    lastIndex = tagRegex.lastIndex;
  }

  if (lastIndex < html.length) {
    const tail = html.slice(lastIndex);
    if (tail) tokens.push({ type: 'text', text: tail });
  }

  return tokens;
}

function normalizeColorToHex(rawColor?: string): string | undefined {
  if (!rawColor) return undefined;
  const trimmed = rawColor.trim();
  const hexMatch = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(trimmed);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3) {
      return `${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`.toUpperCase();
    }
    return hex.toUpperCase();
  }

  const rgbMatch = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/.exec(trimmed);
  if (rgbMatch) {
    const toHex = (val: string) =>
      Math.max(0, Math.min(255, Number.parseInt(val, 10)))
        .toString(16)
        .padStart(2, '0')
        .toUpperCase();
    return `${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`;
  }
  return undefined;
}

function parseStyleString(styleAttr?: string): Record<string, string> {
  const styles: Record<string, string> = {};
  if (!styleAttr) return styles;
  for (const part of styleAttr.split(';')) {
    const idx = part.indexOf(':');
    if (idx === -1) continue;
    const prop = part.slice(0, idx).trim().toLowerCase();
    const val = part.slice(idx + 1).trim();
    if (prop && val) styles[prop] = val;
  }
  return styles;
}

function mapAlignment(align?: string): AlignmentValue | undefined {
  switch (align?.toLowerCase()) {
    case 'center':
      return AlignmentType.CENTER;
    case 'right':
      return AlignmentType.RIGHT;
    case 'justify':
      return AlignmentType.JUSTIFIED;
    case 'left':
      return AlignmentType.LEFT;
    default:
      return undefined;
  }
}

function mapHeading(tag?: string): HeadingValue | undefined {
  switch (tag) {
    case 'h1':
      return HeadingLevel.HEADING_1;
    case 'h2':
      return HeadingLevel.HEADING_2;
    case 'h3':
      return HeadingLevel.HEADING_3;
    default:
      return undefined;
  }
}

export function buildDocxDocument(title: string, html: string): Document {
  const tokens = tokenizeHtml(html || '<p></p>');
  const bodyChildren: (Paragraph | Table)[] = [];

  const styleStack: RunStyle[] = [{}];
  const listStack: { type: 'ul' | 'ol'; numberingRef: string }[] = [];

  // Table accumulator state
  let inTable = false;
  let tableRows: TableRow[] = [];
  let currentRowCells: TableCell[] = [];
  let currentCellParas: Paragraph[] = [];
  let inCell = false;
  let isHeaderCell = false;
  let currentCellBg: string | undefined;

  let currentRuns: TextRun[] = [];
  let currentHeading: HeadingValue | undefined;
  let currentAlignment: AlignmentValue | undefined;
  let currentListType: 'ul' | 'ol' | undefined;
  let currentNumberingRef = 'docflow-decimal';
  let currentBidirectional = false;
  let inBlock = false;

  const getNumberingRef = (styleAttr?: string): string => {
    switch (styleAttr) {
      case 'decimal-paren':
        return 'docflow-decimal-paren';
      case 'upper-roman':
        return 'docflow-upper-roman';
      case 'upper-alpha':
        return 'docflow-upper-alpha';
      case 'lower-alpha-paren':
        return 'docflow-lower-alpha-paren';
      case 'lower-alpha':
        return 'docflow-lower-alpha';
      case 'lower-roman':
        return 'docflow-lower-roman';
      default:
        return 'docflow-decimal';
    }
  };

  const getMergedStyle = (): RunStyle => {
    return styleStack.reduce<RunStyle>((acc, cur) => ({ ...acc, ...cur }), {});
  };

  const flushParagraph = (force = false) => {
    if (!inBlock && !force && currentRuns.length === 0) return;

    const runs = currentRuns.length > 0 ? currentRuns : [new TextRun({ text: '' })];
    const listLevel = Math.max(0, listStack.length - 1);

    const para = new Paragraph({
      children: runs,
      heading: currentHeading,
      alignment: currentAlignment,
      bidirectional: currentBidirectional || undefined,
      bullet: currentListType === 'ul' ? { level: listLevel } : undefined,
      numbering:
        currentListType === 'ol'
          ? { reference: currentNumberingRef, level: listLevel }
          : undefined,
      spacing: {
        after: inCell ? 40 : currentHeading ? 160 : 120,
        line: inCell ? 260 : 300,
      },
    });

    if (inCell) {
      currentCellParas.push(para);
    } else {
      bodyChildren.push(para);
    }

    currentRuns = [];
    currentHeading = undefined;
    currentAlignment = undefined;
    currentListType = undefined;
    currentNumberingRef = 'docflow-decimal';
    currentBidirectional = false;
    inBlock = false;
  };

  for (const token of tokens) {
    if (token.type === 'text') {
      const cleaned = decodeHtmlEntities(
        (token.text ?? '').replace(/\r?\n/g, ' ').replace(/\u200B/g, '')
      );
      if (!cleaned) continue;
      if (!inBlock && !cleaned.trim()) continue;
      if (!inBlock) inBlock = true;

      const style = getMergedStyle();
      currentRuns.push(
        new TextRun({
          text: cleaned,
          bold: style.bold,
          italics: style.italics,
          underline: style.underline ? {} : undefined,
          strike: style.strike,
          subScript: style.subScript,
          superScript: style.superScript,
          color: style.color,
          font: style.font,
          size: style.size,
        })
      );
      continue;
    }

    const tag = token.tag ?? '';

    if (token.type === 'self') {
      if (tag === 'br') {
        if (inBlock) {
          currentRuns.push(new TextRun({ break: 1 }));
        } else {
          flushParagraph(true);
        }
      } else if (tag === 'hr') {
        flushParagraph();
        if (!inCell) {
          bodyChildren.push(
            new Paragraph({
              thematicBreak: true,
              spacing: { before: 120, after: 120 },
            })
          );
        }
      }
      continue;
    }

    if (token.type === 'open') {
      const attrs = token.attrs ?? {};
      const css = parseStyleString(attrs.style);

      if (tag === 'table') {
        flushParagraph();
        inTable = true;
        tableRows = [];
        continue;
      }

      if (tag === 'tr' && inTable) {
        currentRowCells = [];
        continue;
      }

      if ((tag === 'th' || tag === 'td') && inTable) {
        inCell = true;
        isHeaderCell = tag === 'th';
        currentCellParas = [];
        currentCellBg = normalizeColorToHex(css['background-color'] ?? css.background);
        currentAlignment = mapAlignment(css['text-align'] ?? attrs.align);
        const cellStyle: RunStyle = {};
        if (isHeaderCell) cellStyle.bold = true;
        const cHex = normalizeColorToHex(css.color ?? attrs.color);
        if (cHex) cellStyle.color = cHex;
        styleStack.push(cellStyle);
        continue;
      }

      if (tag === 'ul' || tag === 'ol') {
        flushParagraph();
        listStack.push({
          type: tag,
          numberingRef: getNumberingRef(attrs['data-numbering']),
        });
        continue;
      }

      if (tag === 'p' || tag === 'div' || tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'blockquote' || tag === 'li') {
        flushParagraph();
        inBlock = true;
        currentHeading = mapHeading(tag);
        currentAlignment = mapAlignment(css['text-align'] ?? attrs.align);
        currentBidirectional = attrs.dir === 'rtl' || css.direction === 'rtl';
        if (tag === 'li') {
          const top = listStack[listStack.length - 1];
          currentListType = top?.type ?? 'ul';
          currentNumberingRef = top?.numberingRef ?? 'docflow-decimal';
        }
        continue;
      }

      const nextStyle: RunStyle = {};
      if (tag === 'b' || tag === 'strong') nextStyle.bold = true;
      if (tag === 'i' || tag === 'em') nextStyle.italics = true;
      if (tag === 'u') nextStyle.underline = true;
      if (tag === 's' || tag === 'strike' || tag === 'del') nextStyle.strike = true;
      if (tag === 'sub') nextStyle.subScript = true;
      if (tag === 'sup') nextStyle.superScript = true;

      if (css['font-family']) {
        const primaryFont = css['font-family'].split(',')[0]?.replace(/['"]/g, '').trim();
        if (primaryFont) nextStyle.font = primaryFont;
      }
      if (css['font-size']) {
        const pxMatch = /^(\d+(?:\.\d+)?)px$/i.exec(css['font-size'].trim());
        if (pxMatch) {
          nextStyle.size = Math.round(Number.parseFloat(pxMatch[1]) * 1.5);
        }
      }

      const colorHex = normalizeColorToHex(css.color ?? attrs.color);
      if (colorHex) nextStyle.color = colorHex;

      if (css['font-weight'] === 'bold' || css['font-weight'] === '700') {
        nextStyle.bold = true;
      }
      if (css['font-style'] === 'italic') {
        nextStyle.italics = true;
      }
      if (css['text-decoration']?.includes('underline')) {
        nextStyle.underline = true;
      }
      if (css['text-decoration']?.includes('line-through')) {
        nextStyle.strike = true;
      }

      styleStack.push(nextStyle);
      continue;
    }

    if (token.type === 'close') {
      if ((tag === 'th' || tag === 'td') && inTable) {
        flushParagraph(currentCellParas.length === 0 && currentRuns.length > 0);
        if (currentCellParas.length === 0) {
          currentCellParas.push(new Paragraph({ children: [new TextRun({ text: '' })] }));
        }
        const fillHex = currentCellBg ?? (isHeaderCell ? 'F1F5F9' : undefined);
        currentRowCells.push(
          new TableCell({
            children: currentCellParas,
            shading: fillHex
              ? { type: ShadingType.CLEAR, color: 'auto', fill: fillHex }
              : undefined,
            margins: { top: 80, bottom: 80, left: 110, right: 110 },
          })
        );
        currentCellParas = [];
        inCell = false;
        isHeaderCell = false;
        currentCellBg = undefined;
        if (styleStack.length > 1) styleStack.pop();
        continue;
      }

      if (tag === 'tr' && inTable) {
        if (currentRowCells.length > 0) {
          tableRows.push(new TableRow({ children: currentRowCells }));
        }
        currentRowCells = [];
        continue;
      }

      if (tag === 'table' && inTable) {
        if (tableRows.length > 0) {
          bodyChildren.push(
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
                insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              },
              rows: tableRows,
            })
          );
          bodyChildren.push(new Paragraph({ children: [new TextRun({ text: '' })] }));
        }
        inTable = false;
        tableRows = [];
        continue;
      }

      if (tag === 'ul' || tag === 'ol') {
        flushParagraph();
        listStack.pop();
        continue;
      }

      if (tag === 'p' || tag === 'div' || tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'blockquote' || tag === 'li') {
        flushParagraph();
        continue;
      }

      if (styleStack.length > 1) {
        styleStack.pop();
      }
    }
  }

  flushParagraph();

  if (bodyChildren.length === 0) {
    bodyChildren.push(new Paragraph({ children: [new TextRun({ text: '' })] }));
  }

  return new Document({
    title: title || 'Untitled Document',
    creator: 'DocFlow Word',
    numbering: {
      config: [
        {
          reference: 'docflow-decimal',
          levels: [
            { level: 0, format: 'decimal', text: '%1.', alignment: AlignmentType.START },
            { level: 1, format: 'lowerLetter', text: '%2.', alignment: AlignmentType.START },
          ],
        },
        {
          reference: 'docflow-decimal-paren',
          levels: [
            { level: 0, format: 'decimal', text: '%1)', alignment: AlignmentType.START },
            { level: 1, format: 'lowerLetter', text: '%2)', alignment: AlignmentType.START },
          ],
        },
        {
          reference: 'docflow-upper-roman',
          levels: [
            { level: 0, format: 'upperRoman', text: '%1.', alignment: AlignmentType.START },
            { level: 1, format: 'lowerRoman', text: '%2.', alignment: AlignmentType.START },
          ],
        },
        {
          reference: 'docflow-upper-alpha',
          levels: [
            { level: 0, format: 'upperLetter', text: '%1.', alignment: AlignmentType.START },
            { level: 1, format: 'lowerLetter', text: '%2.', alignment: AlignmentType.START },
          ],
        },
        {
          reference: 'docflow-lower-alpha-paren',
          levels: [
            { level: 0, format: 'lowerLetter', text: '%1)', alignment: AlignmentType.START },
            { level: 1, format: 'lowerRoman', text: '%2)', alignment: AlignmentType.START },
          ],
        },
        {
          reference: 'docflow-lower-alpha',
          levels: [
            { level: 0, format: 'lowerLetter', text: '%1.', alignment: AlignmentType.START },
            { level: 1, format: 'lowerRoman', text: '%2.', alignment: AlignmentType.START },
          ],
        },
        {
          reference: 'docflow-lower-roman',
          levels: [
            { level: 0, format: 'lowerRoman', text: '%1.', alignment: AlignmentType.START },
            { level: 1, format: 'decimal', text: '%2.', alignment: AlignmentType.START },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {},
        children: bodyChildren,
      },
    ],
  });
}
