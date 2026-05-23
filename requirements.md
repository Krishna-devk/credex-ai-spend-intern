Here is the completely rewritten, production-grade `REQUIREMENTS.md` for your **Credex AI Spend Audit** platform. It has been meticulously structured using the **EARS (Easy Approach to Requirements Syntax)** framework and explicitly captures the architectural alignments, mathematical invariants, and strict correctness properties required to feed directly into your design and task phases.

---

# Requirements Document — AI Spend Audit Platform

## Introduction

The **AI Spend Audit** platform is a hyper-focused, single-page, unauthenticated web application engineered for startup founders, engineering managers, and finance teams to benchmark and optimize their monthly SaaS expenditure on AI infrastructure and developer tooling.

The platform serves a dual-purpose strategy:

1. 
**Value First:** Provide an immediate, data-backed, numbers-driven financial optimization report with zero initial onboarding friction.


2. 
**Lead Generation:** Act as a critical top-of-funnel conversion engine for **Credex** (a vendor selling discounted, secondary-market AI infrastructure credits).



The application features an interactive input form, a deterministic mathematical evaluation engine, an LLM-powered narrative text synthesizer, a secured lead-capture gate, a transactional email dispatcher, and a PII-stripped public sharing routing engine.

---

## Glossary

* **Stats_FM_Clone Reference System**: The baseline architectural pattern utilizing unified codebases, state hydration invariants, and automated property testing workflows.
* 
**AI Tool Entry**: A discrete data structure holding a target vendor, plan/tier selection, seat counts, and monthly billing figures.


* 
**Audit Engine**: A pure, isolated, deterministic mathematical calculation layout running hardcoded optimizer rules.


* 
**Defensible Reasoning**: Explicit, quantitative justification mapping numbers to use cases that can pass strict CFO or financial auditor scrutiny.


* 
**Hero Metrics**: Large, high-visibility visual components rendering total aggregated Monthly Savings and Annual Savings.


* 
**AI Summary**: A context-rich text narrative (~100 words) describing optimization profiles synthesized via an LLM execution loop.


* 
**Lead Capture Gate**: An inline form collecting verified user metadata (email, company, role, team size) surfaced exclusively *after* displaying audit figures.


* 
**Unique Public URL**: A permanently hosted, unauthenticated, shareable web route rendering audit outputs using a non-enumerable row identifier (UUID).


* 
**Open Graph (OG) Preview**: Dynamic HTML metadata tags serving rich visual layouts on external distribution platforms (X/Twitter, Hacker News).


* 
**Abuse Protection**: System security middleware (rate limiting, honeypots) filtering programmatic spam and protecting serverless API endpoint vectors.



---

## Technical Stack Boundary Constraints

To satisfy performance benchmarks, unified repo structures, and operational constraints, the system is strictly bounded to the following technical implementations:

* 
**Framework & Language:** Next.js (App Router) with strict TypeScript.


* 
**UI & Styling:** Tailwind CSS combined with `shadcn/ui` primitives.


* 
**Database Layer:** Supabase (Postgres) hosted instance with Row-Level Security policies.


* **AI Text Synthesis Engine:** Google AI Studio SDK utilizing the **Gemini 2.5 Flash** model (Free-tier safe, wrapped in fallback exception blocks).
* 
**Transactional Mailer:** Resend API integration.


* 
**Automation Test Engine:** Vitest unit test runner.



---

## Requirements

### Requirement 1: Interactive Input Form & State Persistence

**User Story:** As an unauthenticated startup lead, I want to map my AI subscription costs quickly with zero account barriers, so that I can see my leakages immediately.

#### Acceptance Criteria

1. WHEN a visitor lands on the application, THE Spend Input Form SHALL collect data blocks for a minimum of 8 tools: Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API direct, OpenAI API direct, Gemini, and exactly one of Windsurf or v0.


2. FOR EACH active selected tool, THE Form SHALL capture: plan/tier type, exact current monthly spend, and active seat/user counts.


3. THE Form SHALL capture global context metrics: overall engineering team size, and primary team use case (selected from: coding, writing, data, research, mixed).


4. THE Form SHALL NOT enforce login blocks, onboarding gates, or account checks to compile or view metrics.


5. WHEN any input field is modified by the user, THE Form state SHALL instantly serialize to a JSON payload and store locally in `localStorage`.


6. WHEN the browser executes a hard page refresh, THE Form initialization script SHALL read from local storage and hydrate fields cleanly.


7. THE application layout SHALL achieve a clean structure optimized for cross-platform mobile and desktop environments.



---

### Requirement 2: Deterministic Defensible Audit Engine

**User Story:** As an operations manager, I want optimization outputs determined by explicit pricing models rather than variable AI hallucinations, so that our financial metrics are mathematically accurate.

#### Acceptance Criteria

1. THE Audit Engine calculations SHALL run entirely on deterministic, hardcoded mathematical rule files and SHALL NOT use LLM prompts for math.


2. THE Engine SHALL process three distinct optimization rulesets across entries:
* 
**License Downgrade:** Flagging over-allocated tiers (e.g., a 2-user team paying for Enterprise/Team minimum tiers when Pro individual licenses fit the scope).


* 
**Tool Substitution:** Recommending high-value alternatives based on use-case patterns (e.g., migrating to API direct access for sporadic research versus dedicated flat-fee seats).


* 
**Arbitrage Surfacing:** Contrasting retail costs against equivalent bulk credit options.




3. EVERY rule calculation loop MUST query verified vendor price models stored statically at the repo root within `PRICING_DATA.md`.


4. EVERY active recommendation card MUST expose a defensive, single-sentence text block explaining the core logic using explicit numerical figures.



---

### Requirement 3: Conditional Audit Results & Tiered Funnel CTAs

**User Story:** As an auditing user, I want an immediate summary of my financial outlook and tailored recommendations, so that I can figure out how to act on the data.

#### Acceptance Criteria

1. THE Audit Results Page SHALL render a distinct Hero section calling out the calculated Total Monthly Savings and Total Annual Savings.


2. THE Dashboard SHALL output an itemized card list displaying: $\text{Vendor Name} \rightarrow \text{Current Tier/Spend} \rightarrow \text{Action Vector} \rightarrow \text{Itemized Financial Savings}$.


3. WHEN cumulative Monthly Savings are calculated strictly above $500 ($> \$500\text{/mo}$), THE Dashboard SHALL display a prominent, high-converting Credex booking system and account consultation hub.


4. WHEN cumulative Monthly Savings run strictly below $100 ($< \$100\text{/mo}$) or identify the stack as fully optimized, THE Dashboard SHALL display an honest banner text: "You're spending well.".


5. FOR low-savings stacks ($< \$100\text{/mo}$), THE Dashboard SHALL hide the consultation scheduler and swap in a passive lead box stating: "Notify me when new optimizations apply to your stack".



---

### Requirement 4: Exception-Gated LLM Summary Synthesizer

**User Story:** As a founder, I want a natural language overview of our tech-stack footprint, so that I can understand our strategy without scanning raw tables.

#### Acceptance Criteria

1. THE Backend API layer SHALL transmit the raw form array matrix and computed math values to the Google AI Studio SDK using the `gemini-2.5-flash` model to process a descriptive synthesis block.


2. THE LLM orchestrator prompt block SHALL target an output block size of approximately 100 words.


3. THE master prompt template layout configuration details MUST be version-controlled at the repository root inside `PROMPTS.md`.


4. IF the Gemini API triggers an exception, network timeout, or rate-limit code (429), THEN the execution stream MUST catch the error gracefully and fall back to a localized, fallback string template.


5. THE runtime thread SHALL treat the LLM string as secondary presentation data; it MUST NOT mutate or override any computed integers from the hardcoded math layer.



---

### Requirement 5: Secured Lead Capture & Transactional Email

**User Story:** As a user saving my configuration, I want to submit my information securely and receive a copy in my inbox, so that I can reference these optimizations later.

#### Acceptance Criteria

1. THE Lead Capture form component SHALL collect a validated email input string alongside optional text attributes for Company Name, User Role, and Operational Team Size.


2. THE interface module SHALL keep all lead collection inputs hidden or non-interactive until *after* the initial audit outputs are rendered on screen.


3. ON submit, THE payload data MUST be written asynchronously to a cloud Postgres layer via Supabase client utilities.


4. UPON database record commitment, THE Next.js backend API routing worker SHALL issue a structured transactional email via the Resend API engine.


5. THE transactional confirmation template SHALL contain a breakdown of the savings metrics and include an explicit note alerting high-tier accounts ($> \$500\text{/mo}$) that a Credex team representative will reach out directly.


6. THE `/api/lead` entry point route handler SHALL enforce anti-abuse mechanisms: local client IP address rate-limiting, an invisible honeypot form input, or a hCaptcha frame challenge.



---

### Requirement 6: PII-Stripped Public Sharing & Open Graph Previews

**User Story:** As an operator, I want to share our optimized audit results with my social network without exposing my private corporate email or configuration identity.

#### Acceptance Criteria

1. EVERY audit transaction row successfully committed to the database layer MUST be referenced using a unique, non-sequential public string identifier (UUIDv4).


2. THE Router module SHALL expose an unauthenticated, public view path (`/share/[id]`) that loads calculations corresponding to the URL param string.


3. THE public resolution view component MUST sanitize the payload data block, completely omitting private user keys including email strings, personal names, or company name text fields.


4. THE Next.js page module for `/share/[id]` SHALL compile dynamic, server-side Open Graph headers (`og:title`, `og:description`, `og:image`) and standard X/Twitter Card configurations.


5. THE meta tag template values SHALL dynamically interpolate computed savings data (e.g., `<meta property="og:title" content="We found $1,400/yr in AI tooling waste using the Credex Audit tool!" />`).



---

### Requirement 7: Performance Budgets & Navigation Guards

**User Story:** As a mobile web user loading a shared link from an external network app, I want the page to display instantly with zero layout shifts, so that I don't leave before reviewing the contents.

#### Acceptance Criteria

1. THE Router module SHALL support direct deep-linking entries to the primary audit initialization path and all public `/share/[id]` paths.


2. THE compiled production deployment build execution pipeline MUST hit or exceed strict target Lighthouse scores evaluated on mobile environments:
* 
**Performance Score:** $\ge 85$.


* 
**Accessibility Score:** $\ge 90$.


* 
**Best Practices Score:** $\ge 90$.




3. ALL secret API connection strings, bearer tokens, or database access keys SHALL remain enclosed inside server-side environment files (`.env`) and never compiled into user-facing JavaScript files.



---

### Requirement 8: Relational Database Schema (Supabase Migrations)

**User Story:** As a platform engineer, I want a structured data schema with Row-Level Security, so that our operational metrics are clean and user data is locked down.

#### Acceptance Criteria

1. THE Database Engine migration scripts SHALL define a minimum of two primary tables: `audits` and `leads`.


2. THE `audits` table structure SHALL contain:
* `id`: `uuid` (Primary Key, default: `gen_random_uuid()`)
* `tool_inputs`: `jsonb` (Structured array mapping tool selections, tiers, seats, and monthly cost metrics)
* `team_size`: `int4`
* `primary_use_case`: `text`
* `monthly_savings`: `numeric`
* `annual_savings`: `numeric`
* `created_at`: `timestamptz` (default: `now()`)


3. THE `leads` table structure SHALL contain:
* `id`: `uuid` (Primary Key, default: `gen_random_uuid()`)
* `audit_id`: `uuid` (Foreign Key referencing `audits.id` ON DELETE CASCADE)
* `email`: `text` (Required, validated email string)
* `company_name`: `text` (Nullable)
* `role`: `text` (Nullable)
* `created_at`: `timestamptz` (default: `now()`)


4. Database Row-Level Security (RLS) policies SHALL be enabled on all tables; unauthenticated users can `INSERT` audits/leads and `SELECT` audits matching a direct UUID string, but global listing actions are strictly blocked.

---

### Requirement 9: Automated Test Specifications (Vitest Framework)

**User Story:** As a continuous integration engine, I want to verify that core math routines process data configurations flawlessly on every branch push, so that regressions are caught automatically.

#### Acceptance Criteria

1. THE automated test pipeline MUST be executable from the root of the repo via the native command block: `npm run test`.


2. THE repository suite MUST implement at least 5 isolated automated unit test configurations executing against the mathematical `Audit Engine` code utility.


3. THE testing layer SHALL explicitly validate boundary setups, verifying correct outputs for zeroed empty matrices, multi-hundred dollar corporate tier over-allocations, and optimal stacks generating exactly $0 outputs.



---

### Requirement 10: Git Version History and Commits

**User Story:** As a human evaluator inspecting development health, I want to see clean, progressive commit logs over the course of the week, so that I can see the developer's iteration process.

#### Acceptance Criteria

1. THE Git commit log timeline history MUST demonstrate active development work distributed across a minimum of 5 distinct calendar days inside the 7-day schedule window.


2. EVERY commit message header MUST stringently adhere to the **Conventional Commits** parsing pattern (using structural indicators like `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, or `chore:`).


3. THE content text of all commit records MUST remain descriptive and context-rich; low-information filler labels (such as "wip", "update", "fix", or "asdf") are completely disallowed.



---

### Requirement 11: Root Documentation Requirements

**User Story:** As an automated AI code reviewer, I expect to find structured engineering and go-to-market documents at the root of the repository, so that I can programmatically evaluate the quality of the submission.

#### Acceptance Criteria

1. THE GitHub Repository root directory SHALL contain the following exact structural document configurations, formatted strictly in markdown syntax:


* 
`README.md`: Containing summary, local quickstart guide, and a curated list of exactly 5 non-trivial technical trade-off decisions.


* 
`ARCHITECTURE.md`: Containing inline rendering Mermaid.js system maps and scalability definitions.


* 
`DEVLOG.md`: Containing exactly 7 distinct sequential historical daily activity blocks tracking progress.


* 
`REFLECTION.md`: Containing detailed long-form responses addressing the 5 core exploratory prompts.


* 
`TESTS.md`: Outlining automation scopes and explicit instructions for execution.


* 
`PRICING_DATA.md`: Itemizing all source references, plan breakdowns, and URLs for vendor checking.


* 
`PROMPTS.md`: Documenting full LLM text structures and prompting iteration cycles.


* 
`GTM.md`: Containing deep target demographic mapping and zero-budget user scaling methods (300-700 words).


* 
`ECONOMICS.md`: Containing structured spreadsheet-style unit economics equations of lead conversions (300-700 words).


* 
`USER_INTERVIEWS.md`: Recording direct quotes and engineering feedback loops from a minimum of 3 real distinct user sessions.


* 
`LANDING_COPY.md`: Marketing copy map including head, subheads, CTAs, structural social blocks, and 5 FAQs.


* 
`METRICS.md`: Defining a clear B2B lead-generation North Star metric and 3 driver metrics.




2. THE `.github/workflows/ci.yml` orchestration configuration file SHALL be active and correctly configured to execute linter configurations and Vitest testing commands on every push to the `main` branch.



---

## Correctness Properties

The following properties define strict invariants and relations that any compliant implementation MUST uphold under automated testing.

### CP1: State Hydration Round-Trip Invariant

For all valid states $S$ generated by the input form, serializing the state data map to a stringified JSON layout and immediately parsing it back into the React form hook MUST produce an identical structural configuration:


$$\text{Hydrate}(\text{Serialize}(S)) \equiv S$$

### CP2: Audit Engine Invariant Conservation

For all populated tool array entries passed into the mathematical processor, the evaluated outputs MUST conserve total baseline metrics such that:


$$\text{Current Aggregated Spend} - \text{Recommended Spend} \equiv \text{Total Evaluated Savings}$$

### CP3: Proportional Annual Savings Scaling

For any positive, non-zero financial output resolved by the Audit Engine, the generated annual projection MUST remain a strict linear multiplication invariant of monthly savings:


$$\text{Annual Savings} \equiv \text{Monthly Savings} \times 12$$

### CP4: LLM Output Immutability

For all runtime calls passing data blocks to the Gemini API, the generated text summary block MUST be handled strictly as presentation layer data and SHALL NOT alter, mutate, or override any mathematical floats or metrics resolved by the Audit Engine.

### CP5: Public Sharing PII Cleansing

For any request resolving data at the unauthenticated view path `/share/[id]`, the payload returned by the database policy query MUST completely omit the fields `email`, `company_name`, and `role`.

### CP6: Abuse Protection Threshold Guard

For all client request streams targeting the `/api/lead` or `/api/audit` API routes, any traffic volumes exceeding 10 requests per minute from a single identified IP address signature MUST be intercepted by middleware and rejected with an HTTP 429 Rate Limit error response.

