# Architecture Reference Map - AI Spend Audit

This document outlines the unified full-stack system topology, serverless connection diagrams, and relational ledger schemas supporting the **Credex AI Spend Audit** platform.

---

## 1. Core Component Map

The platform is designed as a highly integrated, single-instance Next.js (App Router) web application. This layout eliminates cross-origin latency (CORS), coordinates structural type contracts between client and server, and simplifies deployment.

```text
ai_spend_intern/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── audit/route.ts       # Serverless Ingestion Endpoint (Validation + Gemini + Supabase)
│   │   │   └── lead/route.ts        # Secure demographics capture + Resend dispatch bridge
│   │   ├── share/[id]/page.tsx      # Server component lookup (PII-cleansed share views)
│   │   ├── globals.css              # Dark-mode styling tokens
│   │   └── page.tsx                 # Core interactive Wizard orchestrator
│   └── components/
│       ├── form-wizard.tsx          # Multi-step state tracking & localStorage hydration
│       ├── audit-results.tsx        # Responsive results, action cards, and text narratives
│       └── conversion-funnel.tsx    # Tiered Lead CTAs (Consultations vs notifications)
```

---

## 2. System Data Flow Diagram

The dynamic sequential communication routing of user inputs from the initial browser session to database storage and email delivery is mapped in the following diagram:

```mermaid
sequenceDiagram
    participant User as Browser Client
    participant API as Next.js API Routes
    participant LLM as Gemini 2.5 Flash
    participant DB as Supabase Postgres
    participant Mail as Resend Gateway

    User->>User: 1. Evaluate State Input Locally (Deterministic Code)
    User->>User: 2. Cache Active Inputs into LocalStorage (CP1 Invariant)
    User->>API: 3. Dispatch Form Struct to POST /api/audit
    activate API
    API->>API: 4. Execute CP6 Rate-Limiting & Validation checks
    API->>API: 5. Run Pure Deterministic pricing rules (pricingRules.ts)
    API->>LLM: 6. Execute Prompt (Metrics Context Array)
    alt Gemini Success
        LLM-->>API: 200 Summary String Return
    else Gemini Exception / 429
        API->>API: 7. Catch Exception -> Inject Predefined Fallback Text
    }
    API->>DB: 8. Commit Raw Audit Matrix to 'audits' Table
    DB-->>API: 201 Return Unique Row UUIDv4 Token
    API-->>User: 200 JSON Response (UUID, Itemized Arrays, AI Summary)
    deactivate API

    User->>User: 9. Render Results Page & Unhide Lead Entry Gate
    User->>API: 10. Dispatch Lead Payload to POST /api/lead (Honeypot Checked)
    activate API
    API->>API: 11. Execute Honeypot & Rate-Limit Middleware Checks
    API->>DB: 12. Insert Lead Associated with Audit UUID
    API->>Mail: 13. Command Transactional Broadcast (Report HTML)
    Mail-->>API: 202 Dispatched Successfully
    API-->>User: 200 JSON Success Response
    deactivate API
```

---

## 3. Database Ledger Schema

The relational database layer consists of two tables linked by a relational integrity constraint. Row-Level Security (RLS) is enabled by default to prevent general listing or data mining exploits.

```sql
-- 1. Create Audits Data Table
CREATE TABLE public.audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tool_inputs JSONB NOT NULL,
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
```

### Security & Isolation (CP5 Compliance)

To guarantee unauthenticated public page displays (`/share/[id]`) remain free from leakage of personal email signatures or identifiers:
* General table listings (`SELECT * FROM public.leads`) are strictly blocked.
* Row-Level Security ensures that public visitors can only query single records matching an ID they already possess (`anon USING (id = id)`).
* The shared routing page queries only the `audits` table (which stores zero demographic indicators), maintaining absolute PII segregation.
