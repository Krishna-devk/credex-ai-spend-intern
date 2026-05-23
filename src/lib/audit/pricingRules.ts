// =========================================================================
// Credex AI Spend Audit Platform - Deterministic Pricing Rules
// =========================================================================

import { AuditPayload, ToolInputEntry, RecommendationBlock } from '../types';

/**
 * Executes a pure, stateless mathematical optimization routine on tool inputs.
 * Upholds CP2 (Current Spend - Recommended Spend === Savings).
 */
export function runDeterministicAuditMath(payload: AuditPayload): RecommendationBlock[] {
  const { tools, teamSize, primaryUseCase } = payload;
  if (!tools || tools.length === 0) {
    return [];
  }

  // Create a map for easy lookup
  const toolMap = new Map<string, ToolInputEntry>();
  for (const t of tools) {
    toolMap.set(t.toolName.toLowerCase(), t);
  }

  const recommendations: RecommendationBlock[] = [];

  // Track tools that are substituted/cancelled entirely to avoid double optimizing them
  const substitutedTools = new Set<string>();

  // Determine substitutions (redundancies) first
  
  // 1. Redundant Coding Assistants (Cursor + Copilot) -> Cancel Copilot
  const hasCursor = toolMap.has('cursor');
  const hasCopilot = toolMap.has('github_copilot');
  if (hasCursor && hasCopilot) {
    const copilot = toolMap.get('github_copilot')!;
    if (copilot.monthlySpend > 0) {
      substitutedTools.add('github_copilot');
      recommendations.push({
        toolName: copilot.toolName,
        currentSpend: copilot.monthlySpend,
        recommendedSpend: 0,
        calculatedMonthlySavings: copilot.monthlySpend,
        actionVector: 'substitute',
        defensibleReasoning: `Cancel redundant GitHub Copilot seats as Cursor Pro provides full editor-integrated autocomplete, saving $${copilot.monthlySpend.toFixed(2)}/mo.`
      });
    }
  }

  // 2. Redundant Writing Assistants (Claude + ChatGPT) -> Cancel ChatGPT under coding/writing use cases
  const hasClaude = toolMap.has('claude');
  const hasChatGPT = toolMap.has('chatgpt');
  if (hasClaude && hasChatGPT && (primaryUseCase === 'coding' || primaryUseCase === 'writing')) {
    const chatgpt = toolMap.get('chatgpt')!;
    if (chatgpt.monthlySpend > 0) {
      substitutedTools.add('chatgpt');
      recommendations.push({
        toolName: chatgpt.toolName,
        currentSpend: chatgpt.monthlySpend,
        recommendedSpend: 0,
        calculatedMonthlySavings: chatgpt.monthlySpend,
        actionVector: 'substitute',
        defensibleReasoning: `Consolidate ChatGPT seats into Claude Pro based on your primary ${primaryUseCase} focus, saving $${chatgpt.monthlySpend.toFixed(2)}/mo.`
      });
    }
  }

  // 3. Redundant IDEs (Windsurf/v0 + Cursor) -> Cancel Windsurf/v0
  const hasWindsurf = toolMap.has('windsurf');
  if (hasCursor && hasWindsurf) {
    const windsurf = toolMap.get('windsurf')!;
    if (windsurf.monthlySpend > 0) {
      substitutedTools.add('windsurf');
      recommendations.push({
        toolName: windsurf.toolName,
        currentSpend: windsurf.monthlySpend,
        recommendedSpend: 0,
        calculatedMonthlySavings: windsurf.monthlySpend,
        actionVector: 'substitute',
        defensibleReasoning: `Consolidate redundant Windsurf seats into your existing Cursor editor subscription, saving $${windsurf.monthlySpend.toFixed(2)}/mo by avoiding overlapping tool spend.`
      });
    }
  }

  const hasV0 = toolMap.has('v0');
  if (hasCursor && hasV0 && primaryUseCase === 'coding') {
    const v0 = toolMap.get('v0')!;
    if (v0.monthlySpend > 0) {
      substitutedTools.add('v0');
      recommendations.push({
        toolName: v0.toolName,
        currentSpend: v0.monthlySpend,
        recommendedSpend: 0,
        calculatedMonthlySavings: v0.monthlySpend,
        actionVector: 'substitute',
        defensibleReasoning: `Consolidate redundant v0 seats into your existing Cursor editor subscription, saving $${v0.monthlySpend.toFixed(2)}/mo by avoiding overlapping tool spend.`
      });
    }
  }

  // Now process every tool for downgrades, arbitrage, or maintenance
  for (const tool of tools) {
    const name = tool.toolName.toLowerCase();
    
    // If this tool was already fully cancelled via substitution, skip processing
    if (substitutedTools.has(name)) {
      continue;
    }

    if (tool.monthlySpend <= 0) {
      recommendations.push({
        toolName: tool.toolName,
        currentSpend: tool.monthlySpend,
        recommendedSpend: 0,
        calculatedMonthlySavings: 0,
        actionVector: 'maintain',
        defensibleReasoning: `No active spend recorded for ${tool.toolName}.`
      });
      continue;
    }

    // A. Arbitrage Surfacing (Raw API Direct tiers of any vendor or Direct API Tools)
    const isApi = name === 'anthropic_api' || 
                  name === 'openai_api' || 
                  tool.planTier === 'api_direct' || 
                  tool.planTier === 'api';

    if (isApi) {
      const savings = tool.monthlySpend * 0.20;
      const recSpend = tool.monthlySpend * 0.80;
      const toolLabel = name === 'openai_api' ? 'OpenAI API direct' : 
                        name === 'anthropic_api' ? 'Anthropic API direct' : 
                        tool.toolName + ' API';
      recommendations.push({
        toolName: tool.toolName,
        currentSpend: tool.monthlySpend,
        recommendedSpend: recSpend,
        calculatedMonthlySavings: savings,
        actionVector: 'arbitrage',
        defensibleReasoning: `Arbitrage raw ${toolLabel} consumption cost by utilizing secondary-market Credex infrastructure credits, securing a 20% flat discount and saving $${savings.toFixed(2)}/mo.`
      });
      continue;
    }

    // Generic Seat Rationalization: Check if allocated seats exceed total engineering team size
    if (tool.seatCount > teamSize && tool.seatCount > 0) {
      const tierObj = getTierCost(name, tool.planTier);
      const costPerSeat = tierObj.cost;
      
      // Let's optimize by reducing seat count to match team size
      let rationalizedSeats = teamSize;
      
      // Enforce minimum seats for Team plans
      if (name === 'claude' && tool.planTier === 'team') {
        rationalizedSeats = Math.max(5, teamSize);
      }
      if (name === 'chatgpt' && tool.planTier === 'team') {
        rationalizedSeats = Math.max(2, teamSize);
      }

      if (tool.seatCount > rationalizedSeats) {
        let recSpend = rationalizedSeats * costPerSeat;
        if (name === 'claude' && tool.planTier === 'team') {
          recSpend = Math.max(150, rationalizedSeats * 30);
        }
        if (name === 'chatgpt' && tool.planTier === 'team') {
          recSpend = Math.max(60, rationalizedSeats * 30);
        }

        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Reduce seat count for ${tool.toolName} from ${tool.seatCount} to ${rationalizedSeats} to match your actual engineering team size of ${teamSize}, saving $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      }
    }

    // B. License Downgrades & Vendor Specific Checks
    if (name === 'cursor') {
      const tier = tool.planTier.toLowerCase();
      if (tier === 'business' && tool.seatCount <= 3) {
        const recSpend = tool.seatCount * 20; // Downgrade to Pro ($20/user/mo)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade ${tool.seatCount} seats of Cursor from Business ($40/mo) to Pro ($20/mo) as your small team size does not require enterprise controls, saving $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      } else if (tier === 'enterprise' && tool.seatCount <= 10) {
        const recSpend = tool.seatCount * 40; // Downgrade to Business ($40/user/mo)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade ${tool.seatCount} Cursor seats from custom Enterprise ($100/mo est) to Business ($40/mo) to save $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      }
    }

    if (name === 'github_copilot') {
      const tier = tool.planTier.toLowerCase();
      if (tier === 'enterprise' && tool.seatCount <= 5) {
        const recSpend = tool.seatCount * 19; // Downgrade to Business ($19/user/mo)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade ${tool.seatCount} Copilot seats from Enterprise ($39/mo) to Business ($19/mo) since your small team doesn't need custom enterprise access controls, saving $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      } else if (tier === 'business' && tool.seatCount <= 2) {
        const recSpend = tool.seatCount * 10; // Downgrade to Individual ($10/user/mo)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade ${tool.seatCount} Copilot seats from Business ($19/mo) to Individual ($10/mo) for your micro-team to save $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      }
    }

    if (name === 'claude') {
      const tier = tool.planTier.toLowerCase();
      if (tier === 'team' && tool.seatCount < 5) {
        // Flat $150 minimum tier. Downgrade to Pro individual seats ($20/user/mo)
        const recSpend = tool.seatCount * 20;
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade from Claude Team minimum subscription ($150/mo) to ${tool.seatCount} individual Pro seats ($20/mo) to save $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      } else if (tier === 'max' && primaryUseCase !== 'research' && primaryUseCase !== 'data') {
        const recSpend = tool.seatCount * 20; // Downgrade to Pro ($20/user/mo)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade ${tool.seatCount} Claude seats from Max ($100/mo) to Pro ($20/mo) as your use case does not justify specialized high-frequency tokens, saving $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      } else if (tier === 'enterprise' && tool.seatCount <= 10) {
        const recSpend = tool.seatCount * 30; // Downgrade to Team ($30/user/mo)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade ${tool.seatCount} seats of Claude from Enterprise ($75/mo est) to Team ($30/mo) as your small scale doesn't require SAML SSO controls, saving $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      }
    }

    if (name === 'chatgpt') {
      const tier = tool.planTier.toLowerCase();
      if (tier === 'team' && tool.seatCount < 2) {
        // Flat $60 minimum tier. Downgrade to Plus individual seat ($20/user/mo)
        const recSpend = tool.seatCount * 20;
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade ChatGPT Team minimum subscription ($60/mo) to a single ChatGPT Plus seat ($20/mo) to save $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      } else if (tier === 'enterprise' && tool.seatCount <= 10) {
        const recSpend = tool.seatCount * 30; // Downgrade to Team ($30/user/mo)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade ChatGPT from Enterprise ($60/mo) to Team ($30/mo) to save $${savings.toFixed(2)}/mo for small team workloads.`
          });
          continue;
        }
      }
    }

    if (name === 'gemini') {
      const tier = tool.planTier.toLowerCase();
      if (tier === 'ultra' && tool.seatCount <= 3) {
        const recSpend = tool.seatCount * 20; // Downgrade to Pro ($20/user/mo)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade Gemini seats from Ultra ($30/mo) to Pro ($20/mo) to save $10/mo per seat for small teams, saving $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      }
    }

    if (name === 'windsurf') {
      const tier = tool.planTier.toLowerCase();
      if (tier === 'enterprise' && tool.seatCount <= 5) {
        const recSpend = tool.seatCount * 15; // Downgrade to Pro ($15/seat)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade Windsurf from Enterprise ($200/mo) to Pro ($15/mo) as your small team size doesn't warrant dedicated enterprise support channels, saving $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      }
    }

    if (name === 'v0') {
      const tier = tool.planTier.toLowerCase();
      if (tier === 'enterprise' && tool.seatCount <= 5) {
        const recSpend = tool.seatCount * 20; // Downgrade to Team ($20/seat)
        const savings = Math.max(0, tool.monthlySpend - recSpend);
        if (savings > 0) {
          recommendations.push({
            toolName: tool.toolName,
            currentSpend: tool.monthlySpend,
            recommendedSpend: recSpend,
            calculatedMonthlySavings: savings,
            actionVector: 'downgrade',
            defensibleReasoning: `Downgrade v0 seats from Enterprise ($100/mo) to Team ($20/mo) to save $${savings.toFixed(2)}/mo.`
          });
          continue;
        }
      }
    }

    // If no optimizations are matched, maintain the current plan
    recommendations.push({
      toolName: tool.toolName,
      currentSpend: tool.monthlySpend,
      recommendedSpend: tool.monthlySpend,
      calculatedMonthlySavings: 0,
      actionVector: 'maintain',
      defensibleReasoning: `Your current subscription for ${tool.toolName} is fully optimized. Maintain this tier.`
    });
  }

  return recommendations;
}

/**
 * Returns static seat cost for a given tool and tier.
 */
function getTierCost(toolName: string, tier: string): { cost: number } {
  const t = toolName.toLowerCase();
  const v = tier.toLowerCase();

  if (t === 'cursor') {
    if (v === 'hobby') return { cost: 0 };
    if (v === 'pro') return { cost: 20 };
    if (v === 'business') return { cost: 40 };
    if (v === 'enterprise') return { cost: 100 };
  }
  if (t === 'github_copilot') {
    if (v === 'individual') return { cost: 10 };
    if (v === 'business') return { cost: 19 };
    if (v === 'enterprise') return { cost: 39 };
  }
  if (t === 'claude') {
    if (v === 'free') return { cost: 0 };
    if (v === 'pro') return { cost: 20 };
    if (v === 'max') return { cost: 100 };
    if (v === 'team') return { cost: 30 };
    if (v === 'enterprise') return { cost: 75 };
  }
  if (t === 'chatgpt') {
    if (v === 'plus') return { cost: 20 };
    if (v === 'team') return { cost: 30 };
    if (v === 'enterprise') return { cost: 60 };
  }
  if (t === 'gemini') {
    if (v === 'pro') return { cost: 20 };
    if (v === 'ultra') return { cost: 30 };
  }
  if (t === 'windsurf') {
    if (v === 'free') return { cost: 0 };
    if (v === 'pro') return { cost: 15 };
    if (v === 'enterprise') return { cost: 200 };
  }
  if (t === 'v0') {
    if (v === 'free') return { cost: 0 };
    if (v === 'team') return { cost: 20 };
    if (v === 'enterprise') return { cost: 100 };
  }

  return { cost: 0 };
}
