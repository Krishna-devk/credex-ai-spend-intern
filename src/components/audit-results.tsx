'use client';

import React from 'react';
import { AuditResultResponse, RecommendationBlock } from '@/lib/types';
import { RefreshCw, ArrowDownRight, CheckCircle2, TrendingDown } from 'lucide-react';

interface AuditResultsProps {
  result: AuditResultResponse;
  onReset: () => void;
}

export default function AuditResults({ result, onReset }: AuditResultsProps) {
  const { totalMonthlySavings, totalAnnualSavings, recommendations, aiSummaryText } = result;

  // Filter recommendations to show optimized ones first, and maintain ones last
  const activeOptimizations = recommendations.filter(r => r.actionVector !== 'maintain');
  const optimizedTools = recommendations.filter(r => r.actionVector === 'maintain');

  const getVectorBadgeColor = (vector: RecommendationBlock['actionVector']) => {
    switch (vector) {
      case 'downgrade':
        return 'bg-amber-400/10 text-amber-400 border border-amber-400/20';
      case 'substitute':
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'arbitrage':
        return 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20';
      default:
        return 'bg-zinc-800 text-zinc-400 border border-zinc-700/50';
    }
  };

  const getVectorLabel = (vector: RecommendationBlock['actionVector']) => {
    switch (vector) {
      case 'downgrade':
        return 'Downgrade Plan';
      case 'substitute':
        return 'Eliminate Overlap';
      case 'arbitrage':
        return 'Credex Arbitrage';
      default:
        return 'Fully Optimized';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Header with Re-Audit Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-zinc-100">Spend Audit Report</h2>
          <p className="text-sm text-zinc-400">Tailored optimization strategy compiled by Credex</p>
        </div>
        <button
          onClick={onReset}
          className="flex items-center space-x-2 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 hover:border-zinc-750 text-zinc-300 hover:text-zinc-100 py-2.5 px-4 rounded-lg font-bold text-xs transition-all active:scale-95 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>New Audit</span>
        </button>
      </div>

      {/* Hero Metrics section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Monthly Savings Card */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl relative overflow-hidden flex flex-col justify-between glow-panel min-h-[140px] select-none">
          <div>
            <span className="text-xs uppercase font-extrabold text-zinc-500 tracking-wider">Estimated Monthly Savings</span>
            <div className="text-4xl md:text-5xl font-black text-emerald-400 mt-2 tracking-tight flex items-baseline">
              ${totalMonthlySavings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs text-zinc-500 font-normal ml-1">/mo</span>
            </div>
          </div>
          <div className="absolute right-4 bottom-4 text-emerald-500/10">
            <ArrowDownRight className="h-24 w-24 -mr-4 -mb-4" />
          </div>
        </div>

        {/* Annual Savings Card */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl relative overflow-hidden flex flex-col justify-between glow-panel min-h-[140px] select-none">
          <div>
            <span className="text-xs uppercase font-extrabold text-zinc-500 tracking-wider">Projected Annual Savings</span>
            <div className="text-4xl md:text-5xl font-black text-amber-400 mt-2 tracking-tight flex items-baseline">
              ${totalAnnualSavings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs text-zinc-500 font-normal ml-1">/yr</span>
            </div>
          </div>
          <div className="absolute right-4 bottom-4 text-amber-500/10">
            <TrendingDown className="h-24 w-24 -mr-4 -mb-4" />
          </div>
        </div>
      </div>

      {/* LLM Synthesis Report Card */}
      {aiSummaryText && (
        <div className="bg-zinc-950/60 border border-zinc-800/80 p-6 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-400"></div>
          <h3 className="text-xs font-extrabold text-amber-400 uppercase tracking-widest mb-3">Executive Summary (Gemini Generated)</h3>
          <p className="text-sm text-zinc-300 leading-relaxed font-medium">
            {aiSummaryText}
          </p>
        </div>
      )}

      {/* Itemized Recommendations List */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-zinc-200">Recommended Optimization Vectors</h3>
        
        {activeOptimizations.length === 0 ? (
          <div className="bg-zinc-950/40 border border-zinc-850 p-8 rounded-xl text-center space-y-3">
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
            <h4 className="text-zinc-200 font-bold">Your Stack is Fully Optimized!</h4>
            <p className="text-zinc-400 text-xs max-w-sm mx-auto">
              Our Spend Engine analyzed all your AI subscriptions and didn&apos;t spot any license over-billing or tool redundancies. Excellent job!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {activeOptimizations.map(rec => {
              const toolLabel = rec.toolName
                .replace('_api', ' API')
                .replace('github_', 'GitHub ')
                .replace('chatgpt', 'ChatGPT')
                .replace('claude', 'Claude')
                .replace('cursor', 'Cursor')
                .replace('gemini', 'Gemini')
                .replace('windsurf', 'Windsurf')
                .replace('v0', 'v0');

              return (
                <div
                  key={rec.toolName}
                  className="bg-zinc-900/80 border border-zinc-800/80 p-5 rounded-lg flex flex-col justify-between transition-all hover:border-zinc-700/80 space-y-4"
                >
                  {/* Top: Tool details & badge */}
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-zinc-100 text-lg">{toolLabel}</h4>
                      <div className="flex items-center space-x-3 text-xs text-zinc-500 mt-1 font-semibold">
                        <span>Current spend: <strong className="text-zinc-400">${rec.currentSpend}/mo</strong></span>
                        <span>•</span>
                        <span>Recommended spend: <strong className="text-emerald-400">${rec.recommendedSpend}/mo</strong></span>
                      </div>
                    </div>
                    <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded ${getVectorBadgeColor(rec.actionVector)}`}>
                      {getVectorLabel(rec.actionVector)}
                    </span>
                  </div>

                  {/* Middle: Reasoning proof sentence */}
                  <div className="bg-zinc-950/40 border border-zinc-850/60 p-3 rounded text-zinc-300 text-xs leading-relaxed font-mono">
                    {rec.defensibleReasoning}
                  </div>

                  {/* Bottom: Item savings */}
                  <div className="flex justify-end pt-2 border-t border-zinc-800/40">
                    <span className="text-xs text-zinc-500 font-semibold mr-2 flex items-center">Savings generated:</span>
                    <strong className="text-emerald-400 text-base font-extrabold">
                      +${rec.calculatedMonthlySavings.toFixed(2)}/mo
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Fully Optimized Stack elements (Maintained tools list) */}
        {optimizedTools.length > 0 && (
          <div className="pt-4">
            <h4 className="text-xs uppercase font-extrabold tracking-wider text-zinc-500 mb-3">Maintain Subscription</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {optimizedTools.map(rec => {
                const toolLabel = rec.toolName
                  .replace('_api', ' API')
                  .replace('github_', 'GitHub ')
                  .replace('chatgpt', 'ChatGPT')
                  .replace('claude', 'Claude')
                  .replace('cursor', 'Cursor')
                  .replace('gemini', 'Gemini')
                  .replace('windsurf', 'Windsurf')
                  .replace('v0', 'v0');

                return (
                  <div
                    key={rec.toolName}
                    className="bg-zinc-950/30 border border-zinc-850/50 p-4 rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-zinc-300 text-sm">{toolLabel}</span>
                      <span className="text-xs text-zinc-500 block mt-0.5 font-medium">Fully optimized at ${rec.currentSpend}/mo</span>
                    </div>
                    <span className="text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/50">
                      Optimized
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
