'use client';

import React, { useState } from 'react';
import FormWizard from '@/components/form-wizard';
import AuditResults from '@/components/audit-results';
import ConversionFunnel from '@/components/conversion-funnel';
import { AuditPayload, AuditResultResponse } from '@/lib/types';
import { Sparkles, Shield, Receipt, ChevronRight } from 'lucide-react';

export default function Home() {
  const [result, setResult] = useState<AuditResultResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuditSubmit = async (payload: AuditPayload) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Serverless mathematical audit failed');
      }

      setResult(resData);
      // Scroll smoothly to top of results
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unexpected exception occurred during spend audit calculations.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col relative">
      
      {/* Dynamic ambient radial gradients for high-end glowing look */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-amber-400/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[150px] pointer-events-none translate-y-1/3"></div>

      {/* Primary Brand Navigation Bar */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur sticky top-0 z-50 transition-all select-none">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="bg-amber-400 text-zinc-950 font-black h-8 w-8 rounded flex items-center justify-center tracking-tighter">C</span>
            <span className="font-black text-xl tracking-tight text-zinc-100">Credex</span>
          </div>
          <div className="flex items-center space-x-6">
            <a 
              href="https://credex.ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs font-bold text-zinc-400 hover:text-amber-400 transition-colors flex items-center space-x-1"
            >
              <span>Back to Credex Retail</span>
              <ChevronRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 md:py-20 flex flex-col justify-center space-y-12">
        
        {/* Dynamic header details based on view state */}
        {!result ? (
          <div className="text-center max-w-3xl mx-auto space-y-6 animate-fadeIn">
            
            <div className="inline-flex items-center space-x-2 bg-zinc-900 border border-zinc-800 px-3.5 py-1.5 rounded-full text-xs font-bold text-zinc-400">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Uncover Up to 40% AI Cost Reduction Immediately</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-zinc-100 leading-tight">
              Expose Hidden Waste in Your <span className="text-transparent bg-clip-text bg-linear-to-r from-amber-400 via-yellow-300 to-amber-500">AI Tech Stack</span>
            </h1>

            <p className="text-base md:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
              Stop over-allocating seats and paying standard retail prices. Run a deterministic mathematical audit to optimize license levels and slash up to 40% off your bills.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-zinc-500 font-semibold select-none">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-emerald-400" />
                <span>100% Unauthenticated & Secure</span>
              </div>
              <div className="flex items-center space-x-2">
                <Receipt className="h-4 w-4 text-amber-400" />
                <span>Verified Retail Vendor Models</span>
              </div>
            </div>

          </div>
        ) : null}

        {/* Global error handler */}
        {error && (
          <div className="max-w-3xl mx-auto w-full bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-center font-mono text-xs">
            ⚠️ {error}
          </div>
        )}

        {/* Core Wizard Form / Results views */}
        {!result ? (
          <FormWizard onSubmit={handleAuditSubmit} loading={loading} />
        ) : (
          <div className="space-y-12 animate-fadeIn">
            <AuditResults result={result} onReset={handleReset} />
            <ConversionFunnel 
              auditId={result.auditId} 
              totalMonthlySavings={result.totalMonthlySavings} 
              totalAnnualSavings={result.totalAnnualSavings} 
            />
          </div>
        )}

      </main>

      {/* Page Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-12 text-center text-xs text-zinc-600 font-semibold mt-auto select-none">
        <div className="max-w-6xl mx-auto px-6 space-y-4">
          <p>© 2026 Credex Inc. Secondary-market bulk infrastructure credits and developer cost-optimization.</p>
          <div className="flex justify-center space-x-6 text-zinc-500">
            <a href="https://credex.ai/credits" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">Credits Catalog</a>
            <span>•</span>
            <a href="https://credex.ai/privacy" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="https://credex.ai/terms" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
