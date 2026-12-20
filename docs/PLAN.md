# DocFlow Word — Architecture & Implementation Plan

An Android-first "MS Word"-style rich document editor built with **Expo + TypeScript + expo-router**, offline-first local storage via **AsyncStorage**, native **PDF** and **DOCX** export, and an **n8n → Google Gemini Flash** AI writing assistant.

---

## 1. Recorded Autonomous Decisions

| Area | Decision | Rationale |
|---|---|---|
| **Project Directory** | `C:\Users\seeth\.gemini\antigravity\scratch\word-editor` | No active workspace was open; structured as a clean monorepo with `/docs`, `/n8n-workflows`, `/mobile-app`, and root `/README.md`. |
| **Fixed Tech Stack** | Expo (latest stable SDK) + TypeScript + `expo-router`; `react-native-pell-rich-editor` + `react-native-webview`; `@react-native-async-storage/async-storage`; `expo-print` + `expo-sharing`; `docx` + `expo-file-system` + `expo-sharing`; n8n webhook → Gemini REST API. | Strictly follows fixed stack requirements. Every mobile package will be installed via `npx expo install` to match the installed Expo SDK. |
| **Visual Identity & Android Ergonomics** | Word-inspired palette: `#185ABD` primary blue header (`#103F85` pressed accent, `#E8F0FE` active toolbar tint), `#F3F4F6` workspace desk backdrop, centered `#FFFFFF` A4-proportioned page canvas with subtle elevation and reading margins (`20px` horizontal, `24px` vertical), and a floating keyboard-aware bottom formatting ribbon. | Immediately familiar MS Word feel optimized for one-handed Android editing and legibility. |
| **Android Keyboard Handling** | `"softwareKeyboardLayoutMode": "resize"` under `expo.android` in `app.json`, paired with `SafeAreaView` + `KeyboardAvoidingView` (`behavior="padding"` on iOS) and a `useKeyboard` visibility/height listener hook on Android. | Ensures the floating bottom formatting ribbon always docks cleanly directly above the soft keyboard without overlapping editable lines. |
| **Storage Architecture** | Split index + per-document keys in `AsyncStorage`: `@word_editor/docs_index` (`DocMeta[]`), `@word_editor/doc:<id>` (full `Doc` payload), and `@word_editor/settings` (`AppSettings`). Canonical model remains `Doc { id, title, html, updatedAt }` with `updatedAt` as Unix epoch milliseconds (`number`). | Keeps Home screen list rendering fast without loading or parsing large HTML bodies for every document. |
| **Hermes-Safe HTML-to-DOCX Engine** | Pure TypeScript HTML tokenizer and tree builder (`src/utils/htmlToDocx.ts`) converting editor HTML to `docx` `Paragraph` and `TextRun` nodes, serialized with `Packer.toBase64String()` and saved as base64 via `expo-file-system`. | React Native (Hermes) has no browser `DOMParser`. Supports `<h1>`–`<h3>`, `<p>`, `<div>`, `<br>`, `<ul>`, `<ol>`, `<li>`, `<b>`/`<strong>`, `<i>`/`<em>`, `<u>`, `<font color>`, `<span style="color:...">`, `style="text-align:..."`, `align="..."`, and HTML entities. |
| **n8n + Gemini Integration** | Webhook: `POST /webhook/ai-assist` with n8n built-in `Header Auth` (`httpHeaderAuth`, default header `x-ai-secret`). Gemini: `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent` using n8n's predefined **Google Gemini(PaLM) Api** credential (`googlePalmApi`). | Uses a current non-deprecated Flash model (avoiding deprecated `gemini-2.5-*` and `gemini-2.0-*`), omits deprecated `temperature`/`topP`/`topK` parameters, and keeps all API keys strictly in n8n credentials rather than workflow JSON or mobile code. |
| **TypeScript Strictness** | Dedicated ambient declaration file `src/types/react-native-pell-rich-editor.d.ts` (if library typings are incomplete or loose). | Ensures `npx tsc --noEmit` passes under strict mode with zero `@ts-ignore` suppressions. |

---

## 2. System Architecture

```mermaid
flowchart LR
  subgraph Mobile["Mobile App (Expo + expo-router)"]
    Screens["Screens: Home / Editor / Settings"]
    Bridge["RichEditor WebView Bridge"]
    AutoSave["useDebouncedSave (800ms)"]
    ExportEng["Export Engine (PDF & DOCX)"]
    AiClient["aiService (POST + Header Auth)"]
  end

  subgraph Device["Local Device Storage & Sharing"]
    AS["AsyncStorage (Docs Index, Doc Payloads, Settings)"]
    FS["expo-file-system & expo-print"]
    Share["expo-sharing (Android Share Sheet)"]
  end

  subgraph Backend["n8n AI Writer Workflow"]
    WH["Webhook (POST /ai-assist, Header Auth)"]
    Validate["Code: Validate & Build Prompt"]
    Gemini["HTTP Request: Gemini Flash generateContent"]
    Extract["Code: Extract Text"]
    RespOk["Respond to Webhook (200 JSON)"]
    RespErr["Respond to Webhook (4xx/5xx JSON)"]
  end

  Screens --> Bridge
  Screens --> AutoSave
  Screens --> ExportEng
  Screens --> AiClient
  AutoSave --> AS
  Screens --> AS
  ExportEng --> FS
  FS --> Share
  AiClient --> WH
  WH --> Validate
  Validate --> Gemini
  Gemini --> Extract
  Extract --> RespOk
  Validate -. "onError" .-> RespErr
  Gemini -. "onError" .-> RespErr
  Extract -. "onError" .-> RespErr
```

---

## 3. Folder Structure

```text
word-editor/
├── docs/
│   └── PLAN.md
├── n8n-workflows/
│   └── ai-writer-workflow.json
├── mobile-app/
│   ├── app/
│   │   ├── _layout.tsx              # Stack navigator with #185ABD Word-blue theme
│   │   ├── index.tsx                # Home: Recent docs, Blank doc, 3 Templates
│   │   ├── settings.tsx             # n8n Webhook URL, Secret, Test Connection
│   │   └── editor/
│   │       └── [id].tsx             # Rich editor, A4 canvas, bottom ribbon, AI drawer
│   ├── src/
│   │   ├── components/
│   │   │   ├── DocCard.tsx          # Recent document list card with actions
│   │   │   ├── TemplateCard.tsx     # Resume / Letter / Meeting Notes card
│   │   │   ├── EditorHeader.tsx     # Blue #185ABD bar, inline title, save badge, export & AI triggers
│   │   │   ├── EditorToolbar.tsx    # Floating keyboard-aware bottom ribbon + sub-pickers
│   │   │   ├── ColorPickerBar.tsx   # Text color swatch strip above ribbon
│   │   │   ├── ExportSheet.tsx      # Modal sheet to export as PDF or .docx
│   │   │   └── AiAssistDrawer.tsx   # Bottom sheet: Rewrite, Summarize, Fix Grammar + Replace/Insert
│   │   ├── constants/
│   │   │   └── theme.ts             # Colors (#185ABD, #FFFFFF, #F3F4F6...), spacing, A4 metrics
│   │   ├── hooks/
│   │   │   ├── useDebouncedSave.ts  # 800ms debounced AsyncStorage save + unmount/background flush
│   │   │   └── useKeyboard.ts       # Android/iOS keyboard visibility & height hook
│   │   ├── services/
│   │   │   ├── aiService.ts         # POST to n8n webhook with header auth & timeout
│   │   │   ├── exportPdf.ts         # A4 print HTML wrapper -> expo-print -> expo-sharing
│   │   │   └── exportDocx.ts        # htmlToDocx -> Packer.toBase64String -> expo-file-system -> expo-sharing
│   │   ├── storage/
│   │   │   ├── docStorage.ts        # CRUD for Doc {id, title, html, updatedAt} in AsyncStorage
│   │   │   └── settingsStorage.ts   # Load/save {webhookUrl, webhookSecret, headerName}
│   │   ├── templates/
│   │   │   └── builtInTemplates.ts  # Resume, Business Letter, Meeting Notes HTML templates
│   │   ├── types/
│   │   │   ├── document.ts          # Doc, Template, AppSettings, AiAction, SaveStatus types
│   │   │   └── react-native-pell-rich-editor.d.ts
│   │   └── utils/
│   │       ├── htmlToDocx.ts        # Pure-TS HTML parser -> docx Paragraphs & TextRuns
│   │       └── htmlHelpers.ts       # Strip HTML for previews/AI fallback, plain-text to HTML paragraphs
│   ├── app.json
│   ├── package.json
│   └── tsconfig.json
└── README.md                        # Added in Phase 4
```

---

## 4. Data Models

```ts
export interface Doc {
  id: string;
  title: string;
  html: string;
  updatedAt: number; // Unix epoch milliseconds
}

export interface DocMeta {
  id: string;
  title: string;
  preview: string;   // Plain-text snippet for Home list card
  updatedAt: number;
}

export interface DocTemplate {
  id: 'resume' | 'letter' | 'meeting-notes';
  name: string;
  subtitle: string;
  icon: string;
  defaultTitle: string;
  html: string;
}

export interface AppSettings {
  webhookUrl: string;
  webhookSecret: string;
  headerName: string; // Default: 'x-ai-secret'
}

export type AiAction = 'rewrite' | 'summarize' | 'grammar';

export interface AiAssistRequest {
  text: string;
  action: AiAction;
}

export type AiAssistResponse =
  | { success: true; result: string }
  | { success: false; error: string };
```

### AsyncStorage Keys
- `@word_editor/docs_index`: JSON-serialized `DocMeta[]` sorted descending by `updatedAt`.
- `@word_editor/doc:<id>`: JSON-serialized `Doc`.
- `@word_editor/settings`: JSON-serialized `AppSettings` (defaults to `{ webhookUrl: '', webhookSecret: '', headerName: 'x-ai-secret' }`).

---

## 5. Screen & Feature Specifications

### 5.1 Home Screen (`app/index.tsx`)
- **`#185ABD` header** with app title, inline search toggle (filters recent documents by title/preview), and Settings gear button.
- **Start a New Document** horizontal row:
  - **Blank Document** card (creates empty `Doc` and navigates immediately to `/editor/[id]`).
  - **3 Built-in Templates**: **Resume**, **Letter**, and **Meeting Notes** (instantiates a new `Doc` pre-populated with structured, editable HTML).
- **Recent Documents** vertical list sorted by `updatedAt` descending:
  - Shows document title, truncated plain-text preview, and relative timestamp.
  - Overflow button / long-press actions: **Rename**, **Duplicate**, **Delete** (with confirmation alert).
  - Clean empty state when no documents exist.

### 5.2 Editor Screen (`app/editor/[id].tsx`)
- **Blue Header (`EditorHeader`, `#185ABD`)**:
  - Back button (flushes any pending debounced save before navigating back).
  - Inline editable `TextInput` bound to `doc.title`.
  - Auto-save status indicator (`Saving...`, `Saved`, `Unsaved`).
  - AI Sparkle trigger button (opens `AiAssistDrawer`).
  - Export/Share trigger button (opens `ExportSheet`).
- **A4 Page Canvas**:
  - Scrollable desk backdrop (`#F3F4F6`) housing a centered white A4-style page container (`#FFFFFF`, subtle shadow/border, `minHeight: 760`, `20px` horizontal / `24px` vertical padding).
  - Embeds `RichEditor` (`react-native-pell-rich-editor` backed by `react-native-webview`) with Word-like injected CSS: clean sans-serif font stack (`Calibri, Roboto, sans-serif`), clear H1–H3 hierarchy, `1.5` line-height, crisp paragraph spacing, and indented bullet/numbered lists.
- **Floating Keyboard-Aware Bottom Ribbon (`EditorToolbar`)**:
  - Docks cleanly right above the Android soft keyboard (`resize` mode + keyboard height/visibility tracking).
  - Controls:
    - **Bold**, **Italic**, **Underline**
    - **Headings** expandable sub-bar (`Body`, `H1`, `H2`, `H3`)
    - **Lists** (`Bulleted`, `Numbered`)
    - **Alignment** expandable sub-bar (`Left`, `Center`, `Right`, `Justify`)
    - **Text Color** expandable swatch strip (`ColorPickerBar`): `#111827`, `#185ABD`, `#DC2626`, `#16A34A`, `#D97706`, `#7C3AED`, `#4B5563`

### 5.3 Auto-Save (`useDebouncedSave`)
- `800ms` debounce on every title or HTML edit.
- Immediate flush on:
  - App moving to background/inactive (`AppState` change listener).
  - Leaving the editor screen (Back button press / component unmount).
  - Triggering Export so the saved state matches the exported document.

### 5.4 PDF & `.docx` Export (`ExportSheet`, `exportPdf.ts`, `exportDocx.ts`)
- **PDF Export**:
  - Wraps `doc.html` in a styled HTML document with `@page { size: A4; margin: 20mm; }` and clean typography.
  - Generates PDF with `Print.printToFileAsync`, renames to `<sanitized-title>.pdf` inside app cache/document directory, and opens the Android share sheet via `Sharing.shareAsync`.
- **DOCX Export**:
  - Parses `doc.html` through the pure-TS Hermes-safe tokenizer `src/utils/htmlToDocx.ts`.
  - Preserves **bold**, *italic*, underline, **headings** (`H1`–`H3` via `HeadingLevel`), **bulleted & numbered lists**, **paragraph alignment** (`AlignmentType`), and **text color** (normalizing both `#hex` and `rgb(...)` values to 6-digit hex).
  - Builds a `docx` `Document`, serializes via `Packer.toBase64String()`, writes `<sanitized-title>.docx` as base64 using `expo-file-system`, and shares via `Sharing.shareAsync`.

### 5.5 AI Assist Drawer (`AiAssistDrawer` + `aiService.ts`)
- Queries current WebView text selection right before opening:
  - Targets **selected text** when non-empty.
  - Falls back to **full document plain text** otherwise.
  - Displays a clear scope badge (`Selected text` vs `Entire document`).
- Action chips:
  - **Rewrite** (`action: 'rewrite'`)
  - **Summarize** (`action: 'summarize'`)
  - **Fix Grammar** (`action: 'grammar'`)
- States & actions:
  - **Loading state** with spinner and action label.
  - **Error state** with clear message and direct **Open Settings** button when webhook URL is missing or returns `401`/`403`.
  - **Result state** with scrollable output preview plus:
    - **Replace**: replaces the active selection via WebView JS (`execCommand('insertHTML', ...)` / range replacement) or replaces full document HTML when operating on the entire document.
    - **Insert**: appends formatted HTML paragraphs at the cursor or end of the document.

### 5.6 Settings Screen (`app/settings.tsx`)
- Form fields persisted to `AsyncStorage`:
  - **Webhook URL** (e.g., `http://<LAN-IP>:5678/webhook/ai-assist` or tunnel HTTPS URL)
  - **Header Name** (default: `x-ai-secret`)
  - **Header Secret** (masked input matching the n8n `Header Auth` credential value)
- **Test Connection** button:
  - Sends `POST` with `{ text: "The team are meeting tomorrow to discuss there project milestones.", action: "grammar" }`.
  - Displays round-trip latency (ms) and Gemini's corrected output on success, or actionable HTTP/network troubleshooting hints on failure (e.g., `401` wrong secret, `404` workflow inactive or wrong path, timeout/LAN firewall).

---

## 6. n8n AI Writer Workflow (`/n8n-workflows/ai-writer-workflow.json`)

Strictly composed of only the 4 requested core node types:
1. **`n8n-nodes-base.webhook`** (`v2.3`): `POST`, path `ai-assist`, `authentication: "headerAuth"`, `responseMode: "responseNode"`.
2. **`n8n-nodes-base.code`** (`v2`, *Validate & Build Prompt*): validates `{ text, action }` (`text` non-empty string ≤ 50,000 chars; `action` in `rewrite | summarize | grammar`) and builds a concise instruction prompt; throws `VALIDATION_ERROR: ...` on bad input.
3. **`n8n-nodes-base.httpRequest`** (`v4.5`, *Call Gemini Flash API*): `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent` authenticated via predefined `googlePalmApi` credential (`retryOnFail: true`, `maxTries: 3`, `waitBetweenTries: 5000`, `timeout: 30000`).
4. **`n8n-nodes-base.code`** (`v2`, *Extract Gemini Text*): checks `promptFeedback.blockReason` and `finishReason`, concatenates text parts, throws `UPSTREAM_ERROR: ...` if blocked or empty.
5. **`n8n-nodes-base.respondToWebhook`** (`v1.5`, *Respond Success*): returns HTTP `200` with `{ "success": true, "result": "..." }`.
6. **`n8n-nodes-base.respondToWebhook`** (`v1.5`, *Respond Error*): connected to `onError` (`output(1)`) of both Code nodes and the HTTP Request node; maps errors to appropriate HTTP status codes (`400`, `429`, `504`, `502`) and returns sanitized `{ "success": false, "error": "..." }`.

---

## 7. Phased Delivery Roadmap

- **Phase 1 — Architecture & n8n Workflow (Current Phase)**
  - Deliver `/docs/PLAN.md` and importable `/n8n-workflows/ai-writer-workflow.json`.
  - Validate workflow structure and node configurations.
  - Stop and summarize for review.
- **Phase 2 — Mobile App Scaffold**
  - Create `/mobile-app` with `npx create-expo-app` (latest stable SDK, TypeScript, `expo-router`).
  - Install all fixed-stack packages with `npx expo install`.
  - Configure `#185ABD` theme, `softwareKeyboardLayoutMode: "resize"`, and ambient typings.
  - Verify `npx expo-doctor` and `npx tsc --noEmit` pass cleanly.
- **Phase 3 — Full Feature Implementation**
  - Implement Home screen + 3 HTML templates (Resume, Letter, Meeting Notes).
  - Implement Rich Editor screen with A4 canvas, keyboard-aware bottom ribbon, and debounced auto-save.
  - Implement PDF & Hermes-safe `.docx` export + Android share sheet.
  - Implement AI Assist bottom sheet drawer + Settings screen with Test Connection.
- **Phase 4 — Verification & Documentation**
  - Run `npx expo-doctor`, `npx tsc --noEmit`, and `npx expo start` verification (no red errors).
  - Add root `/README.md` covering workflow import, credential setup, activation, and phone-to-n8n connectivity (LAN IP and tunnel options).
