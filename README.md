**Data Cleaning Studio**

A focused Next.js app for transforming messy document data into validated records. The app provides a Raw Data view for ingesting/cleaning documents and a Clean & Edit view for manual corrections plus a submission workflow.

**Quick Start**
- **Install:** `npm install`
- **Run (dev):** `npm run dev` — opens at http://localhost:3000
- **Build:** `npm run build`
- **Start (prod):** `npm start`
- **Lint:** `npm run lint`

**Tech Stack**
- **Framework:** Next.js 16 + React 18
- **Styling:** Tailwind CSS
- **Data / State:** `@tanstack/react-query`, `react-hook-form`, `zod`
- **UI primitives:** Radix + custom components

**Highlights / Features**
- **Raw Data View:** ingest and preview raw document rows before cleaning.
- **Clean & Edit View:** inline editing for text, numbers, dates and status tracking.
- **Batch submit:** collect cleaned records and submit to your API.
- **Search, sort, filter, and stats:** lightweight data tooling for QA.

**Important Files**
- **Application entry:** [src/app/page.tsx](src/app/page.tsx)
- **Main app component:** [src/components/data-cleaning/DataCleaningApp.tsx](src/components/data-cleaning/DataCleaningApp.tsx)
- **Raw / Cleaned views:** [src/components/data-cleaning/RawDataView.tsx](src/components/data-cleaning/RawDataView.tsx), [src/components/data-cleaning/CleanedDataView.tsx](src/components/data-cleaning/CleanedDataView.tsx)
- **Data hooks & API:** [src/hooks/useDataCleaning.ts](src/hooks/useDataCleaning.ts), [src/lib/api.ts](src/lib/api.ts)

**Project Structure (short)**
- `src/app` — Next.js app routes and global providers
- `src/components` — UI building blocks and data-cleaning views
- `src/hooks` — custom hooks (data fetching, UI state)
- `src/lib` — utilities and API helpers

**Notes & Next Steps**
- The app expects a backend API; update `src/lib/api.ts` to point at your endpoints.
- Add a repository `LICENSE` if you plan to publish.
- Consider adding unit / integration tests for `useDataCleaning` logic and critical components.
- run the app locally and open the browser

**Deployment**
- Vercel config for deployment

---
No license specified in this repo.
