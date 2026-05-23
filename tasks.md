Here is the complete, execution-ready `tasks.md` for your **Credex AI Spend Audit** platform. It maps out your 7-day development schedule into 14 distinct, hyper-focused building blocks. Every task explicitly links back to the specific **Functional Requirements** and **Correctness Properties (CP)** established in your `requirements.md` to ensure your automated and human grading rounds score perfectly.

---

# Implementation Plan: AI Spend Audit Platform

## Overview

Implement the Credex AI Spend Audit web application on top of a unified Next.js (App Router) and Supabase architecture. The construction sequence is strategically decoupled by data dependency: database schema and server routines run first, backend route processors second, interactive frontend UI views third, followed by validation testing suites and linter setups.

Each individual task is scoped to a singular focused development session. Property tests utilize `fast-check` inside the Vitest runner environment to ensure compliance with architectural invariants.

---

## Technical Task Checklist

### Wave 1: Infrastructure, Database Migrations, & Environment Layout

* [ ] **1. Environment Configuration & Workspace Bootstrap**
* [ ] 1.1 Initialize runtime dependency arrays: `npm install @google/generative-ai @supabase/supabase-js resend clsx tailwind-merge`.


* [ ] 1.2 Setup development test tools: `npm install -D vitest fast-check lucide-react`.


* [ ] 1.3 Add standard configuration path aliases (`@/*`) inside `tsconfig.json`.
* [ ] 1.4 Construct the primary `.env.example` at the repository root containing definitions for: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GEMINI_API_KEY`, and `RESEND_API_KEY` with structural setup comments.


* [ ] *Requirements Satisfied: Req 7, Req 10, Req 11*


* [ ] **2. Supabase Cloud Database Ledger Ingestion**
* [ ] 2.1 Construct a Postgres relational migration script block: `supabase/migrations/20260523000000_init_audit_schemas.sql`.
* [ ] 2.2 Declare custom enum array parameters: `CREATE TYPE audit_action_vector AS ENUM ('downgrade', 'substitute', 'arbitrage', 'maintain');`.
* [ ] 2.3 Define the layout schema for the `audits` table utilizing a generated UUIDv4 primary identity tracking parameter and a dense `jsonb` field for `tool_inputs`.
* [ ] 2.4 Define the schema layout for the relational `leads` table with foreign key hooks targeting cascading deletions: `REFERENCES public.audits(id) ON DELETE CASCADE`.
* [ ] 2.5 Inject Row-Level Security (RLS) enforcement rules restricting `SELECT` capabilities on audits strictly to direct key queries: `USING (id = id)`. Block broad table miners.
* [ ] *Requirements Satisfied: Req 5, Req 6, Req 8, CP5*



---

### Wave 2: Serverless Math Engine & Core Domain Logic

* [ ] **3. Pure Audit Engine Modeling & Technical Price Scopes**
* [ ] 3.1 Construct a static, verified pricing rule data record layout at `lib/audit/pricingRules.ts` containing the structural retail tiers specified inside `PRICING_DATA.md`.


* [ ] 3.2 Implement a pure, stateless mathematical optimization routine: `runDeterministicAuditMath(payload: AuditPayload): RecommendationBlock[]`.


* [ ] 3.3 Codify rule logic checks: downgrade team tiers if user seats equal 1; map alternative substitutions if primary use case matches API direct advantages.


* [ ] 3.4 Ensure every evaluated path maps directly to a strict, quantitative output sentence.


* [ ] *Requirements Satisfied: Req 2, CP2, CP3*


* [ ] **4. Vitest Mathematical Verification & Assertions**
* [ ] 4.1 Create the automation test script file: `tests/auditEngine.test.ts`.


* [ ] 4.2 Formulate a property-based test configuration using `fast-check` to execute 1,000 randomized variant arrays targeting the audit engine code.
* [ ] 4.3 Assert **CP2 (Audit Engine Invariant Conservation)**: confirm that baseline spending minus post-audit recommendations always matches calculated savings.
* [ ] 4.4 Assert **CP3 (Proportional Annual Savings Scaling)**: confirm that annual calculations maintain a rigid linear multiplication scale factor of exactly 12.


* [ ] 4.5 Assert zero-state handling: feeding an empty form array to the calculator must return $0 tracking values smoothly without runtime loops or division faults.
* [ ] *Requirements Satisfied: Req 2, Req 9, CP2, CP3*



---

### Wave 3: Next.js Backend Serverless API Routes

* [ ] **5. Ingestion Engine Handler: `POST /api/audit**`
* [ ] 5.1 Construct the API route file structure: `app/api/audit/route.ts`.


* [ ] 5.2 Implement validation parsers to intercept missing parameters or broken types before logic processing blocks are tripped.
* [ ] 5.3 Connect the Google AI Studio initialization wrapper using your server-side environment configurations.


* [ ] 5.4 Call `gemini-2.5-flash` passing the computed metrics arrays to synthesize an executive summary descriptive paragraph (~100 words).


* [ ] 5.5 Enclose the SDK function call within a clear `try/catch` framework. On API rate limitations (429) or network drops, fall back gracefully to a polished static template string.


* [ ] 5.6 Trigger an asynchronous database insert to commit the raw metrics data directly to Supabase.
* [ ] *Requirements Satisfied: Req 2, Req 4, Req 8, CP4*


* [ ] **6. Lead Conversion Funnel Tracker: `POST /api/lead**`
* [ ] 6.1 Construct the secure lead recording target path: `app/api/lead/route.ts`.


* [ ] 6.2 Write an anti-abuse token verification step: evaluate if an hidden form honeypot element contains any characters. Drop malicious scripts immediately.


* [ ] 6.3 Implement client IP isolation checks using standard Next.js connection headers to enforce a strict rate-limiting window.


* [ ] 6.4 Write a database operation to push verified conversion rows (email and metadata traits) into the Supabase target table, mapping them back to the active audit UUID.


* [ ] 6.5 Integrate the Resend Mail Client to deliver clean confirmation emails containing structural optimization metrics.


* [ ] *Requirements Satisfied: Req 5, Req 8, CP6*



---

### Wave 4: Frontend Component Design & Input Wizards

* [ ] **7. State-Hydrated Multi-Step Input Wizard Component**
* [ ] 7.1 Construct your primary form orchestration layout file at `components/form-wizard.tsx`.


* [ ] 7.2 Embed selection modules for the 8 core AI technologies alongside responsive sliders to track active team seats and monthly costs.


* [ ] 7.3 Connect a tracking function that listens to data field adjustments and pushes serialized string states into browser `localStorage` on every keypress.


* [ ] 7.4 Add an execution hook inside a React `useEffect` cycle to read from local storage cache items and cleanly hydrate form parameters on window launch.


* [ ] *Requirements Satisfied: Req 1, CP1*


* [ ] **8. Responsive Visual Results Dashboard Layout**
* [ ] 8.1 Construct your primary data rendering presentation component at `components/audit-results.tsx`.


* [ ] 8.2 Establish clean typographic elements to spotlight aggregated Monthly and Annual savings metrics securely.


* [ ] 8.3 Map an itemized rendering grid that styles independent cards showing: current state status, action direction tracks, and specific defensive reasoning sentences.


* [ ] 8.4 Enforce rigid, explicit element bounding constraints to block cumulative layout shifting (CLS) artifacts entirely.
* [ ] *Requirements Satisfied: Req 3, Req 7*


* [ ] **9. Conditional Conversion Lead Gates**
* [ ] 9.1 Create a contextual call-to-action module wrapper at `components/conversion-funnel.tsx`.


* [ ] 9.2 Implement a conditional routing check: if calculated monthly yields are strictly greater than $500, unhide the high-prominence Credex consultation booking interface.


* [ ] 9.3 Implement the matching conditional alternate check: if savings run lower than $100, display an honest "You're spending well" confirmation banner.


* [ ] 9.4 Swap the scheduling calendar container out for a passive "Notify me when new optimizations apply to your stack" entry gate box.


* [ ] *Requirements Satisfied: Req 3, Req 5*



---

### Wave 5: Deep Linking & Virality Engine

* [ ] **10. Unauthenticated PII-Cleansed Shared Audit Route Layout**
* [ ] 10.1 Construct your Next.js dynamic routing path directory: `app/share/[id]/page.tsx`.


* [ ] 10.2 Write an internal server-side processing lookup to fetch the raw row array matching the parameter UUID from the Supabase database.


* [ ] 10.3 Restrict the data processing pipe to completely omit confidential indicators, removing email fields, personal titles, or company strings from the view.


* [ ] 10.4 Bind a presentation engine that maps the metrics into the shared results layout components cleanly.


* [ ] *Requirements Satisfied: Req 6, CP5*


* [ ] **11. Server-Side Open Graph Meta Injection**
* [ ] 11.1 Write dynamic server-side page metadata construction hooks within your `share/[id]` target processing component.


* [ ] 11.2 Interpolate resolved dollar values directly into raw metadata title strings.


* [ ] 11.3 Map explicit tags for standard `og:title`, `og:description`, `og:image`, and dedicated `twitter:card` visual preview layouts.


* [ ] *Requirements Satisfied: Req 6*



---

### Wave 6: Guardrails, Validation, & Verification Checklist

* [ ] **12. Automated Continuous Integration Setup**
* [ ] 12.1 Construct your integration automation configuration script file: `.github/workflows/ci.yml`.


* [ ] 12.2 Structure the instructions to stand up isolated Node test boxes, pull dependencies, run lint checking commands, and execute your Vitest suite.


* [ ] 12.3 Verify that pushing updates directly to your main tracking branch successfully surfaces green passing status indicator tags.


* [ ] *Requirements Satisfied: Req 11*


* [ ] **13. Final Accessibility Auditing & Compilation Packaging**
* [ ] 13.1 Audit all user input panels and confirmation links to confirm the implementation of high-visibility keyboard focus state rings.
* [ ] 13.2 Verify structural markup properties across interactive elements to preserve clear aria descriptive names.


* [ ] 13.3 Compile a test build deployment on Vercel and execute a mobile Lighthouse analysis pass. Ensure scores comfortably hit the target performance targets: **Performance $\ge 85$, Accessibility $\ge 90$, Best Practices $\ge 90$**.


* [ ] *Requirements Satisfied: Req 7*


* [ ] **14. Root Document Compilation Review**
* [ ] 14.1 Review the repository root directory to confirm that all 13 specialized markdown evaluation files are accurately titled and fully written out.


* [ ] *Requirements Satisfied: Req 11*



---

## Technical Wave Sequence Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2"] },
    { "id": 1, "tasks": ["3"] },
    { "id": 2, "tasks": ["4", "5", "6"] },
    { "id": 3, "tasks": ["7", "8", "9"] },
    { "id": 4, "tasks": ["10", "11"] },
    { "id": 5, "tasks": ["12", "13", "14"] }
  ]
}

```

---

## Mandatory Git Workflow Execution Metric

Run the tracking utility script block locally before submitting your final links to verify your commit timeline distribution:

```bash
git log --pretty=format:"%ad" --date short | sort -u | wc -l

```

This check must output an integer **greater than or equal to 5** to avoid automatic script filtering on the grading servers. Use Conventional Commits throughout the process.