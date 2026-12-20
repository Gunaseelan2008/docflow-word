import { EditorAppearanceConfig } from '@/components/editor/editorBridgeTypes';

export function buildEditorBootstrapHtml(
  initialHtml: string,
  config: EditorAppearanceConfig
): string {
  const safeInitial = JSON.stringify(initialHtml || '<p><br></p>');
  const safeConfig = JSON.stringify(config);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    :root {
      --desk-bg: #FFFFFF;
      --paper-bg: #FFFFFF;
      --ink: #111827;
      --muted: #6B7280;
      --accent: #185ABD;
      --border: #E5E7EB;
      --blockquote-bg: #F1F5F9;
      --code-bg: #F3F4F6;
      --table-head: #F8FAFC;
      --page-pad-x: 20px;
      --page-pad-y: 22px;
      --doc-font: Aptos, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --doc-size: 16px;
      --doc-line: 1.16;
      --print-scale: 1;
      --sheet-w: 794px;
      --sheet-h: 1123px;
    }

    * {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
    }

    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      min-height: 100%;
      background: var(--desk-bg);
      color: var(--ink);
      font-family: var(--doc-font);
      overflow-x: auto;
      -webkit-text-size-adjust: 100%;
    }

    body[data-layout="reflow"] {
      overflow-x: hidden;
    }

    body[data-layout="print"] {
      padding: 14px 12px 64px;
      display: block;
    }

    #page-outer {
      width: 100%;
      position: relative;
    }

    body[data-layout="print"] #page-outer {
      margin: 0 auto;
      position: relative;
    }

    #page-sheet {
      width: 100%;
      position: relative;
      background: var(--paper-bg);
      color: var(--ink);
    }

    body[data-layout="print"] #page-sheet {
      width: var(--sheet-w);
      min-height: var(--sheet-h);
      transform: scale(var(--print-scale));
      transform-origin: top left;
      background: transparent;
      color: #111827;
      border: none;
      box-shadow: none;
      background-image: none;
      position: relative;
    }

    #page-cards-bg {
      display: none;
    }

    body[data-layout="print"] #page-cards-bg {
      display: block;
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 0;
    }

    .virtual-page-card {
      position: absolute;
      left: 0;
      width: 100%;
      background: #FFFFFF;
      border: 1px solid #D1D5DB;
      border-radius: 2px;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
    }

    .virtual-page-num {
      position: absolute;
      right: 20px;
      bottom: 12px;
      font-size: 11px;
      color: #9CA3AF;
      font-family: sans-serif;
    }

    #editor {
      position: relative;
      z-index: 1;
      outline: none;
      width: 100%;
      min-height: 76vh;
      padding: var(--page-pad-y) var(--page-pad-x) 110px;
      font-family: var(--doc-font);
      font-size: var(--doc-size);
      line-height: var(--doc-line);
      word-break: break-word;
      overflow-wrap: break-word;
      caret-color: var(--accent);
    }

    #editor[data-cols="2"] {
      column-count: 2;
      column-gap: 28px;
      column-rule: 1px solid var(--border);
    }

    #editor[data-cols="3"] {
      column-count: 3;
      column-gap: 22px;
      column-rule: 1px solid var(--border);
    }

    body[data-layout="print"] #editor {
      min-height: var(--sheet-h);
      padding-bottom: 72px;
      color: #111827;
      caret-color: #185ABD;
    }

    #editor:empty::before,
    #editor p:only-child:has(> br:only-child)::before {
      content: attr(data-placeholder);
      color: var(--muted);
      pointer-events: none;
    }

    body[data-marks="true"] #editor p::after,
    body[data-marks="true"] #editor h1::after,
    body[data-marks="true"] #editor h2::after,
    body[data-marks="true"] #editor h3::after,
    body[data-marks="true"] #editor li::after {
      content: ' ¶';
      color: #94A3B8;
      font-size: 0.85em;
      font-weight: 400;
      pointer-events: none;
    }

    #editor h1 {
      font-size: 1.7em;
      line-height: 1.24;
      font-weight: 700;
      margin: 0 0 0.45em;
    }

    #editor h2 {
      font-size: 1.32em;
      line-height: 1.3;
      font-weight: 700;
      margin: 0.85em 0 0.35em;
    }

    #editor h3 {
      font-size: 1.1em;
      line-height: 1.36;
      font-weight: 600;
      margin: 0.7em 0 0.3em;
    }

    #editor p {
      margin: 0 0 0.55em;
    }

    #editor [data-space-before="true"] {
      margin-top: 12pt !important;
    }

    #editor [data-no-space-after="true"] {
      margin-bottom: 0 !important;
    }

    #editor [data-indent="firstLine"] {
      text-indent: 36px;
      padding-left: 0;
    }

    #editor [data-indent="hanging"] {
      padding-left: 36px;
      text-indent: -36px;
    }

    #editor p.ws-no-spacing {
      margin: 0 !important;
      line-height: 1.05 !important;
    }

    #editor p.ws-title {
      font-size: 2.1em;
      line-height: 1.15;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0 0 0.25em;
    }

    #editor p.ws-subtitle {
      font-size: 1.18em;
      line-height: 1.35;
      font-weight: 400;
      color: #64748B;
      margin: 0 0 0.75em;
    }

    #editor blockquote.ws-intense-quote {
      border-left: none;
      border-top: 2px solid #185ABD;
      border-bottom: 2px solid #185ABD;
      background: transparent;
      color: #185ABD;
      font-style: italic;
      text-align: center;
      padding: 12px 24px;
      margin: 14px 20px;
      border-radius: 0;
    }

    #editor ul, #editor ol {
      margin: 0.3em 0 0.65em;
      padding-left: 1.65em;
    }

    #editor li {
      margin-bottom: 0.25em;
    }

    /* Bullet style variants */
    #editor ul[data-bullet="disc"] { list-style-type: disc; }
    #editor ul[data-bullet="circle"] { list-style-type: circle; }
    #editor ul[data-bullet="square"] { list-style-type: square; }
    #editor ul[data-bullet="diamond"] { list-style-type: '❖  '; }
    #editor ul[data-bullet="arrow"] { list-style-type: '➢  '; }
    #editor ul[data-bullet="check"] { list-style-type: '✓  '; }

    /* Numbering style variants */
    #editor ol[data-numbering="decimal"] { list-style-type: decimal; }
    #editor ol[data-numbering="upper-roman"] { list-style-type: upper-roman; }
    #editor ol[data-numbering="upper-alpha"] { list-style-type: upper-alpha; }
    #editor ol[data-numbering="lower-alpha"] { list-style-type: lower-alpha; }
    #editor ol[data-numbering="lower-roman"] { list-style-type: lower-roman; }

    #editor ol[data-numbering="decimal-paren"] {
      list-style: none;
      counter-reset: docflow-num;
      padding-left: 1.85em;
    }
    #editor ol[data-numbering="decimal-paren"] > li {
      counter-increment: docflow-num;
      position: relative;
    }
    #editor ol[data-numbering="decimal-paren"] > li::before {
      content: counter(docflow-num) ") ";
      position: absolute;
      left: -1.55em;
      font-variant-numeric: tabular-nums;
    }

    #editor ol[data-numbering="lower-alpha-paren"] {
      list-style: none;
      counter-reset: docflow-num;
      padding-left: 1.85em;
    }
    #editor ol[data-numbering="lower-alpha-paren"] > li {
      counter-increment: docflow-num;
      position: relative;
    }
    #editor ol[data-numbering="lower-alpha-paren"] > li::before {
      content: counter(docflow-num, lower-alpha) ") ";
      position: absolute;
      left: -1.55em;
    }

    #editor ul[data-checklist="true"] {
      list-style: none;
      padding-left: 0.2em;
    }

    #editor ul[data-checklist="true"] li {
      position: relative;
      padding-left: 28px;
      min-height: 24px;
    }

    #editor ul[data-checklist="true"] li::before {
      content: '';
      position: absolute;
      left: 0;
      top: 3px;
      width: 18px;
      height: 18px;
      border-radius: 5px;
      border: 2px solid var(--accent);
      background: transparent;
      cursor: pointer;
    }

    #editor ul[data-checklist="true"] li[data-checked="true"] {
      text-decoration: line-through;
      opacity: 0.65;
    }

    #editor ul[data-checklist="true"] li[data-checked="true"]::before {
      background: var(--accent);
      box-shadow: inset 0 0 0 3px #FFFFFF;
    }

    #editor blockquote {
      margin: 0.65em 0;
      padding: 10px 14px;
      border-left: 3.5px solid var(--accent);
      background: var(--blockquote-bg);
      border-radius: 0 8px 8px 0;
    }

    #editor .doc-callout {
      margin: 0.75em 0;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid rgba(24, 90, 189, 0.25);
      background: rgba(24, 90, 189, 0.08);
    }

    #editor .doc-callout[data-tone="tip"] {
      border-color: rgba(22, 163, 74, 0.28);
      background: rgba(22, 163, 74, 0.08);
    }

    #editor .doc-callout[data-tone="warn"] {
      border-color: rgba(217, 119, 6, 0.3);
      background: rgba(217, 119, 6, 0.1);
    }

    #editor .doc-textbox {
      margin: 0.75em 0;
      padding: 12px 14px;
      border: 1.5px solid #185ABD;
      border-radius: 6px;
      background: #F8FAFC;
      color: #0F172A;
      min-height: 44px;
    }

    #editor .doc-shape {
      margin: 0.8em 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 140px;
      min-height: 54px;
      padding: 10px 18px;
      background: #DBEAFE;
      border: 2px solid #185ABD;
      color: #1E3A8A;
      font-weight: 600;
      text-align: center;
    }

    #editor .doc-shape[data-shape="rounded"] { border-radius: 12px; }
    #editor .doc-shape[data-shape="circle"] { border-radius: 999px; min-width: 96px; min-height: 96px; }
    #editor .doc-shape[data-shape="banner"] {
      width: 100%;
      background: #185ABD;
      color: #FFFFFF;
      border-radius: 4px;
    }
    #editor .doc-shape[data-shape="arrow"] {
      border-radius: 4px 28px 28px 4px;
      background: #EFF6FF;
    }
    #editor .doc-shape[data-shape="diamond"] {
      border-style: dashed;
      background: #FEF3C7;
      border-color: #D97706;
      color: #92400E;
      border-radius: 8px;
    }

    #editor .doc-comment {
      margin: 0.65em 0;
      padding: 8px 12px;
      border-left: 4px solid #F59E0B;
      background: #FEF3C7;
      color: #78350F;
      border-radius: 0 6px 6px 0;
      font-size: 0.92em;
    }

    #editor img {
      max-width: 100%;
      height: auto;
      border-radius: 6px;
      margin: 8px 0;
      display: block;
    }

    #editor img.doc-drawing {
      border: 1px dashed rgba(24, 90, 189, 0.35);
      background: transparent;
    }

    #editor code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.9em;
      padding: 2px 5px;
      border-radius: 4px;
      background: var(--code-bg);
    }

    #editor sub { font-size: 0.72em; vertical-align: sub; }
    #editor sup { font-size: 0.72em; vertical-align: super; }

    #editor a {
      color: var(--accent);
      text-decoration: underline;
    }

    #editor hr {
      border: none;
      border-top: 1.5px solid var(--border);
      margin: 14px 0;
    }

    #editor .doc-page-break {
      margin: 18px 0;
      border-top: 2px dashed var(--accent);
      opacity: 0.55;
      text-align: center;
      position: relative;
      height: 16px;
      user-select: none;
    }

    #editor .doc-page-break::after {
      content: 'PAGE BREAK';
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--accent);
      background: var(--paper-bg);
      padding: 0 8px;
      position: relative;
      top: -9px;
    }

    body[data-layout="print"] #editor .doc-page-break {
      opacity: 0;
      height: 2px;
      margin: 0;
      border: none;
    }

    body[data-layout="print"] #editor .doc-page-break::after {
      content: '';
    }

    #editor table {
      width: 100%;
      border-collapse: collapse;
      margin: 0.75em 0;
      table-layout: fixed;
    }

    #editor th, #editor td {
      border: 1px solid var(--border);
      padding: 7px 9px;
      min-width: 48px;
      vertical-align: top;
    }

    #editor th {
      background: var(--table-head);
      font-weight: 600;
    }

    #editor thead[style*="background"] th:not([style*="background"]),
    #editor tr[style*="background"] th:not([style*="background"]),
    #editor thead[bgcolor] th:not([style*="background"]),
    #editor tr[bgcolor] th:not([style*="background"]) {
      background: transparent;
      color: inherit;
    }

    body[data-layout="print"] #editor [data-multipage-wrap="1"] {
      background: transparent !important;
      border-color: transparent !important;
      box-shadow: none !important;
    }

    #draw-layer {
      display: none;
      position: absolute;
      inset: 0;
      z-index: 50;
      background: rgba(24, 90, 189, 0.04);
      border: 2px dashed #185ABD;
      touch-action: none;
    }

    #draw-layer.active {
      display: block;
    }

    #draw-canvas {
      width: 100%;
      height: 100%;
      display: block;
      touch-action: none;
    }

    /* AI Modifying Live Effect */
    #ai-modify-overlay {
      display: none;
      position: absolute;
      inset: 0;
      z-index: 60;
      pointer-events: none;
      overflow: hidden;
      border-radius: 4px;
    }

    body[data-ai-modifying="true"] #ai-modify-overlay {
      display: block;
      animation: aiBorderGlow 1.8s ease-in-out infinite;
    }

    body[data-ai-modifying="true"] #editor > * {
      animation: aiContentPulse 1.5s ease-in-out infinite;
    }

    .ai-scan-beam {
      position: absolute;
      left: 0;
      right: 0;
      height: 160px;
      background: linear-gradient(
        to bottom,
        rgba(24, 90, 189, 0) 0%,
        rgba(24, 90, 189, 0.14) 42%,
        rgba(124, 58, 237, 0.22) 50%,
        rgba(24, 90, 189, 0.10) 58%,
        rgba(24, 90, 189, 0) 100%
      );
      border-bottom: 2px solid rgba(24, 90, 189, 0.45);
      animation: aiScanSweep 2.1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    }

    .ai-status-pill {
      position: fixed;
      top: 14px;
      left: 50%;
      transform: translateX(-50%);
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: linear-gradient(135deg, #185ABD 0%, #6D28D9 100%);
      color: #FFFFFF;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 13px;
      font-weight: 700;
      padding: 8px 16px;
      border-radius: 999px;
      box-shadow: 0 6px 20px rgba(24, 90, 189, 0.35);
      z-index: 90;
      white-space: nowrap;
    }

    .ai-status-dot {
      width: 8px;
      height: 8px;
      border-radius: 4px;
      background: #FDE047;
      animation: aiDotBlink 0.9s ease-in-out infinite;
    }

    @keyframes aiScanSweep {
      0% { transform: translateY(-180px); opacity: 0.7; }
      50% { opacity: 1; }
      100% { transform: translateY(1150px); opacity: 0.7; }
    }

    @keyframes aiBorderGlow {
      0%, 100% {
        box-shadow: inset 0 0 0 3px rgba(24, 90, 189, 0.45), inset 0 0 28px rgba(24, 90, 189, 0.14);
      }
      50% {
        box-shadow: inset 0 0 0 3px rgba(124, 58, 237, 0.65), inset 0 0 42px rgba(124, 58, 237, 0.22);
      }
    }

    @keyframes aiContentPulse {
      0%, 100% { opacity: 0.96; }
      50% { opacity: 0.62; }
    }

    @keyframes aiDotBlink {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.75); }
    }

    .ai-reveal-block {
      animation: aiBlockReveal 0.52s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    @keyframes aiBlockReveal {
      0% {
        opacity: 0;
        background-color: rgba(24, 90, 189, 0.12);
      }
      65% {
        opacity: 1;
        background-color: rgba(24, 90, 189, 0.06);
      }
      100% {
        opacity: 1;
        background-color: transparent;
      }
    }
  </style>
</head>
<body data-layout="reflow">
  <div id="page-outer">
    <div id="page-sheet">
      <div id="page-cards-bg" aria-hidden="true"></div>
      <div
        id="editor"
        contenteditable="true"
        spellcheck="true"
        autocorrect="on"
        autocapitalize="sentences"
        data-cols="1"
        data-placeholder="Start writing your document..."
      ></div>
      <div id="draw-layer">
        <canvas id="draw-canvas"></canvas>
      </div>
      <div id="ai-modify-overlay" aria-hidden="true">
        <div class="ai-scan-beam"></div>
        <div class="ai-status-pill">
          <span class="ai-status-dot"></span>
          <span id="ai-status-text">✨ AI is modifying your document…</span>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const editor = document.getElementById('editor');
      const pageOuter = document.getElementById('page-outer');
      const pageSheet = document.getElementById('page-sheet');
      const pageCardsBg = document.getElementById('page-cards-bg');
      const drawLayer = document.getElementById('draw-layer');
      const drawCanvas = document.getElementById('draw-canvas');
      const drawCtx = drawCanvas.getContext('2d');
      const aiStatusText = document.getElementById('ai-status-text');

      const PAGE_GAP = 22;
      let currentConfig = ${safeConfig};
      let savedRange = null;
      let undoStack = [];
      let redoStack = [];
      let lastSnapshot = '';
      let emitTimer = null;
      let pendingIncludeHtml = false;
      let revealCleanupTimer = null;
      let formatClipboard = null;
      let isComposing = false;
      let paginateRaf = null;
      let renderedPageCount = 0;
      let renderedSheetH = 0;
      let lastEmittedPageCount = 1;
      let currentPrintScale = 1;
      let currentSheetW = 794;
      let currentSheetH = 1123;
      let currentTotalSheetH = 1123;
      let blurRestoreTimer = null;

      // Pinch-to-zoom state
      let pinchStartDist = 0;
      let pinchStartZoom = 1;
      let isPinching = false;
      let zoomEmitTimer = null;

      // Drawing state
      let isDrawActive = false;
      let drawTool = 'pen';
      let drawColor = '#185ABD';
      let drawWidth = 4;
      let strokes = [];
      let activeStroke = null;

      try {
        document.execCommand('defaultParagraphSeparator', false, 'p');
      } catch (_) {}

      function postMessage(payload) {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        } else if (window.parent && window.parent !== window) {
          window.parent.postMessage(JSON.stringify(payload), '*');
        }
      }

      function getSheetDims(size, orientation) {
        const base = size === 'letter'
          ? { w: 816, h: 1056 }
          : size === 'legal'
            ? { w: 816, h: 1344 }
            : { w: 794, h: 1123 };
        if (orientation === 'landscape') {
          return { w: base.h, h: base.w };
        }
        return base;
      }

      function getPadY(isPrint) {
        const marginMap = isPrint
          ? { narrow: 36, moderate: 48, normal: 56, wide: 72 }
          : { narrow: 14, moderate: 18, normal: 22, wide: 26 };
        return marginMap[currentConfig.pageMargins || 'normal'] || marginMap.normal;
      }

      function getBoxInSheet(el) {
        const sr = pageSheet.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        const scale = currentPrintScale || 1;
        const top = (er.top - sr.top) / scale;
        const height = er.height / scale;
        return { top: top, height: height, bottom: top + height };
      }

      function updateOuterBounds() {
        const isPrint = currentConfig.layoutMode === 'print';
        if (isPrint) {
          const vw = Math.max(300, (currentConfig.viewportWidth || window.innerWidth || 390) - 24);
          const fitScale = Math.min(1, vw / currentSheetW);
          const z = Math.max(0.5, Math.min(2.2, currentConfig.zoomScale || 1));
          currentPrintScale = Math.max(0.28, fitScale * z);
          document.documentElement.style.setProperty('--print-scale', String(currentPrintScale));
          pageOuter.style.width = Math.round(currentSheetW * currentPrintScale) + 'px';
          pageOuter.style.height = Math.round(currentTotalSheetH * currentPrintScale) + 'px';
          pageOuter.style.minHeight = pageOuter.style.height;
        } else {
          currentPrintScale = 1;
          document.documentElement.style.setProperty('--print-scale', '1');
          pageOuter.style.width = '100%';
          pageOuter.style.height = '';
          pageOuter.style.minHeight = '';
        }
      }

      function clearAutoPagingStyles() {
        const paged = editor.querySelectorAll('[data-auto-paged="1"]');
        for (let i = 0; i < paged.length; i++) {
          const el = paged[i];
          const orig = el.getAttribute('data-orig-mt');
          const origPri = el.getAttribute('data-orig-mt-pri');
          if (orig) {
            el.style.setProperty('margin-top', orig, origPri || '');
          } else {
            el.style.removeProperty('margin-top');
          }
          el.removeAttribute('data-auto-paged');
          el.removeAttribute('data-orig-mt');
          el.removeAttribute('data-orig-mt-pri');
        }
        const wraps = editor.querySelectorAll('[data-multipage-wrap="1"]');
        for (let i = 0; i < wraps.length; i++) {
          wraps[i].removeAttribute('data-multipage-wrap');
        }
      }

      function getCleanEditorHtml() {
        const hasTemp =
          editor.querySelector('[data-auto-paged="1"]') ||
          editor.querySelector('[data-multipage-wrap="1"]') ||
          editor.querySelector('.ai-reveal-block');
        if (!hasTemp) return editor.innerHTML;
        const clone = editor.cloneNode(true);
        const paged = clone.querySelectorAll('[data-auto-paged="1"]');
        for (let i = 0; i < paged.length; i++) {
          const el = paged[i];
          const orig = el.getAttribute('data-orig-mt');
          const origPri = el.getAttribute('data-orig-mt-pri');
          if (orig) el.style.setProperty('margin-top', orig, origPri || '');
          else el.style.removeProperty('margin-top');
          el.removeAttribute('data-auto-paged');
          el.removeAttribute('data-orig-mt');
          el.removeAttribute('data-orig-mt-pri');
        }
        const wraps = clone.querySelectorAll('[data-multipage-wrap="1"]');
        for (let i = 0; i < wraps.length; i++) {
          wraps[i].removeAttribute('data-multipage-wrap');
        }
        const reveals = clone.querySelectorAll('.ai-reveal-block');
        for (let i = 0; i < reveals.length; i++) {
          reveals[i].classList.remove('ai-reveal-block');
          reveals[i].style.removeProperty('animation-delay');
        }
        return clone.innerHTML;
      }

      function renderPageCards(totalPages) {
        if (renderedPageCount === totalPages && renderedSheetH === currentSheetH) {
          return;
        }
        renderedPageCount = totalPages;
        renderedSheetH = currentSheetH;
        const stride = currentSheetH + PAGE_GAP;
        let html = '';
        for (let i = 0; i < totalPages; i++) {
          const top = i * stride;
          html +=
            '<div class="virtual-page-card" style="top:' + top + 'px;height:' + currentSheetH + 'px;">' +
            '<span class="virtual-page-num">Page ' + (i + 1) + ' of ' + totalPages + '</span>' +
            '</div>';
        }
        pageCardsBg.innerHTML = html;
      }

      function syncPagination() {
        const isPrint = currentConfig.layoutMode === 'print';
        const dims = getSheetDims(currentConfig.pageSize || 'a4', currentConfig.pageOrientation || 'portrait');
        currentSheetW = dims.w;
        currentSheetH = dims.h;

        if (!isPrint) {
          clearAutoPagingStyles();
          pageCardsBg.innerHTML = '';
          renderedPageCount = 0;
          pageSheet.style.height = '';
          pageSheet.style.minHeight = '';
          editor.style.zoom = String(Math.max(0.5, Math.min(2.2, currentConfig.zoomScale || 1)));
          updateOuterBounds();
          if (lastEmittedPageCount !== 1) {
            lastEmittedPageCount = 1;
            postMessage({ type: 'PAGE_COUNT', pageCount: 1 });
          }
          return;
        }

        editor.style.zoom = '';
        clearAutoPagingStyles();

        const padY = getPadY(true);
        const topPad = padY;
        const bottomPad = Math.max(padY, 50);
        const pageUsableH = dims.h - topPad - bottomPad;
        const stride = dims.h + PAGE_GAP;

        const BLOCK_TAGS = {
          P: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1,
          UL: 1, OL: 1, LI: 1, TABLE: 1, BLOCKQUOTE: 1, PRE: 1,
          DIV: 1, SECTION: 1, ARTICLE: 1, HEADER: 1, FOOTER: 1,
          MAIN: 1, ASIDE: 1, HR: 1, FIGURE: 1, DL: 1, DT: 1, DD: 1,
        };
        const CONTAINER_TAGS = {
          DIV: 1, SECTION: 1, ARTICLE: 1, MAIN: 1, HEADER: 1, FOOTER: 1,
        };

        function isAtomicWidget(el) {
          if (!el.classList) return false;
          return (
            el.classList.contains('doc-page-break') ||
            el.classList.contains('doc-callout') ||
            el.classList.contains('doc-textbox') ||
            el.classList.contains('doc-shape') ||
            el.classList.contains('doc-comment')
          );
        }

        function hasDirectInlineContent(el) {
          const nodes = el.childNodes;
          for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            if (n.nodeType === 3) {
              if ((n.nodeValue || '').trim().length > 0) return true;
            } else if (n.nodeType === 1) {
              if (n.tagName === 'BR') continue;
              if (!BLOCK_TAGS[n.tagName]) return true;
            }
          }
          return false;
        }

        function hasCardChrome(el, cs) {
          const bg = (cs.backgroundColor || '').replace(/\\s+/g, '').toLowerCase();
          if (bg && bg !== 'transparent' && bg !== 'rgba(0,0,0,0)' && bg !== 'rgb(255,255,255)') {
            return true;
          }
          const sides = [
            ['borderTopWidth', 'borderTopStyle'],
            ['borderBottomWidth', 'borderBottomStyle'],
            ['borderLeftWidth', 'borderLeftStyle'],
            ['borderRightWidth', 'borderRightStyle'],
          ];
          for (let i = 0; i < sides.length; i++) {
            const w = parseFloat(cs[sides[i][0]]) || 0;
            const st = (cs[sides[i][1]] || 'none').toLowerCase();
            if (w > 0 && st !== 'none') return true;
          }
          return false;
        }

        function collectListItems(listEl, out) {
          const children = listEl.children;
          for (let j = 0; j < children.length; j++) {
            const li = children[j];
            if (li.tagName !== 'LI') {
              if (li.classList && li.classList.contains('doc-page-break')) {
                out.push({ el: li, kind: 'pageBreak' });
              } else {
                out.push({ el: li, kind: 'block' });
              }
              continue;
            }
            const nestedLists = [];
            for (let k = 0; k < li.children.length; k++) {
              const lc = li.children[k];
              if (lc.tagName === 'UL' || lc.tagName === 'OL') {
                nestedLists.push(lc);
              }
            }
            if (nestedLists.length === 0) {
              out.push({ el: li, kind: 'block' });
            } else {
              out.push({ el: li, kind: 'nestedLiParent', firstNestedList: nestedLists[0] });
              for (let m = 0; m < nestedLists.length; m++) {
                collectListItems(nestedLists[m], out);
              }
            }
          }
        }

        function collectPageableBlocks(root, out) {
          const children = root.children;
          for (let i = 0; i < children.length; i++) {
            const ch = children[i];
            const cs = window.getComputedStyle(ch);
            if (cs.display === 'none') continue;
            if (ch.classList && ch.classList.contains('doc-page-break')) {
              out.push({ el: ch, kind: 'pageBreak' });
              continue;
            }
            if (ch.tagName === 'UL' || ch.tagName === 'OL') {
              if (ch.children.length === 0) {
                out.push({ el: ch, kind: 'block' });
              } else {
                collectListItems(ch, out);
              }
              continue;
            }
            if (CONTAINER_TAGS[ch.tagName]) {
              const isBlockFlow = cs.display === 'block' || cs.display === 'list-item';
              let hasBlockChild = false;
              for (let k = 0; k < ch.children.length; k++) {
                if (BLOCK_TAGS[ch.children[k].tagName]) {
                  hasBlockChild = true;
                  break;
                }
              }
              if (isBlockFlow && hasBlockChild && !isAtomicWidget(ch) && !hasDirectInlineContent(ch)) {
                const box = getBoxInSheet(ch);
                if (box.height > pageUsableH * 0.8) {
                  ch.setAttribute('data-multipage-wrap', '1');
                  collectPageableBlocks(ch, out);
                  continue;
                } else if (!hasCardChrome(ch, cs)) {
                  collectPageableBlocks(ch, out);
                  continue;
                }
              }
              out.push({ el: ch, kind: 'block' });
              continue;
            }
            out.push({ el: ch, kind: 'block' });
          }
        }

        function isHeadingLike(el, box) {
          if (/^H[1-6]$/.test(el.tagName)) return true;
          if ((el.tagName === 'P' || el.tagName === 'DIV') && box.height > 0 && box.height <= 68) {
            const cs = window.getComputedStyle(el);
            const bw = parseFloat(cs.borderBottomWidth) || 0;
            const tw = parseFloat(cs.borderTopWidth) || 0;
            const bs = (cs.borderBottomStyle || 'none').toLowerCase();
            if (bw > 0 && bs !== 'none' && tw === 0) return true;
          }
          return false;
        }

        function pushElementToPage(el, targetPage) {
          const targetY = targetPage * stride + topPad;
          const box = getBoxInSheet(el);
          if (!el.hasAttribute('data-orig-mt')) {
            el.setAttribute('data-orig-mt', el.style.getPropertyValue('margin-top') || '');
            el.setAttribute('data-orig-mt-pri', el.style.getPropertyPriority('margin-top') || '');
          }
          el.setAttribute('data-auto-paged', '1');
          const baseMt = parseFloat(window.getComputedStyle(el).marginTop) || 0;
          const mt1 = Math.max(0, baseMt + (targetY - box.top));
          el.style.setProperty('margin-top', mt1 + 'px', 'important');
          const actualTop = getBoxInSheet(el).top;
          if (Math.abs(actualTop - targetY) > 0.5) {
            const mt2 = Math.max(0, mt1 + (targetY - actualTop));
            el.style.setProperty('margin-top', mt2 + 'px', 'important');
          }
          return getBoxInSheet(el);
        }

        const items = [];
        collectPageableBlocks(editor, items);

        let forcedNextPage = null;
        let maxBottom = dims.h - bottomPad;

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const el = item.el;
          if (item.kind === 'pageBreak') {
            const brTop = getBoxInSheet(el).top;
            const brPage = Math.max(0, Math.floor(brTop / stride));
            forcedNextPage = brPage + 1;
            continue;
          }

          const box = getBoxInSheet(el);
          const p = Math.max(0, Math.floor(box.top / stride));
          const pageContentStart = p * stride + topPad;
          const pageContentEnd = p * stride + dims.h - bottomPad;

          let targetPage = -1;
          if (forcedNextPage !== null && p < forcedNextPage) {
            targetPage = forcedNextPage;
            forcedNextPage = null;
          } else if (item.kind === 'nestedLiParent') {
            const nestedList = item.firstNestedList;
            const firstSubEl = nestedList && nestedList.children.length > 0 ? nestedList.children[0] : nestedList;
            const firstSubBox = firstSubEl ? getBoxInSheet(firstSubEl) : box;
            if (box.top > pageContentEnd) {
              targetPage = p + 1;
            } else if (p > 0 && box.top < pageContentStart) {
              targetPage = p;
            } else if (firstSubBox.bottom > pageContentEnd && box.top > pageContentStart + 12) {
              targetPage = p + 1;
            }
          } else {
            if (box.top > pageContentEnd) {
              targetPage = p + 1;
            } else if (p > 0 && box.top < pageContentStart) {
              targetPage = p;
            } else if (box.bottom > pageContentEnd && box.top > pageContentStart + 12) {
              targetPage = p + 1;
            }
          }

          if (
            targetPage < 0 &&
            item.kind !== 'nestedLiParent' &&
            isHeadingLike(el, box) &&
            box.top > pageContentStart + 24 &&
            i + 1 < items.length &&
            items[i + 1].kind !== 'pageBreak'
          ) {
            const nextBox = getBoxInSheet(items[i + 1].el);
            if (nextBox.height <= pageUsableH * 0.75) {
              if (nextBox.bottom > pageContentEnd) {
                targetPage = p + 1;
              }
            } else if (box.bottom + 56 > pageContentEnd) {
              targetPage = p + 1;
            }
          }

          if (targetPage >= 0) {
            const pushedBox = pushElementToPage(el, targetPage);
            if (pushedBox.bottom > maxBottom) maxBottom = pushedBox.bottom;
          } else if (box.bottom > maxBottom) {
            maxBottom = box.bottom;
          }
        }

        const totalPages = Math.max(
          1,
          Math.floor(Math.max(0, maxBottom - 1) / stride) + 1,
          forcedNextPage !== null ? forcedNextPage + 1 : 1
        );
        currentTotalSheetH = totalPages * dims.h + (totalPages - 1) * PAGE_GAP;
        pageSheet.style.minHeight = currentTotalSheetH + 'px';
        pageSheet.style.height = currentTotalSheetH + 'px';
        renderPageCards(totalPages);
        updateOuterBounds();

        if (lastEmittedPageCount !== totalPages) {
          lastEmittedPageCount = totalPages;
          postMessage({ type: 'PAGE_COUNT', pageCount: totalPages });
        }
      }

      function schedulePaginate() {
        if (isComposing) return;
        if (paginateRaf) cancelAnimationFrame(paginateRaf);
        paginateRaf = requestAnimationFrame(function () {
          paginateRaf = null;
          syncPagination();
        });
      }

      function applyAppearance(cfg) {
        currentConfig = Object.assign({}, currentConfig, cfg || {});
        const root = document.documentElement;
        const isPrint = currentConfig.layoutMode === 'print';
        const isDark = Boolean(currentConfig.isDark);
        const dims = getSheetDims(currentConfig.pageSize || 'a4', currentConfig.pageOrientation || 'portrait');
        currentSheetW = dims.w;
        currentSheetH = dims.h;

        document.body.setAttribute('data-layout', isPrint ? 'print' : 'reflow');
        document.body.setAttribute('data-marks', currentConfig.showFormattingMarks ? 'true' : 'false');
        editor.setAttribute('data-cols', String(currentConfig.pageColumns || 1));

        root.style.setProperty('--sheet-w', dims.w + 'px');
        root.style.setProperty('--sheet-h', dims.h + 'px');

        const marginMap = isPrint
          ? {
              narrow: ['34px', '36px'],
              moderate: ['44px', '48px'],
              normal: ['56px', '56px'],
              wide: ['84px', '72px'],
            }
          : {
              narrow: ['12px', '14px'],
              moderate: ['16px', '18px'],
              normal: ['20px', '22px'],
              wide: ['32px', '26px'],
            };
        const pads = marginMap[currentConfig.pageMargins || 'normal'] || marginMap.normal;
        root.style.setProperty('--page-pad-x', pads[0]);
        root.style.setProperty('--page-pad-y', pads[1]);

        if (isPrint) {
          root.style.setProperty('--desk-bg', isDark ? '#0B0F17' : '#ECEFF3');
          root.style.setProperty('--paper-bg', '#FFFFFF');
          root.style.setProperty('--ink', '#111827');
          root.style.setProperty('--muted', '#6B7280');
          root.style.setProperty('--accent', '#185ABD');
          root.style.setProperty('--border', '#CBD5E1');
          root.style.setProperty('--blockquote-bg', '#F1F5F9');
          root.style.setProperty('--code-bg', '#F3F4F6');
          root.style.setProperty('--table-head', '#F8FAFC');
        } else {
          root.style.setProperty('--desk-bg', isDark ? '#161B22' : '#FFFFFF');
          root.style.setProperty('--paper-bg', isDark ? '#161B22' : '#FFFFFF');
          root.style.setProperty('--ink', isDark ? '#F0F6FC' : '#111827');
          root.style.setProperty('--muted', isDark ? '#8B949E' : '#9CA3AF');
          root.style.setProperty('--accent', isDark ? '#60A5FA' : '#185ABD');
          root.style.setProperty('--border', isDark ? '#30363D' : '#E5E7EB');
          root.style.setProperty('--blockquote-bg', isDark ? '#21262D' : '#F1F5F9');
          root.style.setProperty('--code-bg', isDark ? '#21262D' : '#F3F4F6');
          root.style.setProperty('--table-head', isDark ? '#1C222B' : '#F8FAFC');
        }

        if (!blurRestoreTimer) {
          editor.setAttribute('contenteditable', currentConfig.readOnly || isDrawActive ? 'false' : 'true');
        }
        syncPagination();
      }

      function saveSelection() {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return;
        const range = sel.getRangeAt(0);
        if (editor.contains(range.commonAncestorContainer)) {
          savedRange = range.cloneRange();
        }
      }

      function ensureCaretInEditor() {
        const sel = window.getSelection();
        if (!sel) return false;
        if (sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
          return true;
        }
        const firstBlock = editor.querySelector('p, h1, h2, h3, blockquote, li, div') || editor;
        const range = document.createRange();
        range.selectNodeContents(firstBlock);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
        savedRange = range.cloneRange();
        return true;
      }

      function restoreSelection() {
        if (!savedRange) return ensureCaretInEditor();
        const sel = window.getSelection();
        if (!sel) return false;
        sel.removeAllRanges();
        sel.addRange(savedRange);
        return true;
      }

      function pushSnapshot() {
        const html = getCleanEditorHtml();
        if (html !== lastSnapshot) {
          if (lastSnapshot !== '') {
            undoStack.push(lastSnapshot);
            if (undoStack.length > 60) undoStack.shift();
          }
          lastSnapshot = html;
          redoStack = [];
        }
      }

      function normalizeColor(val) {
        if (!val) return '#111827';
        if (val.startsWith('#')) return val;
        const m = val.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/i);
        if (!m) return val;
        const hex = [m[1], m[2], m[3]]
          .map((n) => Number(n).toString(16).padStart(2, '0'))
          .join('');
        return '#' + hex.toUpperCase();
      }

      function closestTag(node, tags) {
        let cur = node && node.nodeType === 3 ? node.parentElement : node;
        while (cur && cur !== editor) {
          if (tags.includes(cur.tagName)) return cur;
          cur = cur.parentElement;
        }
        return null;
      }

      function getActiveBlock() {
        const sel = window.getSelection();
        const anchor = sel && sel.rangeCount > 0 ? sel.anchorNode : null;
        return closestTag(anchor, ['P', 'H1', 'H2', 'H3', 'BLOCKQUOTE', 'LI', 'DIV']);
      }

      function extractFontName(computedFont) {
        if (!computedFont) return 'Aptos';
        const first = computedFont.split(',')[0].replace(/['"]/g, '').trim();
        if (!first || first === '-apple-system' || first === 'BlinkMacSystemFont' || first === 'sans-serif') {
          return 'Aptos';
        }
        return first;
      }

      function inspectFormats() {
        const sel = window.getSelection();
        const anchor = sel && sel.rangeCount > 0 ? sel.anchorNode : null;
        const anchorEl = anchor && anchor.nodeType === 3 ? anchor.parentElement : anchor;
        const selectedText = sel ? sel.toString() : '';

        let blockType = 'p';
        const blockEl = closestTag(anchor, ['H1', 'H2', 'H3', 'BLOCKQUOTE', 'P', 'DIV']);
        if (blockEl) {
          const t = blockEl.tagName.toLowerCase();
          if (t === 'h1' || t === 'h2' || t === 'h3' || t === 'blockquote') blockType = t;
        }

        let wordStyle = 'normal';
        if (blockEl) {
          if (blockEl.classList.contains('ws-no-spacing')) wordStyle = 'noSpacing';
          else if (blockEl.classList.contains('ws-title')) wordStyle = 'title';
          else if (blockEl.classList.contains('ws-subtitle')) wordStyle = 'subtitle';
          else if (blockEl.classList.contains('ws-intense-quote')) wordStyle = 'intenseQuote';
          else if (blockType === 'h1') wordStyle = 'h1';
          else if (blockType === 'h2') wordStyle = 'h2';
          else if (blockType === 'h3') wordStyle = 'h3';
          else if (blockType === 'blockquote') wordStyle = 'quote';
        }

        let align = 'left';
        let textDirection = 'ltr';
        let specialIndent = 'none';
        let spaceBefore = false;
        let spaceAfter = true;
        const alignHost = closestTag(anchor, ['P', 'H1', 'H2', 'H3', 'LI', 'DIV', 'BLOCKQUOTE']);
        if (alignHost) {
          const cs = window.getComputedStyle(alignHost);
          if (alignHost.getAttribute('dir') === 'rtl' || cs.direction === 'rtl') {
            textDirection = 'rtl';
          }
          const rawAlign = (
            alignHost.style.textAlign ||
            alignHost.getAttribute('align') ||
            cs.textAlign ||
            ''
          ).toLowerCase();
          if (rawAlign.includes('center')) {
            align = 'center';
          } else if (rawAlign.includes('justify')) {
            align = 'justify';
          } else if (rawAlign.includes('right')) {
            align = 'right';
          } else if (rawAlign === 'end') {
            align = textDirection === 'rtl' ? 'left' : 'right';
          } else if (rawAlign === 'start') {
            align = textDirection === 'rtl' ? 'right' : 'left';
          }
          const ind = alignHost.getAttribute('data-indent');
          if (ind === 'firstLine' || ind === 'hanging') specialIndent = ind;
          spaceBefore = alignHost.getAttribute('data-space-before') === 'true';
          spaceAfter = alignHost.getAttribute('data-no-space-after') !== 'true';
        }

        let list = 'none';
        let bulletStyle = 'none';
        let numberingStyle = 'none';
        const ul = closestTag(anchor, ['UL']);
        const ol = closestTag(anchor, ['OL']);
        if (ul) {
          if (ul.getAttribute('data-checklist') === 'true') {
            list = 'checklist';
            bulletStyle = 'check';
          } else {
            list = 'bullet';
            bulletStyle = ul.getAttribute('data-bullet') || 'disc';
          }
        } else if (ol) {
          list = 'ordered';
          numberingStyle = ol.getAttribute('data-numbering') || 'decimal';
        }

        const inTable = Boolean(closestTag(anchor, ['TABLE', 'TD', 'TH']));
        const inCode = Boolean(closestTag(anchor, ['CODE']));

        let textColor = '#111827';
        let highlightColor = 'transparent';
        let bold = false, italic = false, underline = false, strikethrough = false;
        let subscript = false, superscript = false;
        try {
          textColor = normalizeColor(document.queryCommandValue('foreColor'));
          const bg = document.queryCommandValue('hiliteColor') || document.queryCommandValue('backColor');
          if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
            highlightColor = normalizeColor(bg);
          }
          bold = document.queryCommandState('bold');
          italic = document.queryCommandState('italic');
          underline = document.queryCommandState('underline');
          strikethrough = document.queryCommandState('strikeThrough');
          subscript = document.queryCommandState('subscript');
          superscript = document.queryCommandState('superscript');
        } catch (_) {}

        let fontName = 'Aptos';
        let fontSize = 16;
        let lineSpacing = 1.16;
        let computedFontFamily = '';
        if (anchorEl && editor.contains(anchorEl)) {
          const cs = window.getComputedStyle(anchorEl);
          computedFontFamily = cs.fontFamily || '';
          const explicitFontEl = closestTag(anchor, ['SPAN', 'FONT']);
          if (explicitFontEl && explicitFontEl.getAttribute('data-font-name')) {
            fontName = explicitFontEl.getAttribute('data-font-name');
          } else {
            fontName = extractFontName(computedFontFamily);
          }
          const parsedSize = parseFloat(cs.fontSize);
          if (Number.isFinite(parsedSize) && parsedSize >= 6) {
            fontSize = Math.round(parsedSize);
          }
          const lh = parseFloat(cs.lineHeight);
          if (Number.isFinite(lh) && Number.isFinite(parsedSize) && parsedSize > 0) {
            lineSpacing = Number((lh / parsedSize).toFixed(2));
          }
        }

        let fontFamily = 'sans';
        const lowerF = computedFontFamily.toLowerCase();
        if (lowerF.includes('mono') || lowerF.includes('consolas') || lowerF.includes('courier')) {
          fontFamily = 'mono';
        } else if (lowerF.includes('serif') || lowerF.includes('georgia') || lowerF.includes('times') || lowerF.includes('cambria') || lowerF.includes('garamond') || lowerF.includes('palatino')) {
          fontFamily = 'serif';
        }

        return {
          bold,
          italic,
          underline,
          strikethrough,
          subscript,
          superscript,
          code: inCode,
          blockType,
          wordStyle,
          align,
          textDirection,
          specialIndent,
          spaceBefore,
          spaceAfter,
          list,
          bulletStyle,
          numberingStyle,
          textColor,
          highlightColor,
          fontFamily,
          fontName,
          fontSize,
          lineSpacing,
          hasFormatClip: Boolean(formatClipboard),
          canUndo: undoStack.length > 0,
          canRedo: redoStack.length > 0,
          selectedText,
          inTable,
        };
      }

      function emitState(includeHtml) {
        const payload = {
          type: 'EDITOR_STATE',
          formats: inspectFormats(),
        };
        if (includeHtml) {
          payload.html = getCleanEditorHtml();
        }
        postMessage(payload);
      }

      function scheduleEmit(includeHtml) {
        if (includeHtml) pendingIncludeHtml = true;
        if (emitTimer) clearTimeout(emitTimer);
        emitTimer = setTimeout(function () {
          const shouldSendHtml = pendingIncludeHtml;
          pendingIncludeHtml = false;
          emitTimer = null;
          emitState(shouldSendHtml);
        }, 60);
      }

      function insertHtmlFragment(html) {
        editor.focus();
        restoreSelection();
        pushSnapshot();
        try {
          document.execCommand('insertHTML', false, html);
        } catch (_) {
          editor.insertAdjacentHTML('beforeend', html);
        }
        saveSelection();
        pushSnapshot();
        emitState(true);
      }

      function applyInlineSpanStyle(styleProp, styleVal, dataAttr, dataVal) {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return;
        const range = sel.getRangeAt(0);
        if (range.collapsed) {
          const span = document.createElement('span');
          span.style[styleProp] = styleVal;
          if (dataAttr) span.setAttribute(dataAttr, dataVal);
          const zw = document.createTextNode('\\u200B');
          span.appendChild(zw);
          range.insertNode(span);
          const next = document.createRange();
          next.setStart(zw, 1);
          next.collapse(true);
          sel.removeAllRanges();
          sel.addRange(next);
          savedRange = next.cloneRange();
          return;
        }

        if (styleProp === 'fontSize') {
          try {
            document.execCommand('styleWithCSS', false, false);
            document.execCommand('fontSize', false, '7');
          } catch (_) {}
          const fonts = editor.querySelectorAll('font[size="7"]');
          let lastSpan = null;
          fonts.forEach(function (fontEl) {
            const span = document.createElement('span');
            span.style.fontSize = styleVal;
            while (fontEl.firstChild) {
              span.appendChild(fontEl.firstChild);
            }
            fontEl.parentNode.replaceChild(span, fontEl);
            lastSpan = span;
          });
          if (lastSpan) {
            const next = document.createRange();
            next.selectNodeContents(lastSpan);
            sel.removeAllRanges();
            sel.addRange(next);
            savedRange = next.cloneRange();
          }
        } else if (styleProp === 'fontFamily') {
          try {
            document.execCommand('styleWithCSS', false, true);
            document.execCommand('fontName', false, styleVal);
          } catch (_) {}
          const curr = sel.anchorNode && sel.anchorNode.nodeType === 3
            ? sel.anchorNode.parentElement
            : sel.anchorNode;
          if (curr && curr !== editor && dataAttr) {
            curr.setAttribute(dataAttr, dataVal);
          }
        }
      }

      // Drawing helpers
      function sizeDrawCanvas() {
        const rect = pageSheet.getBoundingClientRect();
        const w = Math.max(1, Math.round(pageSheet.offsetWidth || rect.width));
        const h = Math.max(1, Math.round(pageSheet.offsetHeight || rect.height));
        drawCanvas.width = w;
        drawCanvas.height = h;
        redrawStrokes();
      }

      function redrawStrokes() {
        drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
        for (let i = 0; i < strokes.length; i++) {
          const s = strokes[i];
          if (!s.points || s.points.length === 0) continue;
          drawCtx.save();
          drawCtx.lineCap = 'round';
          drawCtx.lineJoin = 'round';
          drawCtx.lineWidth = s.width;
          if (s.tool === 'eraser') {
            drawCtx.globalCompositeOperation = 'destination-out';
            drawCtx.strokeStyle = 'rgba(0,0,0,1)';
          } else if (s.tool === 'highlighter') {
            drawCtx.globalCompositeOperation = 'source-over';
            drawCtx.globalAlpha = 0.36;
            drawCtx.strokeStyle = s.color;
          } else {
            drawCtx.globalCompositeOperation = 'source-over';
            drawCtx.globalAlpha = 1;
            drawCtx.strokeStyle = s.color;
          }
          drawCtx.beginPath();
          drawCtx.moveTo(s.points[0].x, s.points[0].y);
          for (let j = 1; j < s.points.length; j++) {
            drawCtx.lineTo(s.points[j].x, s.points[j].y);
          }
          if (s.points.length === 1) {
            drawCtx.lineTo(s.points[0].x + 0.1, s.points[0].y + 0.1);
          }
          drawCtx.stroke();
          drawCtx.restore();
        }
      }

      function canvasPoint(e) {
        const rect = drawCanvas.getBoundingClientRect();
        const touch = e.touches && e.touches[0] ? e.touches[0] : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0] : e);
        const scaleX = rect.width ? drawCanvas.width / rect.width : 1;
        const scaleY = rect.height ? drawCanvas.height / rect.height : 1;
        return {
          x: (touch.clientX - rect.left) * scaleX,
          y: (touch.clientY - rect.top) * scaleY,
        };
      }

      function onDrawStart(e) {
        if (!isDrawActive) return;
        e.preventDefault();
        const p = canvasPoint(e);
        activeStroke = {
          tool: drawTool,
          color: drawColor,
          width: drawTool === 'highlighter' ? Math.max(drawWidth * 2.4, 14) : drawTool === 'eraser' ? Math.max(drawWidth * 2.6, 18) : drawWidth,
          points: [p],
        };
        strokes.push(activeStroke);
        redrawStrokes();
      }

      function onDrawMove(e) {
        if (!isDrawActive || !activeStroke) return;
        e.preventDefault();
        activeStroke.points.push(canvasPoint(e));
        redrawStrokes();
      }

      function onDrawEnd() {
        activeStroke = null;
      }

      drawCanvas.addEventListener('touchstart', onDrawStart, { passive: false });
      drawCanvas.addEventListener('touchmove', onDrawMove, { passive: false });
      drawCanvas.addEventListener('touchend', onDrawEnd);
      drawCanvas.addEventListener('mousedown', onDrawStart);
      drawCanvas.addEventListener('mousemove', onDrawMove);
      window.addEventListener('mouseup', onDrawEnd);

      function commitDrawing() {
        if (strokes.length === 0) {
          isDrawActive = false;
          drawLayer.classList.remove('active');
          editor.setAttribute('contenteditable', currentConfig.readOnly ? 'false' : 'true');
          postMessage({ type: 'DRAW_COMMITTED' });
          return;
        }
        // Compute tight bounding box of non-eraser ink
        let minX = drawCanvas.width, minY = drawCanvas.height, maxX = 0, maxY = 0;
        let hasInk = false;
        for (const s of strokes) {
          if (s.tool === 'eraser') continue;
          const pad = s.width + 8;
          for (const p of s.points) {
            hasInk = true;
            if (p.x - pad < minX) minX = p.x - pad;
            if (p.y - pad < minY) minY = p.y - pad;
            if (p.x + pad > maxX) maxX = p.x + pad;
            if (p.y + pad > maxY) maxY = p.y + pad;
          }
        }
        if (hasInk) {
          minX = Math.max(0, Math.floor(minX));
          minY = Math.max(0, Math.floor(minY));
          maxX = Math.min(drawCanvas.width, Math.ceil(maxX));
          maxY = Math.min(drawCanvas.height, Math.ceil(maxY));
          const cw = Math.max(20, maxX - minX);
          const ch = Math.max(20, maxY - minY);
          const out = document.createElement('canvas');
          out.width = cw;
          out.height = ch;
          const outCtx = out.getContext('2d');
          outCtx.drawImage(drawCanvas, minX, minY, cw, ch, 0, 0, cw, ch);
          const dataUri = out.toDataURL('image/png');
          isDrawActive = false;
          drawLayer.classList.remove('active');
          strokes = [];
          drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
          editor.setAttribute('contenteditable', currentConfig.readOnly ? 'false' : 'true');
          insertHtmlFragment('<img class="doc-drawing" src="' + dataUri + '" alt="Ink drawing" /><p><br></p>');
          postMessage({ type: 'DRAW_COMMITTED' });
          return;
        }
        strokes = [];
        drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
        isDrawActive = false;
        drawLayer.classList.remove('active');
        editor.setAttribute('contenteditable', currentConfig.readOnly ? 'false' : 'true');
        postMessage({ type: 'DRAW_COMMITTED' });
      }

      function runTableAction(action) {
        const sel = window.getSelection();
        const cell = closestTag(sel ? sel.anchorNode : null, ['TD', 'TH']);
        const row = closestTag(sel ? sel.anchorNode : null, ['TR']);
        const table = closestTag(sel ? sel.anchorNode : null, ['TABLE']);
        if (!table) return;

        if (action === 'deleteTable') {
          table.remove();
          return;
        }
        if (action === 'deleteRow' && row) {
          row.remove();
          if (table.rows.length === 0) table.remove();
          return;
        }
        if (action === 'addRowBelow' || action === 'addRowAbove') {
          if (!row) return;
          const colCount = row.cells.length;
          const newRow = document.createElement('tr');
          for (let i = 0; i < colCount; i++) {
            const td = document.createElement('td');
            td.innerHTML = '<br>';
            newRow.appendChild(td);
          }
          if (action === 'addRowAbove') {
            row.parentNode.insertBefore(newRow, row);
          } else {
            row.parentNode.insertBefore(newRow, row.nextSibling);
          }
          return;
        }
        if ((action === 'addColRight' || action === 'addColLeft' || action === 'deleteCol') && cell && row) {
          const colIndex = cell.cellIndex;
          Array.from(table.rows).forEach(function (r) {
            if (action === 'deleteCol') {
              if (r.cells[colIndex]) r.deleteCell(colIndex);
            } else {
              const targetIdx = action === 'addColLeft' ? colIndex : colIndex + 1;
              const isHeader = r.parentElement && r.parentElement.tagName === 'THEAD';
              const newCell = document.createElement(isHeader ? 'th' : 'td');
              newCell.innerHTML = isHeader ? 'Header' : '<br>';
              if (targetIdx >= r.cells.length) {
                r.appendChild(newCell);
              } else {
                r.insertBefore(newCell, r.cells[targetIdx]);
              }
            }
          });
          if (table.rows.length > 0 && table.rows[0].cells.length === 0) {
            table.remove();
          }
        }
      }

      function transformCase(str, mode) {
        if (!str) return '';
        if (mode === 'upper') return str.toUpperCase();
        if (mode === 'lower') return str.toLowerCase();
        if (mode === 'sentence') {
          const lower = str.toLowerCase();
          return lower.replace(/(^\\s*|[.!?]\\s+)([a-z])/g, function (_, p1, p2) {
            return p1 + p2.toUpperCase();
          });
        }
        if (mode === 'capitalize') {
          return str.toLowerCase().replace(/\\b([a-z])/g, function (_, ch) {
            return ch.toUpperCase();
          });
        }
        return str;
      }

      function runCommand(cmd) {
        if (!cmd || !cmd.type) return;

        if (cmd.type === 'setDrawMode') {
          if (typeof cmd.tool === 'string') drawTool = cmd.tool;
          if (typeof cmd.color === 'string') drawColor = cmd.color;
          if (typeof cmd.width === 'number') drawWidth = cmd.width;
          isDrawActive = Boolean(cmd.enabled) && !currentConfig.readOnly;
          if (isDrawActive) {
            sizeDrawCanvas();
            drawLayer.classList.add('active');
            editor.setAttribute('contenteditable', 'false');
          } else {
            drawLayer.classList.remove('active');
            editor.setAttribute('contenteditable', currentConfig.readOnly ? 'false' : 'true');
          }
          return;
        }
        if (cmd.type === 'undoDrawStroke') {
          if (strokes.length > 0) {
            strokes.pop();
            redrawStrokes();
          }
          return;
        }
        if (cmd.type === 'clearDrawCanvas') {
          strokes = [];
          drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
          return;
        }
        if (cmd.type === 'commitDrawCanvas') {
          commitDrawing();
          return;
        }

        if (cmd.type === 'requestSnapshot') {
          postMessage({
            type: 'HTML_SNAPSHOT',
            requestId: cmd.requestId,
            html: getCleanEditorHtml(),
          });
          return;
        }

        if (cmd.type === 'setAiModifying') {
          if (cmd.active) {
            if (cmd.label && aiStatusText) {
              aiStatusText.textContent = cmd.label;
            }
            document.body.setAttribute('data-ai-modifying', 'true');
          } else {
            document.body.removeAttribute('data-ai-modifying');
          }
          return;
        }

        if (currentConfig.readOnly && cmd.type !== 'focus' && cmd.type !== 'blur' && cmd.type !== 'findQuery') {
          return;
        }

        if (cmd.type === 'focus') {
          editor.focus();
          return;
        }
        if (cmd.type === 'blur') {
          saveSelection();
          emitState(true);
          if (blurRestoreTimer) clearTimeout(blurRestoreTimer);
          editor.setAttribute('contenteditable', 'false');
          try {
            editor.blur();
            if (document.activeElement && document.activeElement.blur) {
              document.activeElement.blur();
            }
          } catch (_) {}
          blurRestoreTimer = setTimeout(function () {
            blurRestoreTimer = null;
            if (!currentConfig.readOnly && !isDrawActive) {
              editor.setAttribute('contenteditable', 'true');
            }
          }, 120);
          return;
        }

        if (cmd.type === 'undo') {
          if (undoStack.length > 0) {
            redoStack.push(getCleanEditorHtml());
            const prev = undoStack.pop();
            editor.innerHTML = prev || '<p><br></p>';
            lastSnapshot = getCleanEditorHtml();
            schedulePaginate();
            emitState(true);
          }
          return;
        }

        if (cmd.type === 'redo') {
          if (redoStack.length > 0) {
            undoStack.push(getCleanEditorHtml());
            const next = redoStack.pop();
            editor.innerHTML = next || '<p><br></p>';
            lastSnapshot = getCleanEditorHtml();
            schedulePaginate();
            emitState(true);
          }
          return;
        }

        if (cmd.type === 'replaceDocumentHtml') {
          document.body.removeAttribute('data-ai-modifying');
          pushSnapshot();
          editor.innerHTML = cmd.html || '<p><br></p>';
          syncPagination();
          if (cmd.animateReveal) {
            if (revealCleanupTimer) clearTimeout(revealCleanupTimer);
            const kids = editor.children;
            for (let i = 0; i < kids.length; i++) {
              kids[i].classList.add('ai-reveal-block');
              kids[i].style.animationDelay = Math.min(i * 65, 650) + 'ms';
            }
            revealCleanupTimer = setTimeout(function () {
              const els = editor.querySelectorAll('.ai-reveal-block');
              for (let j = 0; j < els.length; j++) {
                els[j].classList.remove('ai-reveal-block');
                els[j].style.removeProperty('animation-delay');
              }
              revealCleanupTimer = null;
              schedulePaginate();
            }, 1300);
          }
          pushSnapshot();
          emitState(true);
          return;
        }

        if (cmd.type === 'findQuery') {
          const q = (cmd.query || '').trim();
          if (!q) {
            postMessage({ type: 'FIND_RESULT', query: '', totalMatches: 0 });
            return;
          }
          const text = editor.innerText || '';
          const escaped = q.replace(/[.*+?^$\{\}()|[\\]\\\\]/g, '\\\\$&');
          const matches = text.match(new RegExp(escaped, 'gi')) || [];
          if (window.find) {
            window.find(q, false, false, true, false, false, false);
          }
          postMessage({ type: 'FIND_RESULT', query: q, totalMatches: matches.length });
          return;
        }

        if (cmd.type === 'replaceOne' || cmd.type === 'replaceAll') {
          const q = (cmd.query || '').trim();
          if (!q) return;
          pushSnapshot();
          const escaped = q.replace(/[.*+?^$\{\}()|[\\]\\\\]/g, '\\\\$&');
          const regex = new RegExp(escaped, cmd.type === 'replaceAll' ? 'gi' : 'i');
          const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
          let node;
          let replaced = false;
          while ((node = walker.nextNode())) {
            if (regex.test(node.nodeValue || '')) {
              node.nodeValue = (node.nodeValue || '').replace(regex, cmd.replacement || '');
              replaced = true;
              if (cmd.type === 'replaceOne') break;
            }
          }
          if (replaced) {
            pushSnapshot();
            emitState(true);
          }
          const remaining = (editor.innerText || '').match(new RegExp(escaped, 'gi')) || [];
          postMessage({ type: 'FIND_RESULT', query: q, totalMatches: remaining.length });
          return;
        }

        editor.focus();
        restoreSelection();
        pushSnapshot();

        switch (cmd.type) {
          case 'bold':
            document.execCommand('bold', false);
            break;
          case 'italic':
            document.execCommand('italic', false);
            break;
          case 'underline':
            document.execCommand('underline', false);
            break;
          case 'strikethrough':
            document.execCommand('strikeThrough', false);
            break;
          case 'subscript':
            document.execCommand('subscript', false);
            break;
          case 'superscript':
            document.execCommand('superscript', false);
            break;
          case 'changeCase': {
            const sel = window.getSelection();
            const txt = sel ? sel.toString() : '';
            if (txt) {
              document.execCommand('insertText', false, transformCase(txt, cmd.mode));
            }
            break;
          }
          case 'code': {
            const sel = window.getSelection();
            const txt = sel ? sel.toString() : '';
            if (txt) {
              document.execCommand('insertHTML', false, '<code>' + txt.replace(/</g, '&lt;') + '</code>');
            } else {
              document.execCommand('insertHTML', false, '<code>code</code>');
            }
            break;
          }
          case 'clearFormatting':
            document.execCommand('removeFormat', false);
            document.execCommand('formatBlock', false, 'P');
            break;
          case 'copyFormat': {
            const fmt = inspectFormats();
            const sel = window.getSelection();
            const anchorEl = sel && sel.anchorNode ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode) : null;
            const fontCss = anchorEl ? window.getComputedStyle(anchorEl).fontFamily : '';
            formatClipboard = {
              bold: fmt.bold,
              italic: fmt.italic,
              underline: fmt.underline,
              strikethrough: fmt.strikethrough,
              textColor: fmt.textColor,
              highlightColor: fmt.highlightColor,
              fontName: fmt.fontName,
              fontCss,
              fontSize: fmt.fontSize,
            };
            break;
          }
          case 'applyFormat': {
            if (formatClipboard) {
              const curr = inspectFormats();
              if (curr.bold !== formatClipboard.bold) document.execCommand('bold', false);
              if (curr.italic !== formatClipboard.italic) document.execCommand('italic', false);
              if (curr.underline !== formatClipboard.underline) document.execCommand('underline', false);
              if (curr.strikethrough !== formatClipboard.strikethrough) document.execCommand('strikeThrough', false);
              if (formatClipboard.textColor) document.execCommand('foreColor', false, formatClipboard.textColor);
              if (formatClipboard.highlightColor && formatClipboard.highlightColor !== 'transparent') {
                document.execCommand('hiliteColor', false, formatClipboard.highlightColor);
              }
              if (formatClipboard.fontCss) {
                applyInlineSpanStyle('fontFamily', formatClipboard.fontCss, 'data-font-name', formatClipboard.fontName);
              }
              if (formatClipboard.fontSize) {
                applyInlineSpanStyle('fontSize', formatClipboard.fontSize + 'px');
              }
              formatClipboard = null;
            }
            break;
          }
          case 'setBlock':
            document.execCommand('formatBlock', false, cmd.block.toUpperCase());
            break;
          case 'setWordStyle': {
            const st = cmd.style;
            const blockTag = st === 'h1' ? 'H1' : st === 'h2' ? 'H2' : st === 'h3' ? 'H3' : (st === 'quote' || st === 'intenseQuote') ? 'BLOCKQUOTE' : 'P';
            document.execCommand('formatBlock', false, blockTag);
            const blk = getActiveBlock();
            if (blk) {
              blk.classList.remove('ws-no-spacing', 'ws-title', 'ws-subtitle', 'ws-intense-quote');
              if (st === 'noSpacing') blk.classList.add('ws-no-spacing');
              else if (st === 'title') blk.classList.add('ws-title');
              else if (st === 'subtitle') blk.classList.add('ws-subtitle');
              else if (st === 'intenseQuote') blk.classList.add('ws-intense-quote');
            }
            break;
          }
          case 'setAlign': {
            const map = { left: 'justifyLeft', center: 'justifyCenter', right: 'justifyRight', justify: 'justifyFull' };
            try {
              document.execCommand('styleWithCSS', false, true);
            } catch (_) {}
            document.execCommand(map[cmd.align] || 'justifyLeft', false);
            const blk = getActiveBlock();
            if (blk) {
              blk.removeAttribute('align');
              blk.style.textAlign = cmd.align;
            }
            break;
          }
          case 'setTextDirection': {
            const blk = getActiveBlock();
            if (blk) {
              blk.setAttribute('dir', cmd.dir);
              blk.style.direction = cmd.dir;
              blk.style.textAlign = cmd.dir === 'rtl' ? 'right' : 'left';
            }
            break;
          }
          case 'setSpecialIndent': {
            const blk = getActiveBlock();
            if (blk) {
              if (cmd.mode === 'none') blk.removeAttribute('data-indent');
              else blk.setAttribute('data-indent', cmd.mode);
            }
            break;
          }
          case 'toggleSpaceBefore': {
            const blk = getActiveBlock();
            if (blk) {
              const has = blk.getAttribute('data-space-before') === 'true';
              if (has) blk.removeAttribute('data-space-before');
              else blk.setAttribute('data-space-before', 'true');
            }
            break;
          }
          case 'toggleSpaceAfter': {
            const blk = getActiveBlock();
            if (blk) {
              const noSpace = blk.getAttribute('data-no-space-after') === 'true';
              if (noSpace) blk.removeAttribute('data-no-space-after');
              else blk.setAttribute('data-no-space-after', 'true');
            }
            break;
          }
          case 'toggleBulletList':
            document.execCommand('insertUnorderedList', false);
            break;
          case 'toggleOrderedList':
            document.execCommand('insertOrderedList', false);
            break;
          case 'setBulletStyle': {
            const sel = window.getSelection();
            const existingUl = closestTag(sel ? sel.anchorNode : null, ['UL']);
            const existingOl = closestTag(sel ? sel.anchorNode : null, ['OL']);
            if (cmd.style === 'none') {
              if (existingUl) document.execCommand('insertUnorderedList', false);
              else if (existingOl) document.execCommand('insertOrderedList', false);
            } else {
              if (!existingUl) {
                document.execCommand('insertUnorderedList', false);
              }
              const s2 = window.getSelection();
              const ul = closestTag(s2 ? s2.anchorNode : null, ['UL']);
              if (ul) {
                ul.removeAttribute('data-checklist');
                ul.setAttribute('data-bullet', cmd.style);
              }
            }
            break;
          }
          case 'setNumberingStyle': {
            const sel = window.getSelection();
            const existingOl = closestTag(sel ? sel.anchorNode : null, ['OL']);
            const existingUl = closestTag(sel ? sel.anchorNode : null, ['UL']);
            if (cmd.style === 'none') {
              if (existingOl) document.execCommand('insertOrderedList', false);
              else if (existingUl) document.execCommand('insertUnorderedList', false);
            } else {
              if (!existingOl) {
                document.execCommand('insertOrderedList', false);
              }
              const s2 = window.getSelection();
              const ol = closestTag(s2 ? s2.anchorNode : null, ['OL']);
              if (ol) {
                ol.setAttribute('data-numbering', cmd.style);
              }
            }
            break;
          }
          case 'toggleChecklist': {
            const sel = window.getSelection();
            const ul = closestTag(sel ? sel.anchorNode : null, ['UL']);
            if (ul && ul.getAttribute('data-checklist') === 'true') {
              document.execCommand('insertUnorderedList', false);
            } else {
              insertHtmlFragment('<ul data-checklist="true"><li data-checked="false">Action item</li></ul><p><br></p>');
              return;
            }
            break;
          }
          case 'indent':
            document.execCommand('indent', false);
            break;
          case 'outdent':
            document.execCommand('outdent', false);
            break;
          case 'setTextColor':
            document.execCommand('foreColor', false, cmd.color);
            break;
          case 'setHighlightColor':
            if (cmd.color === 'transparent') {
              document.execCommand('hiliteColor', false, 'transparent');
            } else {
              document.execCommand('hiliteColor', false, cmd.color);
            }
            break;
          case 'setFontFamily': {
            const fontMap = {
              sans: 'Aptos, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              serif: 'Georgia, "Times New Roman", serif',
              mono: 'Consolas, ui-monospace, SFMono-Regular, Menlo, monospace',
            };
            const nameMap = { sans: 'Aptos', serif: 'Georgia', mono: 'Consolas' };
            applyInlineSpanStyle('fontFamily', fontMap[cmd.fontFamily] || fontMap.sans, 'data-font-name', nameMap[cmd.fontFamily] || 'Aptos');
            break;
          }
          case 'setFontName':
            applyInlineSpanStyle('fontFamily', cmd.cssStack, 'data-font-name', cmd.fontName);
            break;
          case 'setFontSize':
            applyInlineSpanStyle('fontSize', Math.max(8, Math.min(72, cmd.fontSize || 16)) + 'px');
            break;
          case 'stepFontSize': {
            const curr = inspectFormats().fontSize || 16;
            const next = Math.max(8, Math.min(72, curr + (cmd.delta || 1)));
            applyInlineSpanStyle('fontSize', next + 'px');
            break;
          }
          case 'setLineSpacing': {
            const ls = cmd.lineSpacing || 1.16;
            const blk = getActiveBlock();
            if (blk) {
              blk.style.lineHeight = String(ls);
            }
            document.documentElement.style.setProperty('--doc-line', String(ls));
            break;
          }
          case 'insertTable': {
            const rows = Math.max(1, Math.min(8, cmd.rows || 3));
            const cols = Math.max(1, Math.min(6, cmd.cols || 3));
            let html = '<table><thead><tr>';
            for (let c = 0; c < cols; c++) html += '<th>Header ' + (c + 1) + '</th>';
            html += '</tr></thead><tbody>';
            for (let r = 1; r < rows; r++) {
              html += '<tr>';
              for (let c = 0; c < cols; c++) html += '<td>Cell</td>';
              html += '</tr>';
            }
            html += '</tbody></table><p><br></p>';
            insertHtmlFragment(html);
            return;
          }
          case 'tableAction':
            runTableAction(cmd.action);
            break;
          case 'insertImage': {
            const src = (cmd.dataUri || '').replace(/"/g, '&quot;');
            const alt = (cmd.alt || 'Inserted image').replace(/"/g, '&quot;');
            if (src) {
              insertHtmlFragment('<img src="' + src + '" alt="' + alt + '" /><p><br></p>');
              return;
            }
            break;
          }
          case 'insertShape': {
            const shape = cmd.shape || 'rect';
            const label = shape === 'banner' ? 'Banner Title' : shape === 'circle' ? 'Circle' : shape === 'arrow' ? 'Process Step →' : shape === 'diamond' ? 'Key Decision' : 'Shape';
            insertHtmlFragment('<div class="doc-shape" data-shape="' + shape + '">' + label + '</div><p><br></p>');
            return;
          }
          case 'insertTextBox':
            insertHtmlFragment('<div class="doc-textbox">Type your text box content here…</div><p><br></p>');
            return;
          case 'insertSymbol':
            if (cmd.symbol) {
              document.execCommand('insertText', false, cmd.symbol);
            }
            break;
          case 'insertComment': {
            const safe = (cmd.text || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            if (safe) {
              insertHtmlFragment('<div class="doc-comment"><strong>Comment:</strong> ' + safe + '</div><p><br></p>');
              return;
            }
            break;
          }
          case 'insertCallout': {
            const tone = cmd.tone || 'info';
            const label = tone === 'tip' ? 'Tip' : tone === 'warn' ? 'Note' : 'Highlight';
            insertHtmlFragment('<div class="doc-callout" data-tone="' + tone + '"><b>' + label + ':</b> Type your key note here.</div><p><br></p>');
            return;
          }
          case 'insertDivider':
            insertHtmlFragment('<hr><p><br></p>');
            return;
          case 'insertPageBreak':
            insertHtmlFragment('<div class="doc-page-break" contenteditable="false"></div><p><br></p>');
            return;
          case 'insertLink': {
            const url = (cmd.url || '').trim();
            if (url) {
              const sel = window.getSelection();
              const label = (cmd.label || (sel ? sel.toString() : '') || url).replace(/</g, '&lt;');
              insertHtmlFragment('<a href="' + url.replace(/"/g, '&quot;') + '">' + label + '</a>');
              return;
            }
            break;
          }
          case 'insertDate': {
            const formatted = new Date().toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });
            document.execCommand('insertText', false, formatted);
            break;
          }
          case 'replaceSelection':
            insertHtmlFragment(cmd.html || '');
            return;
          case 'insertHtmlAtCursor':
            insertHtmlFragment(cmd.html || '');
            return;
        }

        saveSelection();
        pushSnapshot();
        emitState(true);
      }

      editor.addEventListener('click', function (e) {
        const li = e.target && e.target.closest ? e.target.closest('ul[data-checklist="true"] li') : null;
        if (li) {
          const rect = li.getBoundingClientRect();
          if (e.clientX - rect.left <= 34) {
            e.preventDefault();
            pushSnapshot();
            const checked = li.getAttribute('data-checked') === 'true';
            li.setAttribute('data-checked', checked ? 'false' : 'true');
            pushSnapshot();
            emitState(true);
          }
        }
      });

      editor.addEventListener('compositionstart', function () {
        isComposing = true;
      });

      editor.addEventListener('compositionend', function () {
        isComposing = false;
        schedulePaginate();
      });

      editor.addEventListener('input', function () {
        saveSelection();
        pushSnapshot();
        schedulePaginate();
        scheduleEmit(true);
      });

      editor.addEventListener('paste', function () {
        setTimeout(function () {
          saveSelection();
          pushSnapshot();
          schedulePaginate();
          emitState(true);
        }, 40);
      });

      // Two-finger pinch-to-zoom handler
      function touchDistance(t1, t2) {
        const dx = t1.clientX - t2.clientX;
        const dy = t1.clientY - t2.clientY;
        return Math.sqrt(dx * dx + dy * dy);
      }

      document.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches.length === 2 && !isDrawActive) {
          isPinching = true;
          pinchStartDist = touchDistance(e.touches[0], e.touches[1]);
          pinchStartZoom = Math.max(0.5, Math.min(2.2, currentConfig.zoomScale || 1));
        }
      }, { passive: true });

      document.addEventListener('touchmove', function (e) {
        if (!isPinching || !e.touches || e.touches.length !== 2 || pinchStartDist <= 0) return;
        e.preventDefault();
        const dist = touchDistance(e.touches[0], e.touches[1]);
        const nextZoom = Number(Math.max(0.5, Math.min(2.2, pinchStartZoom * (dist / pinchStartDist))).toFixed(2));
        if (Math.abs(nextZoom - (currentConfig.zoomScale || 1)) < 0.01) return;
        currentConfig.zoomScale = nextZoom;
        if (currentConfig.layoutMode === 'print') {
          updateOuterBounds();
        } else {
          editor.style.zoom = String(nextZoom);
        }
        if (zoomEmitTimer) clearTimeout(zoomEmitTimer);
        zoomEmitTimer = setTimeout(function () {
          postMessage({ type: 'ZOOM_CHANGED', zoomScale: nextZoom });
        }, 60);
      }, { passive: false });

      document.addEventListener('touchend', function (e) {
        if (isPinching && (!e.touches || e.touches.length < 2)) {
          isPinching = false;
          postMessage({ type: 'ZOOM_CHANGED', zoomScale: currentConfig.zoomScale || 1 });
        }
      });

      document.addEventListener('selectionchange', function () {
        saveSelection();
        scheduleEmit(false);
      });

      editor.addEventListener('focus', function () {
        postMessage({ type: 'EDITOR_FOCUS', focused: true });
        scheduleEmit(false);
      });

      editor.addEventListener('blur', function () {
        saveSelection();
        postMessage({ type: 'EDITOR_FOCUS', focused: false });
      });

      window.__DOCFLOW_BRIDGE__ = {
        runCommand: runCommand,
        applyAppearance: applyAppearance,
        setHtml: function (html) {
          editor.innerHTML = html || '<p><br></p>';
          undoStack = [];
          redoStack = [];
          lastSnapshot = editor.innerHTML;
          schedulePaginate();
          emitState(false);
        },
      };

      window.addEventListener('resize', schedulePaginate);
      editor.addEventListener('load', schedulePaginate, true);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(schedulePaginate);
      }

      editor.innerHTML = ${safeInitial};
      lastSnapshot = getCleanEditorHtml();
      applyAppearance(currentConfig);
      postMessage({ type: 'EDITOR_READY' });
      emitState(false);
      setTimeout(schedulePaginate, 250);
    })();
  </script>
</body>
</html>`;
}
