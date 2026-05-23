# Credex AI Spend Audit Platform - Developer Activity Log

This log tracks the daily engineering milestones and validation iterations executed over a 7-day schedule to build the Credex AI Spend Audit platform.

---

## Day 1 — 2026-05-17
**Hours worked:** 4
**What I did:** Deeply parsed the Round 1 take-home project specification, functional requirements, correctness properties, and structural templates. Hand-drafted the architectural hierarchy files and mapped out core data flows from user input entries to final recommendations outputs.
**What I learned:** Building an unauthenticated PLG viral-loop tool requires absolute optimization of the critical path to maximize landing conversion. Hardcoded pure mathematical rules are much more suitable than unpredictable LLM structures for core financial audits.
**Blockers / what I'm stuck on:** Navigating multi-tool consolidation flows (e.g. Cursor replacing Copilot) without double-counting savings or creating negative recommendation spends.
**Plan for tomorrow:** Initialize the repository database schema and configure local integrations for serverless routes.

## Day 2 — 2026-05-18
**Hours worked:** 5
**What I did:** Setup the Next.js project dependencies including `@supabase/supabase-js`, `resend`, and `@google/generative-ai`. Created relational migration schemas `20260523000000_init_audit_schemas.sql` defining custom enums, separate audits and leads tables, indexes, and cascades. Activated strict Postgres RLS policies.
**What I learned:** Segregating corporate PII from generic audit footprint structures at the SQL schema level (using one-way cascade keys) mathematically guarantees that dynamic share routes cannot leak email addresses.
**Blockers / what I'm stuck on:** Handling custom Next.js server actions vs traditional App Router edge handlers in an unauthenticated environment. Decided to stick with traditional API endpoints `/api/audit` and `/api/lead` for reliability.
**Plan for tomorrow:** Design the stateless audit engine inside `pricingRules.ts` and draft vendor pricing lists.

## Day 3 — 2026-05-19
**Hours worked:** 6
**What I did:** Drafted the deterministic audit engine under `src/lib/audit/pricingRules.ts`. Programmed consolidation logic (Cursor/Copilot, Claude/ChatGPT redundancy checks), tiered plan downgrade thresholds (Cursor, Copilot, Claude, ChatGPT, Gemini), and flat 20% API credits arbitrage logic.
**What I learned:** In-engine pricing rules must exactly align with actual vendor public pricing metrics, and seat limitations (such as Claude Team's 5-seat floor) must be modeled explicitly in default cost coefficients to ensure math defensibility.
**Blockers / what I'm stuck on:** Handling the minimum seats requirements for Claude Team and ChatGPT Team plans elegantly inside both the front-end inputs and back-end math engine.
**Plan for tomorrow:** Setup property-based testing using fast-check to verify the mathematical invariants.

## Day 4 — 2026-05-20
**Hours worked:** 5
**What I did:** Configured automated testing suite under `tests/auditEngine.test.ts` using Vitest and fast-check. Implemented property checks running **1,000 randomized variant arrays** checking CP2 (spend delta conservation) and CP3 (12x annual projection scaling).
**What I learned:** Property-based testing is incredibly powerful at surfacing mathematical edge cases (like zero inputs, floating-point rounding errors, and extremely large numbers) that standard unit tests completely miss.
**Blockers / what I'm stuck on:** Floating-point rounding drift (e.g., `0.1 + 0.2` in JS) causing invariant assertions to fail on very large numbers. Resolved by utilizing Vitest's `toBeCloseTo` assertion with high precision bounds.
**Plan for tomorrow:** Construct backend serverless routes, rate limiters, and Gemini AI summarizing engines.

## Day 5 — 2026-05-21
**Hours worked:** 6
**What I did:** Coded backend routes `/api/audit` and `/api/lead`. Integrated Google Gemini 2.5 Flash for summarizing audit outputs, and designed safe local fallback templates for network timeouts. Programmed honeypot protection `bot_trap` and IP-based rate limiting to prevent spam.
**What I learned:** Separating core mathematical scoring from the LLM prompt is crucial; the LLM should only act as a natural language summarizing agent, completely isolated from calculations, preventing hallucinated savings.
**Blockers / what I'm stuck on:** Handling Supabase connection limits inside serverless edge routes. Setup connection-pooling safe clients to avoid resource leaks.
**Plan for tomorrow:** Construct the landing page, input wizard, and conversion results UI in beautiful gold/dark-mode theme.

## Day 6 — 2026-05-22
**Hours worked:** 7
**What I did:** Implemented dark-mode-first global styling (`globals.css`) with gold panel gradients. Built client state `form-wizard.tsx` with local storage caching (CP1), responsive `audit-results.tsx` with zero layout shifts, and tier-based `conversion-funnel.tsx` lead captures.
**What I learned:** Micro-animations (like gold borders, slow glow panels, and button active scaling) combined with modern fonts completely transform standard layouts into premium product experiences that user like to share.
**Blockers / what I'm stuck on:** Customizing the standard browser input counter buttons (spin controls) was breaking layout symmetry. Wrote custom Plus/Minus buttons with Lucide icons and hid default spin controls globally in CSS.
**Plan for tomorrow:** Program the dynamic sharing routes, Open Graph metadata headers, CI configuration, and perform final compliance checks.

## Day 7 — 2026-05-23
**Hours worked:** 5
**What I did:** Constructed the dynamic share route `/share/[id]/page.tsx` utilizing Next.js metadata API to query Supabase and pre-render custom Open Graph and Twitter Card tags. Set up `.github/workflows/ci.yml` for automated lint + test verification. Aligned all 9 tools and tiers in the form, re-ran all property tests, and checked compliance against Round 1 rules.
**What I learned:** Clean link previews with custom Open Graph tags represent the core viral mechanism of B2B PLG tools. Stripping PII from shareable records guarantees strict compliance with modern privacy models.
**Blockers / what I'm stuck on:** Ensuring that all 9 tools (and their exact plan tiers) align perfectly between the frontend select states, the backend mathematical pricing models, and documented prices. Refactored all arrays to ensure 100% coherence.
**Plan for tomorrow:** Submit the Round 1 Google Form and prepare for the Round 2 focused build!
