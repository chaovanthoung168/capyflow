<p align="center">
  <img src="public/logo/CopyFlow_logo.png" alt="CapyFlow logo — a capybara arranging photo cards and invitations" width="230" />
</p>

<h1 align="center">CapyFlow</h1>

<p align="center">
  <strong>Create once. Apply everywhere.</strong><br />
  A private, local-first bulk image studio that runs entirely in your browser.<br />
  No uploads. No accounts. No server.
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-0A1420?style=flat-square&logo=nextdotjs&logoColor=FCEED7" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-0A1420?style=flat-square&logo=react&logoColor=52A6F1" />
  <img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-52A6F1?style=flat-square&logo=tailwindcss&logoColor=0A1420" />
  <img alt="Local-first, no uploads" src="https://img.shields.io/badge/100%25_local-no_uploads-44291C?style=flat-square" />
</p>

<p align="center">
  <a href="#about-capyflow">About</a> &nbsp;·&nbsp;
  <a href="#features">Features</a> &nbsp;·&nbsp;
  <a href="#tech-stack">Tech stack</a> &nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a> &nbsp;·&nbsp;
  <a href="#getting-started">Getting started</a>
</p>

---

## About CapyFlow

**CapyFlow** is a browser-based bulk image studio for work that repeats: personalizing an invitation for every guest on a list, or stamping one logo onto a whole folder of photos.

Upload a design and a spreadsheet, or a batch of photos and a logo. CapyFlow handles the repetitive part — matching names, placing elements consistently, rendering every file, and packaging the downloads — while every byte stays on your device.

The name comes from the capybara: calm, unhurried, and at home in the flow. The product follows the same idea — big batches without the busywork, and without sending your files anywhere.

### Why CapyFlow?

- **Private by default** — files are read, rendered, and exported locally with the browser's Canvas API. There is no backend, no database, and no cloud storage.
- **No sign-up, no setup** — open a studio, drop files in, and start working.
- **Built for batches** — progress, cancellation, per-file error handling, and one-click ZIP downloads for large sets.
- **One engine, more tools** — invitations and logo overlays share the same canvas utilities, workspace patterns, and local-first architecture, so new tools can reuse them.

---

## Features

### Personalized Invitations — `/invitations`

Turn one invitation design into a personalized file for every guest.

- Upload a JPG or PNG template by drag-and-drop or file browser; replace or remove it at any time.
- Upload an **XLSX** or **CSV** guest list (comma, semicolon, or tab separated, including quoted fields and headerless lists).
- Automatic name-column detection, manual column switching, and a "first row contains column names" toggle.
- Visual thumbnail gallery of every guest's invitation. Click a thumbnail to inspect and edit that specific image.
- Style controls: five built-in typefaces, **upload your own fonts** (TTF, OTF, WOFF, WOFF2), size, custom color and presets, bold, italic, alignment, rotation, drag-to-place directly on the preview, arrow-key nudging, and optional text shadow.
- Edit **all guests** together or switch to **This guest only** to give one invitation its own font, color, placement, and shadow. Custom images are marked in the gallery and can be reset to the shared style with one click.
- Export **JPG, PNG, and PDF** — individually, or all files in one ZIP.
- Live progress with cancel support; result previews; clear results or clear the whole workspace.

### Bulk Logo Overlay — `/logo-overlay`

Stamp one logo onto a whole folder of photos with consistent placement.

- Add up to **500 photos** at once (JPG or PNG, up to 25 MB each) with multi-file drag-and-drop, a removable thumbnail tray, and a visual photo list in the preview.
- Upload one logo (PNG with transparency recommended; JPG also works, up to 10 MB) and replace or remove it anytime.
- Position presets in a 3 × 3 anchor grid (top/middle/bottom × left/center/right), with horizontal and vertical margins.
- Control width, keep logo proportions or set height independently, adjust opacity, and rotate around the center.
- **Drag the logo with the mouse** directly on the photo, or nudge it with arrow keys. Dragged logos get a **Custom position** that stays inside the photo and can snap back to any preset or saved margin in one click.
- Live preview shows the selected photo with the exact export composition; the preview stays pinned while scrolling on desktop.
- Export the batch as **JPG or PNG**, with progress, cancel support, per-photo error handling, individual downloads, result previews, and a single ZIP archive.

### Planned tools

The dashboard also lists the next tools on the same local-first engine:

- **Bulk Watermark** — text or image watermarks placed consistently across many files.
- **Bulk Text Overlay** — captions, labels, or price tags across an image set.

### Local-first by design

- Uploaded files stay in the browser; nothing is sent to a server.
- Clear the workspace to revoke uploaded object URLs and release generated results.
- Custom fonts are decoded in the tab with the `FontFace` API and released when the workspace is cleared.
- The interface supports light and dark mode, responsive layouts, reduced motion, and keyboard focus throughout.

---

## Tech stack

Everything CapyFlow needs runs in the browser; the only server-side piece is Next.js serving the pre-rendered app shell.

| Layer | Technology | What it does in CapyFlow |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router, Turbopack) | Pre-rendered pages, routing, bundling, `next/font` self-hosted typefaces, optimized images |
| UI runtime | **React 19** | Client workspaces, hooks-driven state, previews, dialogs |
| Language | **TypeScript 5** | Strict typing across rendering, parsing, and export pipelines |
| Styling | **Tailwind CSS 4** via `@tailwindcss/turbopack` | Utility styling, responsive layout, design tokens |
| Components | **shadcn/ui-style layer on Radix UI** | Accessible Dialog, Select, Slider, Switch, Label, and Slot primitives; `class-variance-authority`, `clsx`, `tailwind-merge` |
| Theming | **next-themes** + CSS variables | System / light / dark mode with the custom palette |
| Spreadsheets | **ExcelJS 4** + custom CSV parser | Parsing `.xlsx` workbooks and `.csv` files locally; column detection |
| Image processing | **HTML Canvas API** | Shared renderers for invitation text and logo overlays; fits, rotation, opacity, shadows |
| PDF export | **jsPDF 4** (lazy-loaded) | Single-page, print-sized PDFs for invitations |
| ZIP export | **JSZip 3** (lazy-loaded) | Packaging generated files into one download |
| Custom fonts | **Browser FontFace API** + `next/font` | Five built-in invitation typefaces plus user-uploaded TTF/OTF/WOFF/WOFF2 files |
| Icons | **Lucide React** | Interface iconography |
| Tooling | **ESLint 10**, TypeScript, npm | Linting, type-checking, and builds |

Heavy libraries (**ExcelJS**, **jsPDF**, **JSZip**) are loaded with dynamic `import()` only when a workflow needs them, keeping the initial page light.

---

## How it works

```text
                       Browser tab (everything runs locally)
                       ─────────────────────────────────────
  Files (JPG / PNG / XLSX / CSV / fonts / logo)
        │
        ├─► Spreadsheet parser ──► guest rows + columns
        ├─► FontFace API ────────► built-in + custom typefaces
        │
        ▼
  Rendering engine (Canvas 2D, one reused canvas per batch)
        ├─ Invitation renderer: template + styled guest name
        └─ Logo overlay renderer: photo + positioned logo
        │
        ▼
  Export encoders
        ├─ PNG / JPG via canvas.toBlob()
        ├─ PDF via jsPDF (invitations)
        └─ ZIP via JSZip
        │
        ▼
  Browser downloads — files never leave the device
```

### Performance choices

- **Chunked, yielding loops** keep progress indicators and Cancel responsive during long batches.
- **One reused canvas** and sequential photo decoding avoid holding every decoded image in memory at once.
- **Lazy-loaded encoders** keep ExcelJS, jsPDF, and JSZip out of the initial bundle until needed.
- **Event-driven result invalidation** clears stale downloads as soon as a template, guest list, style, or logo setting changes.
- **Lazy thumbnails / on-demand lists** reveal more items as you scroll or click "Show more" on large sets.

---

## Project structure

```text
public/
├── logo/
│   ├── CopyFlow_logo.png          # full-resolution brand illustration
│   └── CopyFlow_logo_small.png    # web-sized transparent copy
└── ...

src/
├── app/
│   ├── layout.tsx                 # fonts, theme provider, header/footer
│   ├── page.tsx                   # dashboard
│   ├── globals.css                # design tokens, utilities, motion
│   ├── icon.png                   # favicon
│   ├── apple-icon.png             # app icon
│   ├── invitations/page.tsx       # invitation studio route
│   └── logo-overlay/page.tsx      # bulk logo studio route
├── components/
│   ├── dashboard/                 # hero, invitation fan, workflow, tools, privacy band
│   ├── layout/                    # logo, header, footer, theme controls
│   ├── ui/                        # shadcn-style primitives
│   └── uploader/                  # reusable dropzone and uploaded-file card
├── features/
│   ├── invitations/               # studio workbench, preview, generate, results, hooks
│   └── logo-overlay/              # photo tray, gallery, placement, preview, results, hooks
├── lib/
│   ├── canvas/                    # invitation + logo drawing and text measuring
│   ├── excel/                     # XLSX/CSV parsing, sheet derivation, column detection
│   ├── image/                     # template/logo loaders, batch generators, photo validation
│   ├── invitation/                # font config, style defaults, presets
│   ├── logo-overlay/              # anchors, settings limits, format options
│   ├── pdf/                       # jsPDF helper
│   ├── zip/                       # JSZip helpers
│   ├── download.ts                # local Blob downloads
│   └── utils.ts                   # formatting and class helpers
└── types/                         # shared TypeScript contracts
```

---

## Design and brand

- **Logo:** `public/logo/CopyFlow_logo.png` — preserved as supplied; a smaller transparent copy lives beside it for the header and footer, and the favicon/app icons are generated from the same artwork.
- **Palette:** sampled from the logo — cream `#FCEED7`, paper `#FFFAEE`, cocoa `#44291C`, espresso `#2B1810`, and sky blue `#52A6F1`.
- **Light mode:** warm cream surfaces with cocoa ink.
- **Dark mode ("Ink & Honey"):** roasted-charcoal surfaces (`#12100D` background, `#1D1914` cards, `#2B251E` controls) with honey-gold actions (`#F2BE74` with coffee text), sky-blue highlights, logo-cream text (`#F8EFDF`), soft honey and sky ambient glows, and the bright sky-blue privacy band.
- **Typography:** Bricolage Grotesque for display, Instrument Sans for body and UI, plus Playfair Display, Cormorant Garamond, and Great Vibes as invitation typefaces.

---

## Getting started

**Requirements:** Node.js 20.9 or newer and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

No environment variables, database, or external services are required.

---

## Limits and notes

- **Invitation guest lists:** up to 5,000 rows are read per file; blank cells in the selected name column are skipped automatically.
- **Photos:** up to 500 photos per logo-overlay batch, 25 MB each (JPG or PNG).
- **Logos:** PNG or JPG, up to 10 MB.
- **Templates:** JPG or PNG, up to 25 MB.
- **Custom fonts:** TTF, OTF, WOFF, or WOFF2, up to 10 MB.
- CSV files are read as UTF-8; XLSX files are parsed with ExcelJS.
- Photo and logo batches are processed sequentially so memory stays predictable and cancellation works between files.
- Changing template, data, placement, or style settings after generation clears stale results and asks you to run the batch again.

---

## Roadmap

- **Live:** dashboard, Personalized Invitations (`/invitations`), Bulk Logo Overlay (`/logo-overlay`).
- **Next:** Bulk Watermark, Bulk Text Overlay on the shared processing utilities.
- **Later:** Web Worker offloading for very large batches, reusable presets, and further local-first image tools.

---

<p align="center">
  Built with care for calm, fast, local workflows.<br />
  <strong>CapyFlow — Create once. Apply everywhere.</strong>
</p>
