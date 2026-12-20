import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { PageMarginPreset, PageOrientation, PageSizePreset } from '@/types/document';
import { sanitizeFilename } from '@/utils/htmlHelpers';

const MARGIN_MM: Record<PageMarginPreset, string> = {
  narrow: '12mm',
  moderate: '16mm',
  normal: '20mm',
  wide: '28mm',
};

const PAGE_SIZE_CSS: Record<PageSizePreset, string> = {
  a4: 'A4',
  letter: 'Letter',
  legal: 'Legal',
};

export interface PdfExportOptions {
  orientation?: PageOrientation;
  pageSize?: PageSizePreset;
}

function escapeHtmlTitle(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildPrintableHtml(
  title: string,
  bodyHtml: string,
  margins: PageMarginPreset = 'normal',
  options?: PdfExportOptions
): string {
  const margin = MARGIN_MM[margins] ?? MARGIN_MM.normal;
  const pageSizeCss = PAGE_SIZE_CSS[options?.pageSize ?? 'a4'];
  const orientCss = options?.orientation === 'landscape' ? ' landscape' : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtmlTitle(title || 'Document')}</title>
  <style>
    @page {
      size: ${pageSizeCss}${orientCss};
      margin: ${margin};
    }
    * {
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #111827;
      font-size: 11.5pt;
      line-height: 1.55;
      margin: 0;
      padding: 0;
      word-wrap: break-word;
    }
    h1 {
      font-size: 21pt;
      line-height: 1.25;
      margin: 0 0 10pt;
      color: #0F172A;
    }
    h2 {
      font-size: 15.5pt;
      line-height: 1.3;
      margin: 14pt 0 6pt;
      color: #1E293B;
    }
    h3 {
      font-size: 12.5pt;
      line-height: 1.35;
      margin: 11pt 0 5pt;
      color: #334155;
    }
    p {
      margin: 0 0 8pt;
    }
    ul, ol {
      margin: 0 0 9pt;
      padding-left: 18pt;
    }
    li {
      margin-bottom: 3pt;
    }
    blockquote {
      margin: 8pt 0;
      padding: 8pt 12pt;
      border-left: 3pt solid #185ABD;
      background: #F1F5F9;
      color: #1E293B;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10pt 0;
    }
    th, td {
      border: 1px solid #CBD5E1;
      padding: 6pt 8pt;
      text-align: left;
    }
    th {
      background: #F8FAFC;
      font-weight: 600;
    }
    thead[style*="background"] th:not([style*="background"]),
    tr[style*="background"] th:not([style*="background"]),
    thead[bgcolor] th:not([style*="background"]),
    tr[bgcolor] th:not([style*="background"]) {
      background: transparent;
      color: inherit;
    }
    h1, h2, h3, h4 {
      page-break-after: avoid;
      break-after: avoid;
    }
    tr, blockquote, .doc-callout, .doc-textbox {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    hr {
      border: none;
      border-top: 1px solid #CBD5E1;
      margin: 12pt 0;
    }
    .doc-page-break {
      page-break-before: always;
      break-before: page;
    }
    ul[data-bullet="disc"] { list-style-type: disc; }
    ul[data-bullet="circle"] { list-style-type: circle; }
    ul[data-bullet="square"] { list-style-type: square; }
    ul[data-bullet="diamond"] { list-style-type: '❖  '; }
    ul[data-bullet="arrow"] { list-style-type: '➢  '; }
    ul[data-bullet="check"] { list-style-type: '✓  '; }
    ol[data-numbering="decimal"] { list-style-type: decimal; }
    ol[data-numbering="upper-roman"] { list-style-type: upper-roman; }
    ol[data-numbering="upper-alpha"] { list-style-type: upper-alpha; }
    ol[data-numbering="lower-alpha"] { list-style-type: lower-alpha; }
    ol[data-numbering="lower-roman"] { list-style-type: lower-roman; }
    ol[data-numbering="decimal-paren"] { list-style: none; counter-reset: pdf-num; }
    ol[data-numbering="decimal-paren"] > li { counter-increment: pdf-num; }
    ol[data-numbering="decimal-paren"] > li::before { content: counter(pdf-num) ") "; }
    ol[data-numbering="lower-alpha-paren"] { list-style: none; counter-reset: pdf-num; }
    ol[data-numbering="lower-alpha-paren"] > li { counter-increment: pdf-num; }
    ol[data-numbering="lower-alpha-paren"] > li::before { content: counter(pdf-num, lower-alpha) ") "; }
    .doc-textbox {
      margin: 8pt 0;
      padding: 8pt 10pt;
      border: 1.2pt solid #185ABD;
      background: #F8FAFC;
      border-radius: 4pt;
    }
    .doc-shape {
      display: inline-block;
      margin: 6pt 0;
      padding: 8pt 14pt;
      background: #DBEAFE;
      border: 1.5pt solid #185ABD;
      color: #1E3A8A;
      font-weight: 600;
    }
    .doc-comment {
      margin: 6pt 0;
      padding: 6pt 10pt;
      border-left: 3pt solid #F59E0B;
      background: #FEF3C7;
      color: #78350F;
      font-size: 9.5pt;
    }
    img, .doc-drawing {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 6pt 0;
    }
    sub { font-size: 0.72em; vertical-align: sub; }
    sup { font-size: 0.72em; vertical-align: super; }
    [dir="rtl"] { direction: rtl; text-align: right; }
    p.ws-no-spacing { margin: 0; line-height: 1.05; }
    p.ws-title { font-size: 24pt; font-weight: 700; margin: 0 0 4pt; }
    p.ws-subtitle { font-size: 13pt; color: #64748B; margin: 0 0 10pt; }
    blockquote.ws-intense-quote {
      border-left: none;
      border-top: 1.5pt solid #185ABD;
      border-bottom: 1.5pt solid #185ABD;
      background: transparent;
      color: #185ABD;
      text-align: center;
      font-style: italic;
    }
  </style>
</head>
<body>
  ${bodyHtml || '<p></p>'}
</body>
</html>`;
}

export async function exportDocumentAsPdf(
  title: string,
  html: string,
  margins: PageMarginPreset = 'normal',
  options?: PdfExportOptions
): Promise<{ filename: string; uri?: string }> {
  const printableHtml = buildPrintableHtml(title, html, margins, options);
  const filename = sanitizeFilename(title, 'pdf');

  if (Platform.OS === 'web') {
    await Print.printAsync({ html: printableHtml });
    return { filename };
  }

  const printed = await Print.printToFileAsync({
    html: printableHtml,
    base64: true,
  });

  let shareUri = printed.uri;
  if (printed.base64) {
    const targetFile = new File(Paths.cache, filename);
    if (targetFile.exists) {
      targetFile.delete();
    }
    targetFile.create({ overwrite: true });
    await targetFile.write(printed.base64, { encoding: 'base64' });
    shareUri = targetFile.uri;
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(shareUri, {
      mimeType: 'application/pdf',
      dialogTitle: `Share ${filename}`,
      UTI: 'com.adobe.pdf',
    });
  }

  return { filename, uri: shareUri };
}
