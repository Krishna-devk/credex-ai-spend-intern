'use client';

import React, { useState, useEffect } from 'react';
import { AuditPayload, ToolInputEntry, PrimaryUseCase } from '@/lib/types';
import { Minus, Plus } from 'lucide-react';

interface FormWizardProps {
  onSubmit: (payload: AuditPayload) => Promise<void>;
  loading: boolean;
}

// Available options for tiers updated according to latest vendor official pricing
const TOOL_TIERS: Record<string, { label: string; value: string; defaultCost: number }[]> = {
  cursor: [
    { label: 'Hobby (Free)', value: 'hobby', defaultCost: 0 },
    { label: 'Pro ($20/seat)', value: 'pro', defaultCost: 20 },
    { label: 'Business ($40/seat)', value: 'business', defaultCost: 40 },
    { label: 'Enterprise ($100/seat est.)', value: 'enterprise', defaultCost: 100 }
  ],
  github_copilot: [
    { label: 'Individual ($10/seat)', value: 'individual', defaultCost: 10 },
    { label: 'Business ($19/seat)', value: 'business', defaultCost: 19 },
    { label: 'Enterprise ($39/seat)', value: 'enterprise', defaultCost: 39 }
  ],
  claude: [
    { label: 'Free Tier', value: 'free', defaultCost: 0 },
    { label: 'Pro ($20/seat)', value: 'pro', defaultCost: 20 },
    { label: 'Max ($100/seat)', value: 'max', defaultCost: 100 },
    { label: 'Team ($30/seat, min 5)', value: 'team', defaultCost: 30 },
    { label: 'Enterprise ($75/seat est.)', value: 'enterprise', defaultCost: 75 },
    { label: 'API Direct (Pay-as-you-go)', value: 'api_direct', defaultCost: 0 }
  ],
  chatgpt: [
    { label: 'Plus ($20/seat)', value: 'plus', defaultCost: 20 },
    { label: 'Team ($30/seat, min 2)', value: 'team', defaultCost: 30 },
    { label: 'Enterprise ($60/seat)', value: 'enterprise', defaultCost: 60 },
    { label: 'API Direct (Pay-as-you-go)', value: 'api_direct', defaultCost: 0 }
  ],
  anthropic_api: [
    { label: 'API Direct (Pay-as-you-go)', value: 'api_direct', defaultCost: 0 }
  ],
  openai_api: [
    { label: 'API Direct (Pay-as-you-go)', value: 'api_direct', defaultCost: 0 }
  ],
  gemini: [
    { label: 'Pro ($20/seat)', value: 'pro', defaultCost: 20 },
    { label: 'Ultra ($30/seat)', value: 'ultra', defaultCost: 30 },
    { label: 'API (Pay-as-you-go)', value: 'api', defaultCost: 0 }
  ],
  windsurf: [
    { label: 'Free Tier', value: 'free', defaultCost: 0 },
    { label: 'Pro ($15/seat)', value: 'pro', defaultCost: 15 },
    { label: 'Enterprise ($200/seat)', value: 'enterprise', defaultCost: 200 }
  ],
  v0: [
    { label: 'Free Tier', value: 'free', defaultCost: 0 },
    { label: 'Team ($20/seat)', value: 'team', defaultCost: 20 },
    { label: 'Enterprise ($100/seat)', value: 'enterprise', defaultCost: 100 }
  ],
};

const DEFAULT_STATE: AuditPayload = {
  teamSize: 5,
  primaryUseCase: 'coding',
  tools: []
};

const STORAGE_KEY = 'creded_ai_spend_state';

export default function FormWizard({ onSubmit, loading }: FormWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [teamSize, setTeamSize] = useState<number>(DEFAULT_STATE.teamSize);
  const [primaryUseCase, setPrimaryUseCase] = useState<PrimaryUseCase>(DEFAULT_STATE.primaryUseCase);
  const [activeTools, setActiveTools] = useState<Record<string, { active: boolean; planTier: string; monthlySpend: number; seatCount: number }>>({
    cursor: { active: false, planTier: 'pro', monthlySpend: 0, seatCount: 1 },
    github_copilot: { active: false, planTier: 'business', monthlySpend: 0, seatCount: 1 },
    claude: { active: false, planTier: 'pro', monthlySpend: 0, seatCount: 1 },
    chatgpt: { active: false, planTier: 'plus', monthlySpend: 0, seatCount: 1 },
    anthropic_api: { active: false, planTier: 'api_direct', monthlySpend: 0, seatCount: 0 },
    openai_api: { active: false, planTier: 'api_direct', monthlySpend: 0, seatCount: 0 },
    gemini: { active: false, planTier: 'pro', monthlySpend: 0, seatCount: 1 },
    windsurf: { active: false, planTier: 'pro', monthlySpend: 0, seatCount: 1 },
    v0: { active: false, planTier: 'team', monthlySpend: 0, seatCount: 1 },
  });

  const [formLoaded, setFormLoaded] = useState(false);

  // 1. CP1 State Hydration Round-Trip Invariant: Load state on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as AuditPayload;
        
        // Defer state updates asynchronously to avoid synchronous renders warnings
        setTimeout(() => {
          if (parsed.teamSize) setTeamSize(parsed.teamSize);
          if (parsed.primaryUseCase) setPrimaryUseCase(parsed.primaryUseCase);
          
          // Hydrate tools dictionary
          const updatedTools = { ...activeTools };
          // Reset active flags
          Object.keys(updatedTools).forEach(k => {
            updatedTools[k].active = false;
          });

          if (Array.isArray(parsed.tools)) {
            parsed.tools.forEach(tool => {
              const name = tool.toolName.toLowerCase();
              if (updatedTools[name]) {
                updatedTools[name] = {
                  active: true,
                  planTier: tool.planTier,
                  monthlySpend: tool.monthlySpend,
                  seatCount: tool.seatCount
                };
              }
            });
          }
          setActiveTools(updatedTools);
          setFormLoaded(true);
        }, 0);
        return;
      }
    } catch (e) {
      console.error('Failed to parse cached local storage state:', e);
    }
    setTimeout(() => {
      setFormLoaded(true);
    }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. CP1 State Hydration Round-Trip Invariant: Serialize to local storage on state adjustment
  useEffect(() => {
    if (!formLoaded) return;
    
    const toolInputs: ToolInputEntry[] = Object.entries(activeTools)
      .filter(([, value]) => value.active)
      .map(([key, value]) => ({
        toolName: key,
        planTier: value.planTier,
        monthlySpend: value.monthlySpend,
        seatCount: value.seatCount
      }));

    const payload: AuditPayload = {
      teamSize,
      primaryUseCase,
      tools: toolInputs
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error('Failed to cache state to local storage:', e);
    }
  }, [teamSize, primaryUseCase, activeTools, formLoaded]);

  // Utility to handle changes
  const handleToolToggle = (toolName: string) => {
    setActiveTools(prev => {
      const isCurrentlyActive = prev[toolName].active;
      const current = prev[toolName];
      const tierObj = TOOL_TIERS[toolName]?.[0];
      
      let initialSpend = 0;
      let initialSeats = toolName.endsWith('_api') ? 0 : 1;
      
      if (!isCurrentlyActive && tierObj) {
        if (toolName === 'claude' && current.planTier === 'team') {
          initialSeats = 5; // Min seats
          initialSpend = 150;
        } else if (toolName === 'chatgpt' && current.planTier === 'team') {
          initialSeats = 2; // Min seats
          initialSpend = 60;
        } else {
          initialSpend = initialSeats * (tierObj.defaultCost || 0);
        }
      }

      return {
        ...prev,
        [toolName]: {
          ...current,
          active: !isCurrentlyActive,
          monthlySpend: initialSpend,
          seatCount: initialSeats
        }
      };
    });
  };

  const handleTierChange = (toolName: string, tierValue: string) => {
    setActiveTools(prev => {
      const current = prev[toolName];
      const tierList = TOOL_TIERS[toolName] || [];
      const selected = tierList.find(t => t.value === tierValue);
      const costPerSeat = selected ? selected.defaultCost : 0;
      
      let updatedSeats = current.seatCount;
      // Handle minimum seat limits
      if (toolName === 'claude' && tierValue === 'team' && updatedSeats < 5) {
        updatedSeats = 5;
      }
      if (toolName === 'chatgpt' && tierValue === 'team' && updatedSeats < 2) {
        updatedSeats = 2;
      }

      // Calculate spend
      let updatedSpend = updatedSeats * costPerSeat;
      // Handle minimum team tier flat rates
      if (toolName === 'claude' && tierValue === 'team') {
        updatedSpend = Math.max(150, updatedSeats * 30);
      }
      if (toolName === 'chatgpt' && tierValue === 'team') {
        updatedSpend = Math.max(60, updatedSeats * 30);
      }

      return {
        ...prev,
        [toolName]: {
          ...current,
          planTier: tierValue,
          seatCount: updatedSeats,
          monthlySpend: updatedSpend
        }
      };
    });
  };

  const handleSeatChange = (toolName: string, seats: number) => {
    setActiveTools(prev => {
      const current = prev[toolName];
      const tierList = TOOL_TIERS[toolName] || [];
      const selected = tierList.find(t => t.value === current.planTier);
      const costPerSeat = selected ? selected.defaultCost : 0;

      let verifiedSeats = seats < 0 ? 0 : seats;
      if (toolName === 'claude' && current.planTier === 'team' && verifiedSeats < 5) {
        verifiedSeats = 5;
      }
      if (toolName === 'chatgpt' && current.planTier === 'team' && verifiedSeats < 2) {
        verifiedSeats = 2;
      }

      let updatedSpend = verifiedSeats * costPerSeat;
      if (toolName === 'claude' && current.planTier === 'team') {
        updatedSpend = Math.max(150, verifiedSeats * 30);
      }
      if (toolName === 'chatgpt' && current.planTier === 'team') {
        updatedSpend = Math.max(60, verifiedSeats * 30);
      }

      return {
        ...prev,
        [toolName]: {
          ...current,
          seatCount: verifiedSeats,
          monthlySpend: updatedSpend
        }
      };
    });
  };

  const handleSpendChange = (toolName: string, spend: number) => {
    setActiveTools(prev => ({
      ...prev,
      [toolName]: {
        ...prev[toolName],
        monthlySpend: spend < 0 ? 0 : spend
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const toolInputs: ToolInputEntry[] = Object.entries(activeTools)
      .filter(([, value]) => value.active)
      .map(([key, value]) => ({
        toolName: key,
        planTier: value.planTier,
        monthlySpend: value.monthlySpend,
        seatCount: value.seatCount
      }));

    await onSubmit({
      teamSize,
      primaryUseCase,
      tools: toolInputs
    });
  };

  if (!formLoaded) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-400"></div>
        <p className="text-zinc-400 text-sm mt-4">Hydrating workspace footprint...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto space-y-8 bg-zinc-900 border border-zinc-800 p-8 rounded-xl glow-panel">
      
      {/* Step Indicators */}
      <div className="flex justify-between items-center pb-6 border-b border-zinc-800">
        <div className="flex items-center space-x-2">
          <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${step === 1 ? 'bg-amber-400 text-zinc-950' : 'bg-zinc-800 text-zinc-400'}`}>1</div>
          <span className={`text-sm font-semibold ${step === 1 ? 'text-amber-400' : 'text-zinc-400'}`}>Global Team Metrics</span>
        </div>
        <div className="h-px bg-zinc-800 flex-1 mx-4"></div>
        <div className="flex items-center space-x-2">
          <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${step === 2 ? 'bg-amber-400 text-zinc-950' : 'bg-zinc-800 text-zinc-400'}`}>2</div>
          <span className={`text-sm font-semibold ${step === 2 ? 'text-amber-400' : 'text-zinc-400'}`}>SaaS Tech Stack</span>
        </div>
      </div>

      {/* Step 1: Global Context */}
      {step === 1 && (
        <div className="space-y-6 animate-fadeIn">
          <h2 className="text-2xl font-bold text-zinc-100">Tell us about your team size</h2>
          <p className="text-zinc-400 text-sm">
            We use these metrics to spot enterprise plan over-billing and recommend optimal pricing bounds.
          </p>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label htmlFor="team-size-input" className="text-sm font-medium text-zinc-300">Engineering Team Size</label>
              <span className="text-lg font-bold text-amber-400">{teamSize} {teamSize === 1 ? 'member' : 'members'}</span>
            </div>
            <input
              id="team-size-input"
              type="range"
              min="1"
              max="150"
              value={teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value))}
              className="w-full accent-amber-400 h-2 bg-zinc-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-xs text-zinc-500">
              <span>1 Engineer</span>
              <span>150+ Engineers</span>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="primary-usecase-select" className="text-sm font-medium text-zinc-300 block">Primary Operational Use Case</label>
            <select
              id="primary-usecase-select"
              value={primaryUseCase}
              onChange={(e) => setPrimaryUseCase(e.target.value as PrimaryUseCase)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-sm transition-all"
            >
              <option value="coding">Coding & Software Engineering (Cursor, Copilot, API intensive)</option>
              <option value="writing">Content Writing & Legal Scoping (Claude Pro, ChatGPT focus)</option>
              <option value="data">Data Science & Quant Modeling (OpenAI Direct API, ChatGPT Team)</option>
              <option value="research">Academic & Market Research (Sporadic research API queries)</option>
              <option value="mixed">Mixed Operations (Evenly distributed workload)</option>
            </select>
          </div>

          <div className="pt-6 flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="bg-amber-400 hover:bg-amber-500 text-zinc-950 px-6 py-3 rounded-lg font-bold text-sm transition-all cursor-pointer shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 active:scale-95"
            >
              Select Active Tools →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Tech Stack selection */}
      {step === 2 && (
        <div className="space-y-6 animate-fadeIn">
          <h2 className="text-2xl font-bold text-zinc-100">Select the active AI tools you pay for</h2>
          <p className="text-zinc-400 text-sm">
            Toggle tools and adjust billing details. We auto-calculate spend based on seat costs, but you can override numbers manually.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.keys(TOOL_TIERS).map(name => {
              const info = activeTools[name];
              const isApi = name.endsWith('_api') || info.planTier === 'api_direct' || info.planTier === 'api';
              
              const getToolLabel = (n: string) => {
                if (n === 'cursor') return 'Cursor';
                if (n === 'github_copilot') return 'GitHub Copilot';
                if (n === 'claude') return 'Claude';
                if (n === 'chatgpt') return 'ChatGPT';
                if (n === 'anthropic_api') return 'Anthropic API direct';
                if (n === 'openai_api') return 'OpenAI API direct';
                if (n === 'gemini') return 'Gemini';
                if (n === 'windsurf') return 'Windsurf';
                if (n === 'v0') return 'v0';
                return n;
              };
              const toolLabel = getToolLabel(name);

              return (
                <div
                  key={name}
                  className={`border p-5 rounded-lg transition-all ${
                    info.active 
                      ? 'bg-zinc-900 border-amber-400 shadow-md shadow-amber-400/5' 
                      : 'bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700/80'
                  }`}
                >
                  {/* Tool Head */}
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center space-x-3">
                      <input
                        id={`toggle-${name}`}
                        type="checkbox"
                        checked={info.active}
                        onChange={() => handleToolToggle(name)}
                        className="h-4 w-4 rounded border-zinc-700 text-amber-500 focus:ring-amber-500 accent-amber-400 cursor-pointer"
                      />
                      <label htmlFor={`toggle-${name}`} className="font-bold text-zinc-100 cursor-pointer select-none text-base">
                        {toolLabel}
                      </label>
                    </div>
                    {info.active && (
                      <span className="text-xs bg-amber-400/10 text-amber-400 px-2 py-0.5 rounded border border-amber-400/20 font-mono">
                        Active
                      </span>
                    )}
                  </div>

                  {/* Active options */}
                  {info.active && (
                    <div className="mt-4 pt-4 border-t border-zinc-800/60 space-y-4 animate-slideDown">
                      {/* Plan tier dropdown */}
                      {TOOL_TIERS[name].length > 1 && (
                        <div className="space-y-1">
                          <label htmlFor={`tier-${name}`} className="text-xs font-semibold text-zinc-400">Subscription Tier</label>
                          <select
                            id={`tier-${name}`}
                            value={info.planTier}
                            onChange={(e) => handleTierChange(name, e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-md py-2 px-3 text-zinc-200 focus:outline-none focus:ring-1 focus:ring-amber-400 text-xs transition-all"
                          >
                            {TOOL_TIERS[name].map(t => (
                              <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3 select-none">
                        {/* Seats slider / number */}
                        {!isApi ? (
                          <div className="space-y-1">
                            <label htmlFor={`seats-${name}`} className="text-xs font-semibold text-zinc-400">Allocated Seats</label>
                            <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-md overflow-hidden focus-within:ring-1 focus-within:ring-amber-400 focus-within:border-amber-400 transition-all">
                              <button
                                type="button"
                                onClick={() => handleSeatChange(name, info.seatCount - 1)}
                                className="px-3 py-2 text-zinc-400 hover:text-amber-400 hover:bg-zinc-900/60 transition-colors cursor-pointer select-none active:scale-90"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <input
                                id={`seats-${name}`}
                                type="number"
                                min={name === 'claude' && info.planTier === 'team' ? 5 : name === 'chatgpt' && info.planTier === 'team' ? 2 : 1}
                                max="1000"
                                value={info.seatCount}
                                onChange={(e) => handleSeatChange(name, Number(e.target.value))}
                                className="w-full bg-transparent border-none text-zinc-100 focus:outline-none text-xs text-center font-bold py-2 px-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSeatChange(name, info.seatCount + 1)}
                                className="px-3 py-2 text-zinc-400 hover:text-amber-400 hover:bg-zinc-900/60 transition-colors cursor-pointer select-none active:scale-90"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="col-span-1"></div>
                        )}

                        {/* Monthly Spend input */}
                        <div className="space-y-1">
                          <label htmlFor={`spend-${name}`} className="text-xs font-semibold text-zinc-400">Monthly Cost ($)</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2 text-zinc-500 text-xs">$</span>
                            <input
                              id={`spend-${name}`}
                              type="number"
                              min="0"
                              max="100000"
                              value={info.monthlySpend}
                              onChange={(e) => handleSpendChange(name, Number(e.target.value))}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-md py-2 pl-6 pr-3 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-amber-400 text-xs font-bold [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="pt-6 flex justify-between border-t border-zinc-800/80">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-5 py-3 rounded-lg font-bold text-sm transition-all cursor-pointer active:scale-95"
            >
              ← Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`bg-amber-400 hover:bg-amber-500 text-zinc-950 px-8 py-3 rounded-lg font-bold text-sm transition-all shadow-lg cursor-pointer shadow-amber-500/10 hover:shadow-amber-500/20 active:scale-95 flex items-center space-x-2 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-zinc-950"></div>
                  <span>Running Audit...</span>
                </>
              ) : (
                <span>Run spend Audit →</span>
              )}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
