'use client';

import React, { useState } from 'react';
import { Mail, ShieldCheck, Calendar, Bell, Sparkles, CheckCircle2 } from 'lucide-react';

interface ConversionFunnelProps {
  auditId: string;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
}

export default function ConversionFunnel({ auditId, totalMonthlySavings, totalAnnualSavings }: ConversionFunnelProps) {
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [botTrap, setBotTrap] = useState(''); // Honeypot parameter
  
  // Consume prop to prevent unused warning
  const annualSavedText = totalAnnualSavings > 0 ? `Target: $${totalAnnualSavings}/yr` : '';

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isHighYield = totalMonthlySavings > 500;
  const isLowYield = totalMonthlySavings < 100;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          auditId,
          email,
          companyName: companyName || undefined,
          role: role || undefined,
          bot_trap: botTrap || undefined
        })
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Failed to submit lead registration');
      }

      setSubmitted(true);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.';
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="w-full max-w-4xl mx-auto bg-zinc-900 border border-emerald-500/30 p-8 rounded-xl text-center space-y-4 glow-panel animate-fadeIn">
        <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h3 className="text-2xl font-bold text-zinc-100">Audit Report Dispatched Successfully!</h3>
        <p className="text-zinc-400 text-sm max-w-lg mx-auto">
          We have sent a copy of your optimization metrics, saving actions, and your private share URL link to <strong className="text-zinc-200">{email}</strong>.
        </p>

        {isHighYield && (
          <div className="pt-6 border-t border-zinc-800/80 max-w-xl mx-auto space-y-4">
            <h4 className="text-zinc-200 font-bold text-base flex items-center justify-center space-x-2">
              <Calendar className="h-4 w-4 text-amber-400" />
              <span>Book Your Infrastructure Consultation Slot</span>
            </h4>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Your waste exceeds $500/mo. To unlock exclusive discounted bulk secondary-market AI credits from Credex, pick a slot directly on our schedule.
            </p>
            <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-left">
                <span className="text-xs font-bold text-zinc-400 block">Chief Infrastructure Audit Architect</span>
                <span className="text-[10px] text-zinc-500 block">15 minutes • 1-on-1 Screen Share</span>
              </div>
              <a
                href="https://calendly.com/credex-audit/consultation"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-amber-400 hover:bg-amber-500 text-zinc-950 px-4 py-2 rounded font-bold text-xs transition-all active:scale-95 whitespace-nowrap block"
              >
                Schedule Direct Consultation
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      className={`w-full max-w-4xl mx-auto rounded-xl p-8 border ${
        isHighYield 
          ? 'bg-zinc-900 border-amber-400/40 shadow-lg shadow-amber-400/5' 
          : isLowYield 
            ? 'bg-zinc-950/40 border-zinc-850'
            : 'bg-zinc-900 border-zinc-800'
      }`}
    >
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Dynamic header details based on savings thresholds */}
        {isHighYield ? (
          <div className="space-y-2 text-center">
            <span className="inline-flex items-center space-x-1.5 bg-amber-400/10 text-amber-400 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded border border-amber-400/20">
              <Sparkles className="h-3 w-3" />
              <span>High Yield Savings Opportunity</span>
            </span>
            <h3 className="text-2xl font-black tracking-tight text-zinc-100">🔥 Get $1,000+ Credits & Consultation</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Your waste exceeds <strong className="text-amber-400">$500/mo</strong>. We&apos;ll direct-mail your report and unlock 1-on-1 consulting slots to consolidate your team licenses and secure discounted credits.
            </p>
          </div>
        ) : isLowYield ? (
          <div className="space-y-2 text-center">
            <span className="inline-flex items-center space-x-1.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded border border-emerald-500/20">
              <CheckCircle2 className="h-3 w-3" />
              <span>Spend Fully Optimized</span>
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-zinc-200">🙌 You&apos;re spending well.</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Your tech stack is highly efficient with under <strong className="text-zinc-200">$100/mo</strong> in waste. Receive a copy of your report or subscribe to new pricing updates below. {annualSavedText && <span className="sr-only">{annualSavedText}</span>}
            </p>
          </div>
        ) : (
          <div className="space-y-2 text-center">
            <span className="inline-flex items-center space-x-1.5 bg-zinc-800 text-zinc-400 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded border border-zinc-700/50">
              <Mail className="h-3 w-3" />
              <span>Optimization Report Ready</span>
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-zinc-100">📩 Secure Your Optimization Report</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Enter your email below to receive an itemized, tool-by-tool checklist, and a private unindexed share link straight to your inbox.
            </p>
          </div>
        )}

        {/* Lead Capture form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Honeypot anti-abuse element (strictly hidden) */}
          <input
            type="text"
            name="bot_trap"
            value={botTrap}
            onChange={(e) => setBotTrap(e.target.value)}
            style={{ display: 'none' }}
            tabIndex={-1}
            autoComplete="off"
            placeholder="Do not fill this"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Email (Required always) */}
            <div className="col-span-1 md:col-span-2 space-y-1">
              <label htmlFor="lead-email" className="text-xs font-bold text-zinc-400">Work Email Address</label>
              <input
                id="lead-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-sm transition-all"
              />
            </div>

            {/* Optional Metadata - Show only if NOT low yield to keep it simple for optimized users */}
            {!isLowYield && (
              <>
                <div className="col-span-1 space-y-1">
                  <label htmlFor="lead-company" className="text-xs font-bold text-zinc-400">Company Name (Optional)</label>
                  <input
                    id="lead-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Corp"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-4 text-zinc-100 placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-transparent text-xs transition-all"
                  />
                </div>
                <div className="col-span-1 space-y-1">
                  <label htmlFor="lead-role" className="text-xs font-bold text-zinc-400">Your Operational Role (Optional)</label>
                  <input
                    id="lead-role"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Engineering Manager"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-4 text-zinc-100 placeholder-zinc-665 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-transparent text-xs transition-all"
                  />
                </div>
              </>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-400 font-bold bg-red-400/5 border border-red-400/10 p-3 rounded-lg text-center font-mono">
              ⚠️ {error}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3.5 rounded-lg font-bold text-sm transition-all cursor-pointer active:scale-95 flex items-center justify-center space-x-2 shadow-lg ${
                isHighYield
                  ? 'bg-amber-400 hover:bg-amber-500 text-zinc-950 shadow-amber-500/10 hover:shadow-amber-500/20'
                  : isLowYield
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 shadow-zinc-800/10'
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-950 shadow-zinc-100/10'
              } ${submitting ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current"></div>
                  <span>Saving Inbound Lead...</span>
                </>
              ) : isHighYield ? (
                <>
                  <Calendar className="h-4 w-4" />
                  <span>Lock in Consultation & Email Report</span>
                </>
              ) : isLowYield ? (
                <>
                  <Bell className="h-4 w-4" />
                  <span>Notify Me of New Pricing Optimizations</span>
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" />
                  <span>Email Optimization Report & Secure Dashboard</span>
                </>
              )}
            </button>
          </div>
        </form>

        <p className="text-[10px] text-zinc-650 text-center leading-relaxed">
          🔒 We treat user security and privacy with absolute gravity. Your Work email will never be rented, sold, or shared publicly. You can opt-out at any time.
        </p>

      </div>
    </div>
  );
}
