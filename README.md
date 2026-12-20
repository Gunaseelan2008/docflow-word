<div align="center">

<img src="mobile-app/assets/images/icon.png" alt="DocFlow Word Logo" width="112" height="112" />

# DocFlow Word

**Android-first MS Word-style Rich Document Editor with A4 Print Layout, Native PDF / `.docx` Export, and Universal Multi-Provider AI**

[![CI](https://github.com/Gunaseelan2008/docflow-word/actions/workflows/ci.yml/badge.svg)](https://github.com/Gunaseelan2008/docflow-word/actions/workflows/ci.yml)
[![Build & Release Android APK](https://github.com/Gunaseelan2008/docflow-word/actions/workflows/release-apk.yml/badge.svg)](https://github.com/Gunaseelan2008/docflow-word/actions/workflows/release-apk.yml)
[![Latest Release](https://img.shields.io/github/v/release/Gunaseelan2008/docflow-word?label=APK%20Release&color=185ABD)](https://github.com/Gunaseelan2008/docflow-word/releases/latest)
[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-047857)](LICENSE)

[**Download Android APK (v1.0.0)**](https://github.com/Gunaseelan2008/docflow-word/releases/latest) • [Features](#-features) • [Architecture](#-architecture) • [AI Setup](#-universal-ai-providers) • [Local Development](#-local-development)

</div>

---

## Download & Install Android APK

Grab the ready-to-install production Android APK directly from GitHub Releases:

- **Latest Release:** [github.com/Gunaseelan2008/docflow-word/releases/latest](https://github.com/Gunaseelan2008/docflow-word/releases/latest)
- **File:** `DocFlow-Word-v1.0.0.apk` (universal `arm64-v8a` + `armeabi-v7a`, SHA-256 checksum included)
- **Package ID:** `com.gunaseelan.docflowword`

### Quick Install Steps
1. Download `DocFlow-Word-v1.0.0.apk` on your Android phone or tablet.
2. Open the downloaded file from your Notifications or File Manager.
3. If prompted, allow **Install unknown apps** for your browser or File Manager.
4. Tap **Install** and launch **DocFlow Word**.

---

## Features

### MS Word-Style Editing Experience
- **Tablet & Phone Adaptive Ribbon:** 7-tab top-docked MS Word ribbon (`File`, `Home`, `Insert`, `Draw`, `Layout`, `Review`, `View`) with non-modal anchored popovers so your Android keyboard never dismisses unexpectedly.
- **Floating Keyboard Toolbar:** Compact formatting strip on phones with live alignment indicators, font styling, lists, headings, and colors.
- **Live Document Ruler:** Visual margin and column guides integrated cleanly above the A4 page canvas.

### Multi-Page A4 Print Layout Engine
- **True Virtual A4 / Letter / Legal Pagination:** Automatically flows paragraphs, headings, nested bullet/numbered lists, callouts, and tables across distinct white paper sheets with clean inter-page gaps and `Page X of N` footers.
- **Keep-With-Next Headings & Smart Nested List Splitting:** Prevents orphaned section headings and keeps multi-level lists readable across page breaks.
- **Pinch-to-Zoom (`50%`–`220%`):** Smooth 60fps two-finger zoom plus a quick zoom control bar.
- **Mobile Reflow Mode:** One-tap switch between A4 Print Layout and edge-to-edge Mobile Reading/Editing mode.

### Rich Content & Tools
- **Typography & Paragraph Controls:** 21 font families, font sizing, Bold, Italic, Underline, Strikethrough, Subscript, Superscript, Text Color, Highlight, Word Style presets, Change Case, Format Painter, LTR/RTL direction, Indents, and Line Spacing.
- **Insert Suite:** Editable Tables (add/delete rows & columns), Images from Gallery or Camera, Shapes, Text Boxes, Callouts, Comments, Links, Symbols, Dates, Dividers, and Manual Page Breaks.
- **Freehand Draw Layer:** Pen, highlighter, color & stroke width picker, undo, clear, and commit directly into your document.
- **Review & Utilities:** Find & Replace, Read Aloud (Text-to-Speech), formatting marks (`¶`), and undo/redo history.

### Universal Multi-Provider AI
- **Full Document AI Enhance (`✨ Enhance`):** Opens a prompt-first sheet (`ASK AI TO CUSTOMIZE` + one-tap style chips + `Cancel` / `API Key` / `Done`) so tapping `Enhance` **never burns tokens automatically**. Give a custom prompt, pick a preset refinement, or leave the prompt empty and tap `Done` to let AI auto-analyze and redesign your entire document (with live scan animation on the A4 canvas).
- **Language-Fidelity Editing:** Preserves the exact language of your content (Tamil, English, bilingual, etc.) and keeps every number, calculation, date, and name intact.
- **AI Assist Sheet:** Focused Rewrite, Fix Grammar, and Summarize actions for either selected text or the full document.
- **Bring Your Own Key (BYOK):** Auto-detects provider from your API key prefix and stores credentials strictly on-device in `AsyncStorage`.

### Export, Storage & Templates
- **Native PDF Export:** Generates crisp A4/Letter/Legal print-ready PDFs with table header contrast protection and page-break guards via `expo-print` + `expo-sharing`.
- **Editable Word (`.docx`) Export:** Converts editor HTML into real Word paragraphs, headings, runs, styled lists, colors, alignment, and native Word tables using the `docx` npm package.
- **Offline-First Storage & Auto-Save:** Debounced `AsyncStorage` persistence so edits are never lost.
- **Starter Templates:** Blank Document, Professional Resume, Business Letter, and Meeting Notes.

---

## Architecture

```mermaid
flowchart TB
    UI["Expo Router UI<br/>(Home, Editor, Settings)"]
    Ribbon["MS Word Ribbon & Popovers<br/>(TopRibbonBar, KeyboardToolbar, Ruler)"]
    Canvas["RichTextCanvas WebView<br/>(Multi-Page A4 Engine + Draw Layer)"]
    Sheets["Keyboard-Safe Bottom Sheets<br/>(AI Enhance, AI Assist, Export)"]
    AI["Universal AI Client<br/>(Gemini / OpenAI / Claude / Groq / OpenRouter / DeepSeek / Grok / Custom)"]
    Export["Document Exporters<br/>(PDF via expo-print & DOCX via docx)"]
    Store["Offline State & Storage<br/>(Zustand + AsyncStorage)"]

    UI --> Ribbon
    UI --> Canvas
    UI --> Sheets
    Ribbon --> Canvas
    Canvas <--> Store
    Sheets --> AI
    Sheets --> Export
    AI --> Canvas
    Export --> Store
```

---

## Universal AI Providers

Open **Settings** (or tap **API Key** inside the AI Enhance sheet) and paste any supported key — DocFlow Word auto-detects the provider:

| Provider | Key Prefix | Default Model |
| :--- | :--- | :--- |
| **Google Gemini** | `AIza...` | `gemini-2.5-flash` |
| **OpenAI (GPT)** | `sk-...` | `gpt-4o-mini` |
| **Anthropic Claude** | `sk-ant-...` | `claude-3-5-sonnet-latest` |
| **Groq** | `gsk_...` | `llama-3.3-70b-versatile` |
| **OpenRouter** | `sk-or-...` | Auto-routed model |
| **DeepSeek** | `sk-...` | `deepseek-chat` |
| **xAI Grok** | `xai-...` | `grok-2-latest` |
| **Custom OpenAI-Compatible** | Any | Configurable Base URL & Model |

> **Privacy Note:** Your API keys and documents stay strictly on your device (`AsyncStorage`). Zero telemetry, zero hardcoded secrets, zero intermediary servers.

---

## Repository Structure

```text
docflow-word/
├── .github/workflows/
│   ├── ci.yml                  # TypeScript & Expo Doctor checks on push/PR
│   └── release-apk.yml         # Automated Android Release APK build & GitHub Release
├── docs/
│   └── PLAN.md                 # Architecture & feature design decisions
├── mobile-app/                 # Expo SDK 58 / React Native 0.88 / TypeScript app
│   ├── assets/images/          # Custom DocFlow Word icons, adaptive icons & splash
│   ├── src/
│   │   ├── app/                # Expo Router screens (tabs, editor/[id], settings)
│   │   ├── components/         # Editor engine, ribbon, popovers, bottom sheets & home UI
│   │   ├── constants/          # Fonts, styles, theme presets & palettes
│   │   ├── data/               # Starter templates & sample documents
│   │   ├── services/           # Universal AI, AI Enhance, PDF & DOCX export services
│   │   ├── storage/            # AsyncStorage persistence layers
│   │   ├── store/              # Zustand editor & settings stores
│   │   ├── theme/              # Light/dark design tokens
│   │   └── utils/              # HTML helpers & HTML-to-DOCX converter
│   ├── app.json
│   ├── eas.json
│   └── package.json
├── n8n-workflows/
│   └── ai-writer-workflow.json # Optional self-hosted n8n -> Gemini webhook workflow
├── LICENSE                     # MIT License
└── README.md
```

---

## Local Development

### Prerequisites
- **Node.js** 20+ (22 LTS recommended)
- **Expo Go** on your Android phone/tablet (or an Android emulator)

### Run Locally
```bash
git clone https://github.com/Gunaseelan2008/docflow-word.git
cd docflow-word/mobile-app
npm install
npx expo start
```

### Verification Checks
```bash
npm run typecheck    # TypeScript strict check (tsc --noEmit)
npx expo-doctor      # Expo SDK compatibility & config health check
```

---

## Building the Android APK

### Option 1: GitHub Actions CI/CD (Recommended — Automated)
Push a semantic version tag to automatically compile, verify, checksum, and publish a signed Release APK to **GitHub Releases**:
```bash
git tag v1.0.1
git push origin v1.0.1
```
You can also trigger a manual build anytime from **Actions → Build & Release Android APK → Run workflow**.

### Option 2: EAS Build
```bash
cd mobile-app
npx eas-cli build --platform android --profile preview
```

### Option 3: Local Android SDK (JDK 21 required)
```bash
cd mobile-app
npx expo prebuild --platform android --clean
cd android
./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
```

---

## License

Released under the [MIT License](LICENSE) — Copyright © 2026 Gunaseelan.
