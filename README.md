# JOAN — showcase

A fully interactive, front-end-only recreation of the **JOAN** product design: a calm month-end workspace for receipts, bank matching, mileage, claims, and reports.

Built from the FigCraft design `JOAN-Redesign-Orange.figcraft` with React, Vite, and a custom warm-orange design system. No backend: every screen runs on a shared sample dataset with real client-side interactions, persisted in `localStorage`.

## Live demo

**https://omjbhaleraowork.github.io/joan-showcase/**

## What is included

- **Overview** — month close story, signature close bar, attention cards, recent activity, spend breakdown.
- **Documents** — searchable/filterable document library, bulk actions, detail drawer, add-document flow, receipt thumbnails.
- **Transactions** — ledger view, unmatched queue, match confirmation, suggested receipt matching, “no receipt” handling.
- **Review** — one-receipt-at-a-time review queue with editable extracted fields, confidence cues, save-and-next, skip, and delete.
- **Mileage** — trip log, business/personal split, live deduction calculation, route map card, log-trip dialog.
- **Reports** — month-end readiness, category spend, print summary, CSV ledger export, accountant ZIP package.
- **Claims** — team claim approvals, approve-all, payout run, new-claim dialog.
- **Settings** — business details, automations/rules, integrations, team and accountant access.
- **Shell** — responsive desktop/mobile navigation, command palette (`⌘K` / `Ctrl+K`), Ask JOAN panel, toasts.

All eight desktop screens, five mobile layouts, and six dialogs from the source design are represented, with working interactions in place of static mockups.

## Stack

- React 19 + Vite
- `react-router-dom` with `HashRouter` (safe for GitHub Pages)
- `lucide-react` icons
- `jszip` for the accountant package
- Handwritten CSS design system in `src/styles.css` (no UI framework)

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (by default `http://localhost:5173/joan-showcase/`).

## Build

```bash
npm run build
npm run preview
```

The production build is written to `dist/`. Vite `base` is set to `/joan-showcase/` for GitHub Pages.

## Sample data

The demo starts from a deterministic dataset in `src/seed.js`:

- 63 documents (7 waiting review, 54 ready)
- 84 bank transactions, 83 matched
- 9 trips · 412 km · $215.07 mileage deduction
- 3 claims awaiting approval · $1,284.60
- March 2026 spend · $4,280.40
- Initial close readiness · 83% (`83 of 84 matched`)

Changes are saved under the `joan-showcase-state-v1` key so refreshes keep your place. Use **Settings → Reset demo data** to return to the starting state.

## Notes

- Every number and document is fictional sample data.
- The app is a design showcase, not tax or accounting advice.
- Backend, authentication, bank sync, and real payouts are intentionally simulated.
