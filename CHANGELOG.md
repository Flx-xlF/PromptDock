# Changelog

All notable changes to **PromptDock** are documented in this file.

## [2.2.0] - 2026-12-15

### Added
- **Editable Style Anchors («✦ Mein Stil»):** Customize or reset all four `de-CH` genre style anchors (*Medien*, *E-Mail*, *Artikel*, *Social*) directly from the popup, stored in `chrome.storage.local` and applied across Guided Turn 2, global shortcuts, JSON backups, and Mobile Gist Express sync.
- **Per-Genre Anonymized `de-CH` Style Anchors:** Distilled, anonymized tone exemplars plus Sandwich Principle and structural archetypes for *Media*, *E-Mail*, *Article*, and *Social Post* workflows.
- **Inline Commenting & Word Diff 2.0:** Unified `de-CH` UI, Swiss communications quick-action pills, bottom-right rewrite bar with live comment counter and clear-all control, in-place comment editing, word-change stats (`+N / −M Wörter`), `Änderungen` / `Reintext` toggle, and 1-click `Kopieren` button.
- **Zero-Dependency Automated Test Suite (`tests/`):** Node built-in `node:test` suite covering recipe compilation, `de-CH` orthography, Chrome sync quotas, offline QR generation, Myers word diff, platform matching, dual-tier storage, and release version parity—integrated directly into `npm test` and `build_release.py`.
- **Offline Local SVG QR Generator (`shared/qr-generator.js`):** Zero external network calls for Mobile Sync onboarding.

### Changed
- **Lean 11-Recipe Linear Cockpit:** Consolidated built-in workflows to 11 focused `de-CH` recipes, removed the Fork subsystem for cleaner 2-line popup cards, uncluttered Outlook sidebars, and 2-second auto-closing HUD completion.
- **Turn-1 Output Compaction:** Preserved full Microsoft Graph / SharePoint / `#KOM-ANKER` / Web retrieval depth while capping Turn-1 output to 350–450 words across 4 scannable blocks.
- **Clean Mobile Shortcut Keys:** Removed desktop-only suffixes from GitHub Gist `quick` dictionary keys for crisp iOS Shortcuts menus.
- **Single-Integer Schema Migration:** Replaced 35 legacy boolean migration flags in `popup.js` with `catalog_schema_version` and automatic cleanup of old local keys.

### Fixed
- **Outlook Copilot Sidebar Stability:** Hardened pointer-capture HUD dragging inside narrow iframes, bounded composer anchoring (`10px` above bottom input), transient thinking-text filtering (*"In Ordnung bringen..."*), and German/Fluent stop-button detection.
- **Inline Commenting Guards:** Prevented duplicate ShadowRoot initialization, fixed editing comments creating duplicates, blocked FAB triggers inside editable inputs, and relocated the rewrite bar away from Outlook's top-right toolbar.

## [2.1.0] - 2026-10-20

### Added
- Dual-tier `chrome.storage.sync` (`p_*`) / `chrome.storage.local` (`r_*`) architecture with custom multi-turn Turn Builder.
- In-Chat Multi-Turn Workflow HUD ("Rail & Checkpoint"), Dynamic Island streaming capsule, variable modal, and three execution modes (*Guided*, *Autopilot*, *Express*).
- Direct GitHub Gist Mobile Sync for iOS Shortcuts and Manifest V3 Firefox 115+ metadata.

## [1.0.0] - 2026-09-24

### Added
- Initial Classic Edition single-paste prompt manager, 3-tier rich-text injection, global shortcuts, and inline commenting with Myers word-level diff.
