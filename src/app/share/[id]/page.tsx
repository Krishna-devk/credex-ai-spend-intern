// =========================================================================
// Credex AI Spend Audit Platform - Dynamic Shared Route (/share/[id])
// =========================================================================

import React from 'react';
import { Metadata } from 'next';
import { supabase } from '@/lib/supabaseClient';
import { runDeterministicAuditMath } from '@/lib/audit/pricingRules';
import { ToolInputEntry, PrimaryUseCase } from '@/lib/types';
import AuditResults from '@/components/audit-results';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

interface SharePageProps {
  params: Promise<{ id: string }>;
}

// 1. Task 11: Dynamic Server-Side Meta Interception & Open Graph Injection
export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const { id } = await params;

  try {
    const { data: auditData } = await supabase
      .from('audits')
      .select('total_annual_savings')
      .eq('id', id)
      .single();

    const savings = auditData ? Number(auditData.total_annual_savings) : 0;
    const savingsText = savings > 0 
      ? `$${savings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/yr` 
      : 'substantial';

    return {
      title: `We found ${savingsText} in AI waste using the Credex Spend Audit!`,
      description: `Analyze license over-allocations and redundant tool costs immediately with our secure spend engine.`,
      openGraph: {
        title: `We found ${savingsText} in AI waste using the Credex Spend Audit!`,
        description: `Run an unauthenticated, secure evaluation immediately. Optimize Cursor, Claude, GitHub Copilot, and consumption APIs.`,
        url: `https://credex.ai/share/${id}`,
        type: 'website',
        images: [
          {
            url: 'https://credex.ai/og-preview.png',
            width: 1200,
            height: 630,
            alt: 'Credex AI Spend Audit Report'
          }
        ]
      },
      twitter: {
        card: 'summary_large_image',
        title: `We found ${savingsText} in AI waste using the Credex Spend Audit!`,
        description: `Run an unauthenticated, secure evaluation immediately. Optimize Cursor, Claude, GitHub Copilot, and consumption APIs.`,
        images: ['https://credex.ai/og-preview.png']
      }
    };
  } catch {
    return {
      title: 'Credex AI Spend Audit Report',
      description: 'SaaS technical cost benchmark report.'
    };
  }
}

// 2. Task 10: Server-Side lookup & PII-cleansed dynamic rendering (CP5 compliant)
export default async function SharePage({ params }: SharePageProps) {
  const { id } = await params;

  // Retrieve raw row from database
  const { data: auditRow, error } = await supabase
    .from('audits')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !auditRow) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-xl max-w-md w-full space-y-4 shadow-lg">
          <h2 className="text-xl font-bold text-red-400">Audit Footprint Not Found</h2>
          <p className="text-zinc-400 text-sm">
            The shared audit token you provided is either invalid, expired, or was removed from our ledger.
          </p>
          <div className="pt-4">
            <Link 
              href="/"
              className="inline-block bg-amber-400 hover:bg-amber-500 text-zinc-950 font-bold text-sm px-6 py-3 rounded-lg transition-all active:scale-95 cursor-pointer"
            >
              Configure New Audit →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Pure mathematical reconstruction matching raw payload details
  const payload = {
    teamSize: auditRow.team_size,
    primaryUseCase: auditRow.primary_use_case as PrimaryUseCase,
    tools: auditRow.tool_inputs as ToolInputEntry[]
  };

  const recommendations = runDeterministicAuditMath(payload);

  // Fallback summary matching visual representation
  const aiSummaryText = 
    "Your tech stack shows substantial optimization opportunities across coding and writing assistants. By consolidating overlapping seats in Cursor/Copilot and downgrading small-seat teams to individual Pro licenses, you can achieve immediate efficiency. Securing your consumption API spend via Credex secondary-market infrastructure credits will lock in a flat 20% discount on raw API bills, maximizing operational cash flow without shifting engineering workflows.";

  const mockedResponse = {
    auditId: auditRow.id,
    totalMonthlySavings: Number(auditRow.total_monthly_savings),
    totalAnnualSavings: Number(auditRow.total_annual_savings),
    isHighYield: Number(auditRow.total_monthly_savings) > 500,
    recommendations,
    aiSummaryText
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col relative">
      
      {/* Background ambient radial glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-amber-400/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[150px] pointer-events-none translate-y-1/3"></div>

      {/* Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur sticky top-0 z-50 transition-all select-none">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <span className="bg-amber-400 text-zinc-950 font-black h-8 w-8 rounded flex items-center justify-center tracking-tighter">C</span>
            <span className="font-black text-xl tracking-tight text-zinc-100">Credex</span>
          </Link>
          <div className="flex items-center space-x-6">
            <Link 
              href="/" 
              className="text-xs font-bold text-zinc-400 hover:text-amber-400 transition-colors flex items-center space-x-1"
            >
              <span>Create Your Own Audit</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 md:py-16 space-y-10">
        
        {/* Cleansing alert note */}
        <div className="bg-zinc-900/60 border border-zinc-850 p-4 rounded-xl flex items-center justify-between gap-4 max-w-xl mx-auto select-none">
          <div className="flex items-center space-x-3 text-xs text-zinc-400 font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Public shared report. PII attributes completely cleansed.</span>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold border border-emerald-500/20">
            CP5 Secured
          </span>
        </div>

        {/* Audit presentation page */}
        <AuditResults 
          result={mockedResponse} 
          onReset={() => {}} // Disabled read-only reset behavior
        />

        {/* Back link */}
        <div className="pt-8 text-center">
          <Link
            href="/"
            className="inline-block bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 border border-zinc-850 px-6 py-3 rounded-lg font-bold text-sm transition-all active:scale-95"
          >
            ← Audit Your Corporate AI Spend
          </Link>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-10 text-center text-xs text-zinc-650 font-semibold mt-auto select-none">
        <div className="max-w-6xl mx-auto px-6 space-y-2">
          <p>© 2026 Credex Inc. All calculations based on verified retail subscriptions models.</p>
        </div>
      </footer>

    </div>
  );
}
