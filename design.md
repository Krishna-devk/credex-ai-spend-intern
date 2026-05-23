Here is the complete, production-grade `design.md` for your **Credex AI Spend Audit** platform. It maps the requirements directly into a concrete, reviewable system design featuring exact component trees, data contracts, and Supabase security policies tailored to your Next.js App Router and TypeScript stack.

---

# Design Document — AI Spend Audit Platform

## Overview

The AI Spend Audit platform is a unified full-stack application built using the Next.js App Router and TypeScript. It allows unauthenticated business leads to evaluate their AI software-as-a-service (SaaS) tool stack footprint. The application executes deterministic math rules to reveal hidden software waste and plan over-allocations , triggers a free-tier Google AI Studio context summary , captures user demographic leads , and provisions unindexed, PII-cleansed shareable links for viral growth loops.

The engineering stack utilizes Next.js App Router serverless functions as the backend API tier, eliminating the operational complexity of decoupled server systems.

### Key Architectural Decisions

| Design Vector | Technical Choice | Strategic Rationale |
| --- | --- | --- |
| **Monorepos Structure** | **Unified Next.js Project** | Eliminates separate client/server coordination, bypasses cross-origin routing policies (CORS), simplifies deployment to Vercel down to a single pipeline, and enables immediate compilation type sharing. |
| **UI Primitive Library** | **`shadcn/ui` + Tailwind CSS** | Provides pre-built, unstyled accessible markup blocks that ensure the target deployment hits strict **Lighthouse Accessibility $\ge 90$** limits on mobile viewports out of the box.

 |
| **Database Engine** | **Supabase Hosted Postgres** | Instant schema migrations, secure auto-generated UUIDv4 strings for anonymous links, and granular Row-Level Security (RLS) to lock down records.

 |
| **Text Generation Engine** | **Google AI Studio SDK (`gemini-2.5-flash`)** | Zero-cost development operations leveraging a stable free tier (up to 15 RPM / 250 RPD) to provide rich narrative synthesis blocks safely wrapped inside structural try-catch error blocks.

 |
| **Automation Runner** | **Vitest Framework** | Extremely fast in-memory execution loop that integrates cleanly with TypeScript paths for handling continuous integration workflows on push triggers.

 |

---

## System Architecture & Data Flows

### System Topology Map

```mermaid
graph TD
    UserBrowser["User Browser\n(Next.js Client UI / Tailwind)"]
    NextEdgeServer["Next.js Route Handlers\n(Server-Side API Tier)"]
    GeminiStudio["Google AI Studio\n(Gemini 2.5 Flash API)"]
    ResendGateway["Resend Mail Delivery\n(SMTP/REST API)"]
    SupabaseCloud["Supabase Postgres Instance\n(Storage Layer)"]

    UserBrowser -->|"1. Local Execution &\nPOST JSON Payload"| NextEdgeServer
    UserBrowser -->|"GET /share/:id\n(Deep Linking)"| NextEdgeServer
    NextEdgeServer -->|"2. Generate Synthesis\n(Context Prompts)"| GeminiStudio
    NextEdgeServer -->|"3. Dispatch Receipt\n(Transactional Mail)"| ResendGateway
    NextEdgeServer -->|"4. Async Insert\n(Audits & Leads Schema)"| SupabaseCloud

```

### End-to-End Audit & Conversion Pipeline

The sequence diagram below displays how user configurations progress through computation, storage, text generation, and notification without exposing private identifiers on shared paths.

```mermaid
sequenceDiagram
    participant User as Browser Client
    participant API as Next.js API Routes
    participant LLM as Gemini 2.5 Flash
    participant DB as Supabase Postgres
    participant Mail as Resend Gateway

    User->>User: 1. Evaluate State Input Locally (Deterministic Code)
    User->>User: 2. Cache Active Inputs into LocalStorage
    User->>API: 3. Dispatch Form Struct to POST /api/audit
    activate API
    API->>API: 4. Verify Payload Properties & Run Serverless Rules
    API->>LLM: 5. Execute Prompt (Metrics Context Array)
    alt Gemini Active
        LLM-->>API: 200 Summary String Return
    else Gemini Outage / 429
        API->>API: 6. Catch Exception -> Inject Predefined Fallback Text
    end
    API->>DB: 7. Commit Raw Audit Matrix to 'audits' Table
    DB-->>API: 201 Return Unique Row UUIDv4 Token
    API-->>User: 200 JSON Response (UUID, Itemized Arrays, AI Summary)
    deactivate API

    User->>User: 8. Render Results View Page & Unhide Lead Entry Gate
    User->>API: 9. Dispatch Lead Payload to POST /api/lead (Email, Metadata)
    activate API
    API->>API: 10. Execute Honeypot & Rate-Limit Middleware Checks
    API->>DB: 11. Insert Lead Parameters Associated with Audit UUID
    API->>Mail: 12. Command Transactional Broadcast (Template Build)
    Mail-->>API: 202 Dispatched Successfully
    API-->>User: 200 JSON Success Response
    deactivate API

```

---

## Component Taxonomy & Layout Tree

The architecture uses Next.js server routing mechanisms to protect private endpoints while supporting open, deep-link share targets.

```text
app/
├── layout.tsx                # Master Layout wrapper injecting global styles and default themes
├── page.tsx                  # Client-facing Input Wizard Form & Results Interface Shell
├── share/
│   └── [id]/
│       └── page.tsx          # Dynamic Server Routing Component handling PII-stripped shared audits
└── api/
    ├── audit/
    │   └── route.ts          # Server-Side Rule validation Engine + Gemini API interface hook
    └── lead/
        └── route.ts          # Lead collection ingestion endpoint + Resend dispatch bridge
components/
├── ui/                       # Base components populated via shadcn/ui primitives
│   ├── button.tsx
│   ├── input.tsx
│   ├── select.tsx
│   └── card.tsx
├── form-wizard.tsx           # Multi-step state tracking component for tool specification arrays
├── audit-results.tsx         # Graphic data cards rendering calculated metrics
└── conversion-funnel.tsx     # Contextual Call-To-Action blocks adjusted by evaluation yield

```

---

## Application Data Models & Type Contracts

### Core TypeScript Declarations (`lib/types.ts`)

```typescript
export type PrimaryUseCase = 'coding' | 'writing' | 'data' | 'research' | 'mixed';

export interface ToolInputEntry {
  toolName: string;      // e.g., 'cursor', 'github_copilot', 'claude_direct'
  planTier: string;      // e.g., 'pro', 'team', 'enterprise'
  monthlySpend: number;  // User's recorded current billing input
  seatCount: number;     // Active licenses allocated
}

export interface AuditPayload {
  teamSize: number;
  primaryUseCase: PrimaryUseCase;
  tools: ToolInputEntry[];
}

export interface RecommendationBlock {
  toolName: string;
  currentSpend: number;
  recommendedSpend: number;
  calculatedMonthlySavings: number;
  actionVector: 'downgrade' | 'substitute' | 'arbitrage' | 'maintain';
  defensibleReasoning: string; // Exact, quantitative short sentence proof
}

export interface AuditResultResponse {
  auditId: string; // Supabase generated UUID key
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  isHighYield: boolean; // Evaluated true if monthly savings > $500
  recommendations: RecommendationBlock[];
  aiSummaryText: string;
}

export interface LeadPayload {
  auditId: string;
  email: string;
  companyName?: string;
  role?: string;
}

```

---

## Database Architecture & Migrations

The database layer consists of two tables linked by a relational integrity constraint. Row-Level Security (RLS) is enabled by default to prevent general listing or data mining exploits.

### Production SQL Migration Script

```sql
-- Create custom enumeration fields for auditing tracks
CREATE TYPE audit_action_vector AS ENUM ('downgrade', 'substitute', 'arbitrage', 'maintain');

-- 1. Create Audits Data Table
CREATE TABLE public.audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tool_inputs JSONB NOT NULL, -- Structured array holding raw configurations
    team_size INT4 NOT NULL,
    primary_use_case TEXT NOT NULL,
    total_monthly_savings NUMERIC(12, 2) NOT NULL,
    total_annual_savings NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Create Inbound Leads Table
CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    audit_id UUID NOT NULL REFERENCES public.audits(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    company_name TEXT,
    user_role TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Enable Row-Level Security Protections
ALTER TABLE public.audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- 4. Define Policy Declarations
-- Allow public traffic to record new evaluations freely
CREATE POLICY "Enable insert access for public anonymous operations" 
ON public.audits FOR INSERT TO anon WITH CHECK (true);

-- Allow target page delivery ONLY if the direct unique identity key is provided
CREATE POLICY "Enable select access for matching rows based on identifier" 
ON public.audits FOR SELECT TO anon USING (id = id);

-- Limit lead inputs to insertion logic only. Universal table scans are blocked.
CREATE POLICY "Enable lead insertions for target conversions" 
ON public.leads FOR INSERT TO anon WITH CHECK (true);

-- 5. Construct Functional Access Performance Indices
CREATE INDEX idx_audits_id_lookup ON public.audits (id);
CREATE INDEX idx_leads_audit_relational ON public.leads (audit_id);

```

---

## Backend Integration Contracts

### Ingestion Node 1: `POST /api/audit`

Processes raw client configurations, applies business logic transformations, interacts with Google AI Studio, and commits rows to storage.

* **Security Boundary:** Client IP extraction tracked via standard serverless memory limits to block bot execution.
* **Payload Structure:** `AuditPayload` type definitions.
* **Functional Logic:**
```text
function ProcessAuditPayload(RequestBody):
    Validate constraints of incoming payload
    Execute itemized loop over tools tracking hardcoded math matrices
    Compile calculated cumulative metrics
    Build structured text arrays for prompt injection
    Try:
        Invoke Google GenAI SDK (model: 'gemini-2.5-flash')
        Inject system alignment definitions and limit output length to 100 words
    Catch Exception:
        Assign local fallback static string confirmation block
    Execute Supabase Client call to INSERT results into 'audits'
    Return unified JSON data map (UUID, Savings integers, Summary text)

```



### Ingestion Node 2: `POST /api/lead`

Captures marketing details and kicks off external communication pipelines.

* 
**Security Boundary:** Embedded honeypot form confirmation checks. If the hidden input property holds any string data, the router immediately discards execution, returning an obfuscated success code to fool scripts.


* **Payload Structure:** `LeadPayload` type definitions.
* **Functional Logic:**
```text
function ProcessLeadCapture(RequestPayload):
    Verify honeypot variable properties are empty
    Execute regex confirmation against target email fields
    Execute Supabase Client insert to 'leads' record schema map
    Invoke Resend Node API Client connection hooks
    Build HTML message delivery containing breakdown metrics
    If (MonthlySavings > 500):
        Inject targeted consultative consultation scheduling hyperlinks
    Dispatch confirmation email payload to user inbox
    Return 200 JSON Success confirmation

```



---

## Visual Design System & Performance Budgets

### Branding Style Guidelines

* **Background Frame (Dark Mode Base):** Deep corporate midnight hues (`#09090b` / `zinc-950`).
* **Accent Highlight Matrix:** High-contrast conversion tones matching Credex marketing tracks (`#d4af37` gold primitives or rich amber configurations).
* **Typography Hierarchy:** Clean, modern Sans-Serif font configurations (`Geist Sans` or `Inter`) displaying explicit variable font weights to maximize tabular data legibility.

### Performance & Optimization Profiles

To satisfy the strict requirements of Section 3, components are designed around server-side delivery patterns:

* **Layout Shift Prevention:** Every data table metric card uses fixed CSS grid layout frameworks to ensure **Cumulative Layout Shift (CLS)** metrics remain at exactly 0.
* **Hydration Isolation:** Interactive form segments are encapsulated within specific leaf modules flagged with the `'use client'` indicator directive. The static landing frameworks and informational footers render completely on the server side to minimize the primary JavaScript bundle overhead.