# CapyFlow

**Tagline:** Create Once. Apply Everywhere.

## 1. Project Overview

CapyFlow is a browser-based bulk image processing platform that allows users to personalize, edit, and process multiple images efficiently.

The platform focuses on simplicity, speed, and privacy. All image processing happens directly in the user's browser.

### Core Principles

- No backend API.
- No database.
- No S3 or cloud storage.
- No mandatory user registration or login.
- All uploaded files remain in the browser.
- Users can export processed images directly to their devices.
- Modular architecture to support future image-processing features.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | UI components |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | UI components |
| HTML Canvas API | Image processing |
| ExcelJS | Excel file parsing |
| JSZip | ZIP file generation |
| jsPDF | PDF generation |
| Lucide React | Icons |

Use client-side components for all file-processing operations.

## 3. Main Features

### 3.1 Personalized Invitation Generator

Allow users to generate personalized invitations using an image template and Excel data.

**Workflow:**

1. Upload an invitation template (JPG or PNG).
2. Upload an Excel file (.xlsx) or CSV file.
3. Read names from the spreadsheet.
4. Select the column containing guest names.
5. Configure text position on the invitation.
6. Customize font, size, color, alignment, and other text properties.
7. Preview the personalized invitation.
8. Generate invitations for all spreadsheet rows.
9. Download individual invitations or all files as a ZIP archive.

**Text customization:**
- Font family
- Font size
- Font color
- Bold and italic
- Text alignment
- Text position
- Text rotation
- Optional text shadow

**Export formats:**
- JPG
- PNG
- PDF

### 3.2 Bulk Logo Overlay

Allow users to apply one logo to multiple images.

**Workflow:**

1. Upload multiple images.
2. Upload one logo image (PNG with transparency recommended).
3. Configure logo position.
4. Configure logo width and height.
5. Configure opacity.
6. Preview the result.
7. Apply the logo to all uploaded images.
8. Download individual images or a ZIP archive.

**Customization:**
- Logo position
- Logo size
- Opacity
- Margins
- Rotation

### 3.3 Bulk Watermark

Allow users to apply watermarks to multiple images.

Features:
- Text watermark
- Image watermark
- Custom position
- Font and color settings
- Opacity
- Rotation
- Preview before processing

### 3.4 Bulk Text Overlay

Allow users to add text to multiple images.

Features:
- Custom text
- Custom font
- Font size and color
- Text position
- Text alignment
- Text background
- Text rotation

## 4. User Interface Structure

### Main Dashboard

Display available image-processing tools.

Suggested modules:

- Personalized Invitations
- Bulk Logo Overlay
- Bulk Watermark
- Bulk Text Overlay

### Processing Workspace

Each module should have a consistent workflow:

1. Upload
2. Configure
3. Preview
4. Process
5. Download

### Design Requirements

- Modern and professional SaaS interface.
- Clean and minimal layout.
- Responsive design.
- Drag-and-drop file upload.
- Clear processing progress.
- Preview images before exporting.
- Consistent UI across all modules.
- Light and dark mode support.

## 5. Technical Architecture

All processing must happen locally in the browser.

```text
                 CapyFlow
                    |
              Next.js App
                    |
          React Processing Workspace
                    |
          Client-side Processing
                    |
       +------------+-------------+
       |            |             |
   ExcelJS      Canvas API      JSZip
       |            |             |
   Excel Data   Image Editing   ZIP Files
       |            |
       +------------+
                    |
              jsPDF Export
                    |
              User Downloads
```

### Important Architecture Rules

- Do not create API routes for image processing.
- Do not upload user images to a server.
- Do not introduce a database.
- Do not introduce S3 or cloud storage.
- Keep processing logic separate from UI components.
- Use reusable image-processing utilities.
- Use Web Workers for heavy processing when needed.
- Process large batches in chunks to reduce browser memory usage.

## 6. Suggested Project Structure

```text
capyflow/
├── public/
│   ├── logo/
│   └── icons/
│
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── invitations/
│   │   │   └── page.tsx
│   │   ├── logo-overlay/
│   │   │   └── page.tsx
│   │   ├── watermark/
│   │   │   └── page.tsx
│   │   └── text-overlay/
│   │       └── page.tsx
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── uploader/
│   │   ├── editor/
│   │   ├── preview/
│   │   └── export/
│   │
│   ├── features/
│   │   ├── invitations/
│   │   ├── logo-overlay/
│   │   ├── watermark/
│   │   └── text-overlay/
│   │
│   ├── lib/
│   │   ├── excel/
│   │   ├── image/
│   │   ├── canvas/
│   │   ├── pdf/
│   │   └── zip/
│   │
│   ├── hooks/
│   ├── types/
│   └── utils/
│
└── package.json
```

## 7. Image Processing Requirements

Use the HTML Canvas API as the primary image-processing engine.

The processing engine should support:

- Loading local images.
- Drawing images onto canvas.
- Drawing text.
- Drawing logos.
- Positioning and scaling elements.
- Controlling opacity.
- Exporting images as Blob objects.
- Supporting JPG and PNG output.

Avoid unnecessary image conversions to reduce memory consumption.

## 8. File Management

All files should be handled locally.

Supported input:
- JPG
- JPEG
- PNG
- XLSX
- CSV

Supported output:
- JPG
- PNG
- PDF
- ZIP

PDF input can be considered for a future release.

Users should be able to:
- Remove uploaded files.
- Replace uploaded files.
- Preview files.
- Download individual results.
- Download all results in ZIP format.
- Clear the workspace.

## 9. Performance and Privacy

### Performance
- Show processing progress.
- Support batch processing.
- Process images in manageable chunks.
- Avoid keeping unnecessary image copies in memory.
- Allow users to cancel processing.
- Handle errors without crashing the workspace.

### Privacy
- Process files locally.
- Do not send uploaded images to external servers.
- Do not persist user files by default.
- Clear temporary resources when the workspace is cleared.

## 10. Development Roadmap

### Phase 1 — Foundation
- Initialize Next.js.
- Configure TypeScript and Tailwind CSS.
- Install shadcn/ui.
- Build the CapyFlow dashboard.
- Create reusable upload and preview components.

### Phase 2 — Invitation Generator
- Implement Excel and CSV parsing.
- Implement template upload.
- Implement text positioning.
- Implement live preview.
- Implement batch generation.
- Implement JPG, PNG, and PDF exports.

### Phase 3 — Bulk Logo Overlay
- Implement multiple image uploads.
- Implement logo upload.
- Implement logo positioning and scaling.
- Implement batch processing.
- Implement ZIP downloads.

### Phase 4 — Additional Tools
- Bulk Watermark.
- Bulk Text Overlay.
- Additional reusable image effects.

### Phase 5 — Optimization
- Web Workers.
- Memory optimization.
- Better error handling.
- Large batch processing improvements.
- Responsive UI improvements.

## 11. MVP Acceptance Criteria

The first release is complete when:

- Users can open CapyFlow without registration.
- Users can upload an invitation template.
- Users can upload an Excel file.
- Users can select a guest-name column.
- Users can position and customize the guest name.
- Users can preview the personalized invitation.
- Users can generate invitations for all valid rows.
- Users can download JPG, PNG, and PDF outputs.
- Users can download all invitations as a ZIP file.
- No backend API, database, or S3 is required.

## 12. Instructions for AI Developers

Build CapyFlow as a modular, client-side image-processing application using Next.js, React, and TypeScript.

Prioritize the Personalized Invitation Generator as the first working feature.

Do not implement all modules at once. First establish the application architecture, dashboard, reusable components, and complete invitation-generation workflow.

Keep the processing engine independent from the UI so that future modules such as Bulk Logo Overlay, Watermark, and Text Overlay can reuse the same image-processing utilities.

The final result should be clean, maintainable, scalable, responsive, and easy to extend.

**Product identity: CapyFlow — Create Once. Apply Everywhere.**

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
