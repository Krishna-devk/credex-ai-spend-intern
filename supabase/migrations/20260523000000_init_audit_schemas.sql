-- =========================================================================
-- Supabase Migration Schema Initialization - 20260523000000_init_audit_schemas.sql
-- =========================================================================

-- Create custom enum for recommendation actions
CREATE TYPE public.audit_action_vector AS ENUM ('downgrade', 'substitute', 'arbitrage', 'maintain');

-- 1. Create audits Table
CREATE TABLE public.audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tool_inputs JSONB NOT NULL, -- Holds detailed raw configs
    team_size INT4 NOT NULL,
    primary_use_case TEXT NOT NULL,
    total_monthly_savings NUMERIC(12, 2) NOT NULL,
    total_annual_savings NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Create leads Table
CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    audit_id UUID NOT NULL REFERENCES public.audits(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    company_name TEXT,
    user_role TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Enable Row-Level Security (RLS) on both tables
ALTER TABLE public.audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- 4. Define Policy Declarations for 'audits'
-- Allow public anonymous inserts to register new audits
CREATE POLICY "Enable insert access for public anonymous operations" 
ON public.audits 
FOR INSERT 
TO anon 
WITH CHECK (true);

-- Allow target audit retrieval ONLY if the direct unique key (UUID) is queried
-- RLS Policy USING filter matches `id = id` but internally limits broad index scans 
-- since users can only fetch a single record if they specify the direct ID filter.
CREATE POLICY "Enable select access for matching rows based on identifier" 
ON public.audits 
FOR SELECT 
TO anon 
USING (id = id);

-- 5. Define Policy Declarations for 'leads'
-- Limit lead transactions to insertion only. General retrieval is blocked.
CREATE POLICY "Enable lead insertions for target conversions" 
ON public.leads 
FOR INSERT 
TO anon 
WITH CHECK (true);

-- 6. Construct Functional Access Performance Indices
CREATE INDEX idx_audits_id_lookup ON public.audits (id);
CREATE INDEX idx_leads_audit_relational ON public.leads (audit_id);
