# Copilot instructions

WordSprint is a daily writing word-count tracker built with Astro 6, with React 19 islands and strict TypeScript. Node >= 22.12 is required.

## Commands

| Task | Command |
| --- | --- |
| Install | `npm install` |
| Dev server (http://localhost:4321) | `npm run dev` |
| Production build | `npm run build` |
| Preview build | `npm run preview` |

There is no test runner, linter, or `astro check` configured. `npm run build` is the only automated check, and it does not exercise runtime behavior, so verify UI changes in the running dev server.

On Windows PowerShell, `npm` can be blocked by the execution policy (`npm.ps1 cannot be loaded`). Use `npm.cmd` instead.

## Architecture

- `src/pages/index.astro` is the only page. It wraps content in `BaseLayout` and mounts the React island `WordCountInput` with `client:visible`.
- `src/layouts/BaseLayout.astro` renders `<Header />` and a `<main>` slot, and holds the global styles (reset, body background, `main` width).
- `src/components/*.astro` are static, server-rendered components (`Header`, `PenNib`). `src/components/*.tsx` are interactive React islands (`WordCountInput`).
- `WordCountInput` saves each submitted count to localStorage; `WeeklyStats` renders the last 7 days as a bar chart. Both are separate islands, so they cannot share React state. All storage logic lives in `src/lib/wordCounts.ts`, and saving dispatches the `wordcounts:updated` window event that `WeeklyStats` listens for.
- `DailyStreak` sits above `WeeklyStats` and uses the same storage/event helpers. It counts consecutive positive-count local-calendar days, starting today or yesterday if today has no positive count. It also refreshes on cross-tab storage changes, window focus, and local midnight.

## Conventions

- **Styling is split by component type.** Astro components use scoped `<style>` blocks. React islands use a sibling CSS module (`Foo.tsx` with `Foo.module.css`) imported as `styles`.
- **Design tokens are hard-coded hex values, not CSS variables.** Reuse them to stay consistent:
  - Navy backgrounds: `#0d1b2a` (page), `#1a2640` (surfaces and inputs).
  - Gold accents: `#c9a35a` (borders), `#e8c87a` (focus ring), `#d4aa65` (gradient).
  - Text: `#e2e8f0` (body), `#c8cfe0` (muted).
- **Fonts.** Headings and labels use `'Playfair Display', Georgia, serif`. Body text uses `'Inter', system-ui, sans-serif`. Playfair Display is loaded only by the `@import` inside `Header.astro`, so CSS modules can rely on it but do not load it themselves.
- **React islands** use function components and hooks, and are typed with strict TypeScript.

## Gotchas

- After creating a new file that an existing file imports (for example a new `.module.css`), restart the dev server if you see `Failed to load url ... Does the file exist?`. Vite can cache the failed resolve when the import is saved before the file exists. Create the imported file first, then the importer.
