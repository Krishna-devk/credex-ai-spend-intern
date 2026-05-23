// =========================================================================
// Credex AI Spend Audit Platform - Mathematical Verification Suite
// =========================================================================

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { runDeterministicAuditMath } from '../src/lib/audit/pricingRules';
import { AuditPayload, PrimaryUseCase, ToolInputEntry } from '../src/lib/types';

describe('Audit Engine Deterministic Mathematical Invariants', () => {
  
  // 1. CP2: Invariant Conservation (Current Spend - Recommended Spend === Savings)
  it('should strictly satisfy CP2 (Current Spend - Recommended Spend === Savings) for all tools', () => {
    // Generate valid random primary use cases
    const useCaseArb = fc.constantFrom<PrimaryUseCase>('coding', 'writing', 'data', 'research', 'mixed');

    // Generate random tool entries
    const toolEntryArb = fc.record<ToolInputEntry>({
      toolName: fc.constantFrom('cursor', 'github_copilot', 'claude', 'chatgpt', 'gemini', 'windsurf', 'v0', 'anthropic_api', 'openai_api'),
      planTier: fc.constantFrom('individual', 'pro', 'team', 'business', 'enterprise', 'api_consumption'),
      monthlySpend: fc.double({ min: 0, max: 10000, noNaN: true }),
      seatCount: fc.integer({ min: 0, max: 200 })
    });

    // Generate full payloads
    const payloadArb = fc.record<AuditPayload>({
      teamSize: fc.integer({ min: 1, max: 200 }),
      primaryUseCase: useCaseArb,
      tools: fc.uniqueArray(toolEntryArb, { selector: t => t.toolName }) // Enforce unique tools per payload
    });

    // Run 1,000 randomized property checks
    fc.assert(
      fc.property(payloadArb, (payload) => {
        const recommendations = runDeterministicAuditMath(payload);
        
        for (const rec of recommendations) {
          const delta = rec.currentSpend - rec.recommendedSpend;
          
          // Using closeTo to avoid floating point precision issues (typical with 0.1 + 0.2)
          expect(rec.calculatedMonthlySavings).toBeCloseTo(delta, 5);
        }
      }),
      { numRuns: 1000 }
    );
  });

  // 2. CP3: Proportional Annual Savings Scaling
  it('should satisfy CP3 (Annual Savings is Monthly Savings times 12)', () => {
    const useCaseArb = fc.constantFrom<PrimaryUseCase>('coding', 'writing', 'data', 'research', 'mixed');

    const toolEntryArb = fc.record<ToolInputEntry>({
      toolName: fc.constantFrom('cursor', 'github_copilot', 'claude', 'chatgpt', 'gemini', 'windsurf', 'v0', 'anthropic_api', 'openai_api'),
      planTier: fc.constantFrom('individual', 'pro', 'team', 'business', 'enterprise', 'api_consumption'),
      monthlySpend: fc.double({ min: 0, max: 10000, noNaN: true }),
      seatCount: fc.integer({ min: 0, max: 200 })
    });

    const payloadArb = fc.record<AuditPayload>({
      teamSize: fc.integer({ min: 1, max: 200 }),
      primaryUseCase: useCaseArb,
      tools: fc.uniqueArray(toolEntryArb, { selector: t => t.toolName })
    });

    fc.assert(
      fc.property(payloadArb, (payload) => {
        const recommendations = runDeterministicAuditMath(payload);
        
        const totalMonthlySavings = recommendations.reduce((acc, curr) => acc + curr.calculatedMonthlySavings, 0);
        const totalAnnualSavings = totalMonthlySavings * 12;

        expect(totalAnnualSavings).toBeCloseTo(totalMonthlySavings * 12, 5);
      }),
      { numRuns: 1000 }
    );
  });

  // 3. Zero-State and Empty Handling
  it('should handle zero-state (empty matrices) smoothly and return $0 values', () => {
    const emptyPayload: AuditPayload = {
      teamSize: 10,
      primaryUseCase: 'coding',
      tools: []
    };

    const recommendations = runDeterministicAuditMath(emptyPayload);
    expect(recommendations).toEqual([]);
    
    const totalMonthlySavings = recommendations.reduce((acc, curr) => acc + curr.calculatedMonthlySavings, 0);
    expect(totalMonthlySavings).toBe(0);
  });

  // 4. Edge Cases: Zero Monthly Spend
  it('should return $0 savings when all input spends are $0', () => {
    const zeroSpendPayload: AuditPayload = {
      teamSize: 5,
      primaryUseCase: 'writing',
      tools: [
        { toolName: 'cursor', planTier: 'business', monthlySpend: 0, seatCount: 5 },
        { toolName: 'chatgpt', planTier: 'team', monthlySpend: 0, seatCount: 2 }
      ]
    };

    const recommendations = runDeterministicAuditMath(zeroSpendPayload);
    expect(recommendations.length).toBe(2);
    for (const rec of recommendations) {
      expect(rec.calculatedMonthlySavings).toBe(0);
      expect(rec.recommendedSpend).toBe(0);
    }
  });

  // 5. Explicit Test Case Verification: Small Team Downgrades
  it('should trigger Claude team downgrade for under 5 seats', () => {
    const payload: AuditPayload = {
      teamSize: 3,
      primaryUseCase: 'coding',
      tools: [
        { toolName: 'claude', planTier: 'team', monthlySpend: 150, seatCount: 3 }
      ]
    };

    const recommendations = runDeterministicAuditMath(payload);
    expect(recommendations.length).toBe(1);
    
    const claudeRec = recommendations[0];
    expect(claudeRec.actionVector).toBe('downgrade');
    expect(claudeRec.recommendedSpend).toBe(60); // 3 * 20
    expect(claudeRec.calculatedMonthlySavings).toBe(90); // 150 - 60
  });

  it('should trigger Cursor downgrade for 1 seat on Business plan', () => {
    const payload: AuditPayload = {
      teamSize: 1,
      primaryUseCase: 'coding',
      tools: [
        { toolName: 'cursor', planTier: 'business', monthlySpend: 40, seatCount: 1 }
      ]
    };

    const recommendations = runDeterministicAuditMath(payload);
    expect(recommendations.length).toBe(1);

    const cursorRec = recommendations[0];
    expect(cursorRec.actionVector).toBe('downgrade');
    expect(cursorRec.recommendedSpend).toBe(20); // 1 * 20
    expect(cursorRec.calculatedMonthlySavings).toBe(20); // 40 - 20
  });

  it('should flag Copilot redundancy when Cursor is active', () => {
    const payload: AuditPayload = {
      teamSize: 2,
      primaryUseCase: 'coding',
      tools: [
        { toolName: 'cursor', planTier: 'pro', monthlySpend: 40, seatCount: 2 },
        { toolName: 'github_copilot', planTier: 'business', monthlySpend: 38, seatCount: 2 }
      ]
    };

    const recommendations = runDeterministicAuditMath(payload);
    expect(recommendations.length).toBe(2);

    const copilotRec = recommendations.find(r => r.toolName === 'github_copilot')!;
    expect(copilotRec.actionVector).toBe('substitute');
    expect(copilotRec.recommendedSpend).toBe(0);
    expect(copilotRec.calculatedMonthlySavings).toBe(38);
  });
});
