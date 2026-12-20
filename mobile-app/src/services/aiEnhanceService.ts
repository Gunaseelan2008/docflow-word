import { requestUniversalAiChat } from '@/services/aiService';
import { AppSettings } from '@/types/document';
import { stripHtmlToMultilineText } from '@/utils/htmlHelpers';

export interface EnhanceDocumentParams {
  title: string;
  html: string;
  customInstruction?: string;
  settings: Partial<AppSettings>;
}

export type EnhanceDocumentResult =
  | {
      success: true;
      html: string;
      providerLabel: string;
      modelUsed: string;
      latencyMs: number;
    }
  | {
      success: false;
      error: string;
      needsApiKey?: boolean;
    };

const ARCHITECT_SYSTEM_PROMPT = `You are a world-class MS Word Document Architect and Designer.
Your job is to read the user's raw document, deeply understand its exact meaning, domain, purpose, and language, and FULLY REDESIGN AND EDIT the entire document into a stunning, publication-grade, editable A4 Word HTML document.

CRITICAL RULES:
1. STRICT LANGUAGE FIDELITY: Keep the EXACT language of the user's content!
   - If the document is in Tamil, EVERY title, section heading, table column header, label, summary, and footer you create MUST be in clean, natural Tamil.
   - If it is in English, keep it in English.
   - If it is bilingual, preserve the natural mix seamlessly.
2. ZERO DATA LOSS & 100% FACTUAL ACCURACY:
   - Keep EVERY number, measurement, square feet calculation, formula, price, amount, date, name, address, party, and technical specification accurately preserved.
   - Clean up stray typing symbols (like fake bullet characters Ø, §, inconsistent underscores _____, extra blank dashes, erratic tabs/spaces) and fix obvious spelling/grammar typos without changing meaning.
3. ADAPT LAYOUT TO THE ACTUAL CONTENT:
   - Estimate / Invoice / Calculation sheet → styled header banner, key summary metrics table, crisp itemized calculation tables with right-aligned numbers and highlighted total rows, clean bulleted material specifications, and dual signature block if parties are present.
   - Agreement / Legal Contract → formal header with centered/accented title, clearly structured numbered clauses, highlighted parties section, and proper signature lines.
   - Resume / CV → executive name header, contact bar, structured Experience/Education/Skills sections with clean hierarchy.
   - Letter / Memo → clean letterhead/sender block, date, recipient, polished body paragraphs, formal sign-off.
   - Notes / Report → clean title banner, executive highlights callout box, organized numbered sections, tables/lists where helpful.
4. VALID RICH WORD HTML ONLY:
   - Use ONLY semantic, editable HTML elements with tasteful inline A4 print-friendly CSS: <h1>, <h2>, <h3>, <p>, <strong>, <em>, <u>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <ul>, <ol>, <li>, <blockquote>, <div>, <hr>, <br>.
   - Do NOT wrap the entire document inside a single outer <div> wrapper — emit top-level semantic blocks (<div> header banner, <h2>, <p>, <table>, <ul>, <ol>, <blockquote>, etc.) directly so multi-page A4 pagination flows cleanly.
   - Tables MUST use style="width:100%;border-collapse:collapse;" and visible borders (1px solid #CBD5E1), generous cell padding (7px 10px), crisp header shading, and zebra striping (#F8FAFC) on alternating rows. Always apply background-color and color directly onto each <th> element (e.g. <th style="background-color:#185ABD;color:#FFFFFF;border:1px solid #CBD5E1;padding:7px 10px;">) rather than only on <tr>.
   - Do NOT use position:fixed, position:absolute, <script>, <style>, <html>, <head>, <body>, or CSS grid/flexbox that breaks inside Word/PDF export.
   - Pick a refined accent color suited to the document domain (e.g. #B91C1C crimson for legal/construction agreements, #185ABD Word blue for corporate/technical/estimates, #047857 emerald for financial/clean reports).
   - OUTPUT ONLY THE RAW INNER HTML. Do not wrap in markdown code fences (\`\`\`) or add commentary before/after.`;

function extractCleanHtml(raw: string): string {
  let out = (raw || '').trim();
  // Strip markdown code fences if the AI included them
  const fenceMatch = /^```(?:html)?\s*([\s\S]*?)\s*```$/i.exec(out);
  if (fenceMatch) {
    out = fenceMatch[1].trim();
  }
  out = out.replace(/^```(?:html)?\s*/i, '').replace(/\s*```$/i, '').trim();

  // Extract body innerHTML if the model returned a full HTML document
  const bodyMatch = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(out);
  if (bodyMatch) {
    out = bodyMatch[1].trim();
  }

  // Strip any accidental <script> or <style> tags
  out = out
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .trim();

  return out;
}

export async function enhanceDocumentWithAi({
  title,
  html,
  customInstruction,
  settings,
}: EnhanceDocumentParams): Promise<EnhanceDocumentResult> {
  const plain = stripHtmlToMultilineText(html).trim();
  if (!plain) {
    return {
      success: false,
      error: 'Please write some content in your document before enhancing.',
    };
  }

  const userPromptParts = [
    `Document Title: ${title.trim() || 'Untitled Document'}`,
  ];

  if (customInstruction && customInstruction.trim()) {
    userPromptParts.push(
      `SPECIFIC USER CUSTOMIZATION REQUEST:\n${customInstruction.trim()}`,
      `Apply the user's customization request thoroughly while preserving all content, language, and numbers.`,
      `CURRENT DOCUMENT HTML TO EDIT:\n${html}`
    );
  } else {
    userPromptParts.push(
      `Analyze this raw document carefully, fix typos/formatting artifacts, understand what kind of document it is, and rebuild it into a complete, well-organized, visually stunning A4 MS Word HTML document.`,
      `RAW DOCUMENT TEXT:\n${plain}`,
      `RAW DOCUMENT HTML (for any existing tables/formatting hints):\n${html}`
    );
  }

  const res = await requestUniversalAiChat({
    systemPrompt: ARCHITECT_SYSTEM_PROMPT,
    userPrompt: userPromptParts.join('\n\n'),
    settings,
    timeoutMs: 65_000,
  });

  if (!res.success) {
    return {
      success: false,
      error: res.error,
      needsApiKey: res.needsApiKey,
    };
  }

  const cleanHtml = extractCleanHtml(res.result);
  if (!cleanHtml || !/</.test(cleanHtml)) {
    return {
      success: false,
      error: `${res.providerLabel} did not return valid HTML formatting. Please try again.`,
    };
  }

  return {
    success: true,
    html: `${cleanHtml}<p><br></p>`,
    providerLabel: res.providerLabel,
    modelUsed: res.modelUsed,
    latencyMs: res.latencyMs,
  };
}

const KNOWN_ACCENTS = [
  '#185ABD',
  '#B91C1C',
  '#047857',
  '#6D28D9',
  '#B45309',
  '#1E293B',
  '#0F766E',
  '#1D4ED8',
  '#DC2626',
  '#1E40AF',
  '#1E3A8A',
  '#991B1B',
  '#065F46',
  '#5B21B6',
];

export function recolorEnhancedHtml(
  html: string,
  previousAccent: string | null,
  newAccentHex: string
): string {
  let updated = html;
  const targets = previousAccent
    ? Array.from(new Set([previousAccent, ...KNOWN_ACCENTS]))
    : KNOWN_ACCENTS;
  for (const oldHex of targets) {
    if (oldHex.toLowerCase() === newAccentHex.toLowerCase()) continue;
    const regex = new RegExp(oldHex, 'gi');
    updated = updated.replace(regex, newAccentHex);
  }
  return updated;
}
