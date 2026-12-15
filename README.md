# PromptDock ⚡

> **Built by [Felix / schema/f](https://github.com/Flx-xlF)**

### *Turn Microsoft Copilot, Google Gemini, ChatGPT, and Claude into a structured multi-turn workflow cockpit—with guided checkpoints, contextual inline commenting, word-level diffs, and offline-ready mobile sync.*

[![Manifest V3](https://img.shields.io/badge/Extension-Manifest%20V3-blue?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Chromium & Firefox](https://img.shields.io/badge/Browsers-Chrome%20%7C%20Edge%20%7C%20Firefox%20115+-4F46E5)](https://github.com/Flx-xlF/PromptDock)
[![Microsoft Copilot](https://img.shields.io/badge/Microsoft%20Copilot-M365%20%7C%20Outlook%20%7C%20Teams-0078D4?logo=microsoft&logoColor=white)](https://copilot.cloud.microsoft)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-Web%20App-8E75B2?logo=googlegemini&logoColor=white)](https://gemini.google.com)
[![ChatGPT](https://img.shields.io/badge/ChatGPT-Web%20App-10A37F?logo=openai&logoColor=white)](https://chatgpt.com)
[![Claude](https://img.shields.io/badge/Claude-Web%20App-D97706?logo=anthropic&logoColor=white)](https://claude.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

---

> **Executive Overview & Companion Case Study ([Terrain](https://github.com/Flx-xlF/strategic-analysis-app-case-study)):**  
> PromptDock is the shipped browser-extension implementation of the **"Top-Down In-Workflow Enablement"** concept explored in **Terrain**. Instead of burying corporate communication rules in static PDFs, PromptDock delivers governed multi-turn workflows directly inside Microsoft Copilot (M365, Outlook, Teams), Gemini, ChatGPT, and Claude—keeping strategic judgment and final sign-off human.  
> 👉 **[Terrain Visual Introduction (`00 Overview`)](https://flx-xlf.github.io/strategic-analysis-app-case-study/)** · **[Terrain Interactive Demo (`01–03`)](https://flx-xlf.github.io/strategic-analysis-app-case-study/?view=demo)**

---

PromptDock (`v2.2.0`) is a lightweight, zero-telemetry Manifest V3 extension that brings structured workflows to browser-based AI chats. Launch single-shot prompts or guided two-turn workflows in one click, inspect and steer Turn 1 research at an in-chat checkpoint before drafting, and annotate AI outputs inline with word-level diff previews—running locally in your browser with no backend server.

## How a Guided Workflow Runs

1. **Launch from the Command Palette (`⌘K` / `Ctrl+K`) or Global Shortcut:** Pick a workflow; PromptDock preserves any already-attached `/` context chips or pasted drafts and injects Turn 1 cleanly into the active chat.
2. **Pause & Steer at the Checkpoint:** While the model streams, the HUD minimizes into a compact 36px status capsule. Once Turn 1 delivers a concise diagnosis and source check, the HUD expands above the composer so you can add a steering note (or click a modifier chip) before advancing.
3. **Draft, Refine Inline & Finish:** Turn 2 produces the final deliverable, and the HUD auto-closes smoothly after 2 seconds. Highlight any passage in the AI reply to attach inline rewrite comments and inspect changes in a Myers word-level diff modal.

---

## Core Capabilities

### ⚡ Command Palette & 3-Tier Prompt Injection
* **Fast Discovery:** Instant search (`⌘K` / `Ctrl+K`), compact category filter pills (`Alle`, `PR & Medien`, `Review & Audit`, `Planung`, `Eigene`), crisp 2-line workflow cards with turn badges (`2T` / `1T`), drag-and-drop reordering, an auto-send toggle, and a live `chrome.storage.sync` usage meter.
* **Editable Style Anchors (`✦ Mein Stil`):** Open the `✦ Mein Stil` sheet from the popup header to edit or reset all four genre style anchors (`Medien`, `E-Mail`, `Artikel`, `Social`) in `chrome.storage.local` (up to 1,200 chars/genre)—automatically applied across Guided Turn 2, global shortcuts, JSON backups, and Mobile Gist Express sync.
* **Resilient Rich-Text Injection:** Uses a 3-tier pipeline—synthetic `ClipboardEvent('paste')` with synchronous verification, formatted `insertHTML`, and direct DOM / React native value-setter fallbacks—across ProseMirror, Lexical, Quill, textareas, and nested M365/Outlook iframes. Preserves existing `/` entity chips on Turn 1 and falls back to the clipboard with a toast notification whenever no input field is reachable.

### 🧭 Linear In-Chat Cockpit ("Rail & Checkpoint")
* **Adaptive Floating HUD:** Renders inside an isolated Shadow DOM and anchors 10px above the host chat composer via `ResizeObserver` and viewport clamping. Supports pointer-capture drag repositioning (double-click to snap back), adapts automatically to narrow Outlook/Teams sidebars (`<= 460px`), and auto-closes 2 seconds after completion (pausing on hover).
* **Spotlight Composer & Steering Chips:** Guide Turn 2 without retyping instructions using quick modifier chips (*`+ Fakten korrigieren`*, *`+ Tiefer recherchieren`*, *`+ Haltung vorgeben`*, *`+ Ohne Rückfrage lösen`*) or custom steering notes, then advance via `Enter` or `Alt+Shift+→`.
* **Streaming Capsule & Stop Interception:** Auto-minimizes into a 36px Dynamic Island pill while the model generates, filters transient host status text, and intercepts native *"Stop generating"* / *"Stop response"* clicks so workflows advance cleanly.
* **Three Execution Modes:** Configure runtime variables (`SUCHBEGRIFF`, `THEMA`, `ZEITRAUM`, `PERSON`, `KANAL_PERSON` with automatic context fallbacks) and run workflows in **Guided** (checkpoint pause), **Autopilot** (hands-free turn advance), or **Express One-Shot** (unified single-message execution).

### 💬 Contextual Inline Commenting & Word-Level Diffs
* Select any span inside a Copilot, Gemini, ChatGPT, or Claude response to attach floating review notes backed by W3C text-offset anchoring and the CSS Custom Highlight API.
* Apply one-click Swiss comms quick actions (*"Laien-Test (kein Amtsdeutsch)"*, *"einkürzen"*, *"sachlicher"*, *"Sandwich-Prinzip"*, *"positiver rahmen"*, *"de-CH (ss)"*) or custom instructions, manage notes via the bottom-right floating comment counter pill bar (with clear-all `×` and in-place comment editing), and review the AI's edits in a dimmed **Myers word-level diff** modal with `+N / −M Wörter` stats badge, `Änderungen` / `Reintext` toggle, and 1-click `Kopieren` button.

### 🧩 Custom Workflow Composer & Dual-Tier Storage
* Create custom **Single-Shot** prompts or **Multi-Turn Workflows** in the popup's segmented Turn Builder editor, with full JSON backup export and import.
* **Dual-Tier Architecture:** Standard prompts (`p_*`) and list ordering (`prompt_order`) sync across browser profiles via `chrome.storage.sync` (with automatic local fallback), while longer custom multi-turn workflows (`r_*`) are stored in `chrome.storage.local` to bypass per-item sync limits.

### 📱 Mobile Sync (iOS Shortcuts) & Offline QR Onboarding
* Optional direct browser-to-GitHub sync (`https://api.github.com/gists`) authenticated with your personal access token and throttled by a 1500ms debounce timer.
* Generates a scannable onboarding QR code **locally as an offline SVG** (`shared/qr-generator.js` — no external QR image server) and publishes both a structured multi-turn `prompts` JSON envelope and a clean-key `quick` dictionary for 1-tap iOS Shortcuts Express runs.

---

## Built-In Strategic Communications Suite (`de-CH`, 11 Recipes)

PromptDock works with custom prompts in any language or domain. Out of the box, it ships with a streamlined, Swiss Standard German (`de-CH`) **11-recipe suite for Corporate Communications, Public Affairs, and Executive Intelligence** (max 2 turns per workflow).

### Suite Guardrails & Design Principles
* **Deep M365 Grounding + External Media Radar:** Turn 1 pairs internal **Microsoft 365 Graph** retrieval (emails, attachments, SharePoint documents, and Teams chats including `#KOM-ANKER` bookmarks) with external **Web Search** across 10 of the 11 recipes to verify facts, surface prior approved wording, and check active media framing. Outside M365 (Gemini, ChatGPT, Claude), prompts fall back cleanly to chat context, uploads, and web search.
* **Compact Turn-1 Output Budget:** Non-final turns enforce deep research alongside a strict **350–450 word, 4-block synthesis cap** (450–550 words for article outlines) so you can scan findings, risks, and contacts in under a minute before drafting.
* **Three Calibrated `de-CH` Registers & Anonymized Style Anchors:** Every workflow uses strict Swiss German orthography (`ss` instead of `ß`, guillemets `«»`) tuned to one of three registers—**Media** (Swiss understatement, Sandwich Principle for refusals/open decisions, and 3-perspective stress-testing), **Dialog** (concise advisory emails, magazine features, and first-person social storytelling), or **Analytical** (crisp, factual briefings)—backed by compact, anonymized per-genre tone exemplars.
* **Editable Style Anchors ("✦ Mein Stil"):** Customize or reset all four genre style anchors (`Medien & Wording`, `E-Mail & Beratung`, `Artikel & Magazin`, `Social Media Post`, up to 1,200 chars each) directly from the popup header. Overrides are stored locally in `chrome.storage.local` (`style_anchors`), included in JSON backups, and synced into Mobile Shortcuts Express prompts. `popup.js` uses a single `catalog_schema_version` integer for clean automatic catalog upgrades.
* **Publikations-Filter & Sync Quota Headroom:** Separates publicly quotable facts from internal notes, names, and unapproved figures (keeping source citations out of ready-to-send text). All 11 compiled Express recipes fit comfortably within Chrome's `chrome.storage.sync` limits (largest item **6,131 B** / `8,192 B`; total **53.3 KB** / `100 KB`, ~47% headroom).

### Recipe Reference

| # | Recipe (`id`) | Category | Tone Register | Workflow Cadence (EN Summary) | Runtime Variables |
| :- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Medienanfrage** (`recipe-medienanfrage`) | PR & Medien | Media | **2T:** *Diagnose, Research & Strategy (incl. draft pre-flight audit)* ➔ *Ready-to-Send Press Reply (1–2 variants)* | — |
| 2 | **Wording erstellen** (`recipe-wording`) | PR & Medien | Media | **2T:** *Situation & Tactical Check* ➔ *Core Wording, Key Messages & Q&A* | — |
| 3 | **Email & Beratung** (`recipe-email`) | PR & Medien | Dialog | **2T:** *Thread Context, Subtext & Tactics* ➔ *Internal Recommendation & Reply Draft* | — |
| 4 | **Recherche** (`recipe-recherche`) | PR & Medien | Analytical | **1T:** *Structured Multi-Source Situation Brief* | `SUCHBEGRIFF`* |
| 5 | **Textprüfung & Freigabe** (`recipe-freigabe`) | Review & Audit | Media | **2T:** *Mandate & Document Context* ➔ *3-Dimension Audit, Reply & Feedback Table* | — |
| 6 | **Präsentation & Storyboard** (`recipe-praesentation`) | Review & Audit | Media | **2T:** *Mode A/B Deck Diagnosis & Storyline* ➔ *Slide-by-Slide Storyboard & Hardest Qs* | — |
| 7 | **Meeting analysieren** (`recipe-meeting`) | Planung | Analytical | **2T:** *Meeting Context & Mandate Scan* ➔ *1-Page Executive Briefing* | — |
| 8 | **Themenanalyse & Planung** (`recipe-themenplanung`) | Planung | Media | **2T:** *Situation & 360° Stakeholder Check* ➔ *Go/No-Go Decision, Topic Board Entry & Actions* | — |
| 9 | **Artikel schreiben** (`recipe-artikel`) | Planung | Dialog | **2T:** *Research, Thesis Check & Article Outline* ➔ *Full Magazine-Style Draft* | — |
| 10 | **Update & Wochen-Briefing** (`recipe-update`) | Planung | Analytical | **2T:** *M365 Graph Activity Scan (Topic or Weekly Catch-Up)* ➔ *Delta Briefing & Inbox Triage* | `THEMA`, `ZEITRAUM`, `PERSON` |
| 11 | **Social Media Post** (`recipe-social-post`) | Planung | Dialog | **2T:** *Context & Draft Challenge* ➔ *Storytelling Post, Short Variant & Visual Briefing* | `KANAL_PERSON` |

*\* Required variable.*

---

## Supported AI Platforms

| Platform | Supported Environments (`manifest.json` & `content.js`) | Prompt Injection & Inline Diffs | In-Chat Workflow HUD |
| :--- | :--- | :---: | :---: |
| **Microsoft Copilot** | `copilot.microsoft.com`, `copilot.cloud.microsoft`, `m365.cloud.microsoft`, `teams.microsoft.com`, Outlook Web (`outlook.cloud.microsoft`, `outlook.office.com`, `outlook.office365.com`, `outlook.live.com`, `outlook.com`) | ✅ | ✅ |
| **Google Gemini** | `gemini.google.com` | ✅ | ✅ |
| **ChatGPT** | `chatgpt.com`, `chat.openai.com` | ✅ | ✅ |
| **Claude** | `claude.ai` | ✅ | ✅ |

---

## Installation & Build

### Load Unpacked (Chrome / Edge / Brave)
1. Clone this repository:
   ```bash
   git clone [https://github.com/Flx-xlF/PromptDock.git](https://github.com/Flx-xlF/PromptDock.git)
   ```

### Validate & Package Release ZIP
```bash
npm test          # Zero-dependency node:test suite (executed automatically by build_release.py)
npm run validate  # Runs npm test and builds release/promptdock-v2.2.0.zip
```

### Project Structure

| Path | Purpose |
| :--- | :--- |
| `manifest.json` | Manifest V3 extension configuration |
| `popup.html`, `popup.js`, `popup.css` | Command Palette, Turn Builder, `✦ Mein Stil`, and Mobile Sync UI |
| `content.js`, `background.js` | 3-tier prompt injection, In-Chat Cockpit HUD, Inline Diff 2.0, and global shortcuts |
| `storage.js` | Dual-tier `chrome.storage.sync` / `local` persistence, JSON backups, and GitHub Gist sync |
| `shared/recipe-catalog.js`, `shared/qr-generator.js` | Built-in 11-recipe `de-CH` suite and offline local SVG QR generator |
| `tests/*.test.mjs` | Zero-dependency `node:test` suite |
| `CHANGELOG.md` | Release history |
