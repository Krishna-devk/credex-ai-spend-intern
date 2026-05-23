// =========================================================================
// Credex AI Spend Audit Platform - POST /api/audit Ingestion Route
// =========================================================================

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { runDeterministicAuditMath } from '@/lib/audit/pricingRules';
import { AuditPayload, PrimaryUseCase, RecommendationBlock } from '@/lib/types';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { isRateLimited } from '@/lib/rateLimiter';

// Offline static fallback narrative summary (CP4 exception gate protection)
const LOCAL_FALLBACK_TEXT = 
  "Your tech stack shows substantial optimization opportunities across coding and writing assistants. By consolidating overlapping seats in Cursor/Copilot and downgrading small-seat teams to individual Pro licenses, you can achieve immediate efficiency. Securing your consumption API spend via Credex secondary-market infrastructure credits will lock in a flat 20% discount on raw API bills, maximizing operational cash flow without shifting engineering workflows.";

export async function POST(req: NextRequest) {
  try {
    // CP6 Abuse Protection Threshold Guard
    if (isRateLimited(req)) {
      return NextResponse.json({ error: 'Too many requests. Please slow down.' }, { status: 429 });
    }

    const body = await req.json().catch(() => null);

    if (!body) {
      return NextResponse.json({ error: 'Invalid or missing JSON payload' }, { status: 400 });
    }

    // Validation parsers
    const { teamSize, primaryUseCase, tools } = body as Partial<AuditPayload>;

    if (typeof teamSize !== 'number' || teamSize <= 0) {
      return NextResponse.json({ error: 'Engineering team size must be a positive integer' }, { status: 400 });
    }

    const validUseCases: PrimaryUseCase[] = ['coding', 'writing', 'data', 'research', 'mixed'];
    if (!primaryUseCase || !validUseCases.includes(primaryUseCase as PrimaryUseCase)) {
      return NextResponse.json({ error: 'Primary team use case is missing or invalid' }, { status: 400 });
    }

    if (!Array.isArray(tools)) {
      return NextResponse.json({ error: 'Tools configuration list must be an array' }, { status: 400 });
    }

    for (const tool of tools) {
      if (typeof tool.toolName !== 'string' || !tool.toolName) {
        return NextResponse.json({ error: 'Each tool entry must contain a non-empty string toolName' }, { status: 400 });
      }
      if (typeof tool.planTier !== 'string' || !tool.planTier) {
        return NextResponse.json({ error: `Tool ${tool.toolName} is missing planTier configuration` }, { status: 400 });
      }
      if (typeof tool.monthlySpend !== 'number' || tool.monthlySpend < 0 || Number.isNaN(tool.monthlySpend)) {
        return NextResponse.json({ error: `Tool ${tool.toolName} monthly spend must be a non-negative number` }, { status: 400 });
      }
      if (typeof tool.seatCount !== 'number' || tool.seatCount < 0) {
        return NextResponse.json({ error: `Tool ${tool.toolName} seat count must be a non-negative integer` }, { status: 400 });
      }
    }

    // Execute stateless deterministic mathematics
    const recommendations = runDeterministicAuditMath({
      teamSize,
      primaryUseCase: primaryUseCase as PrimaryUseCase,
      tools
    });

    const totalMonthlySavings = recommendations.reduce((acc: number, curr: RecommendationBlock) => acc + curr.calculatedMonthlySavings, 0);
    const totalAnnualSavings = totalMonthlySavings * 12;
    const isHighYield = totalMonthlySavings > 500;

    // Invoke Gemini 2.5 Flash context summary builder with fallback gate protections
    let aiSummaryText = LOCAL_FALLBACK_TEXT;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const promptText = `
User Team Size: ${teamSize}
Primary Use Case: ${primaryUseCase}
Total Monthly Savings Found: $${totalMonthlySavings.toFixed(2)}
Total Annual Savings Projected: $${totalAnnualSavings.toFixed(2)}

Calculated Optimizations:
${recommendations.map((r: RecommendationBlock) => `- ${r.toolName}: ${r.defensibleReasoning}`).join('\n')}

Please synthesize a high-impact narrative executive overview (~100 words) summarizing our AI tech stack profile, where we are overspending, and why consolidating our tooling will benefit our operations.
`;

        const systemInstruction = 
          "You are an elite, highly critical B2B SaaS finance auditor and chief technology officer (CTO) specialized in optimizing modern software footprints.\n" +
          "Your objective is to provide a concise, direct, data-backed summary analyzing the user's AI spend footprint.\n" +
          "Strict Constraints:\n" +
          "1. Limit your output strictly to ~100 words. Do not exceed this budget.\n" +
          "2. Keep your tone direct, analytical, professional, and slightly critical of waste. Avoid filler words or polite introductory sentences.\n" +
          "3. Reference explicit computed metrics passed in the user context (e.g. Total Monthly Savings, Annual Savings, or specific high-waste tools).\n" +
          "4. Focus only on describing optimization strategies and logical observations.\n" +
          "5. Under NO circumstances should you perform or output mathematical calculations, nor should you attempt to override or mutate the computed numbers passed in your input context.";

        const response = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          generationConfig: {
            maxOutputTokens: 180,
            temperature: 0.7,
          },
          systemInstruction,
        });

        const generatedText = response.response?.text()?.trim();
        if (generatedText) {
          aiSummaryText = generatedText;
        }
      } catch (err) {
        console.error('Gemini API call failed, falling back to local text template:', err);
        // Retains the fallback text assigned above
      }
    }

    // Write asynchronous Postgres commit ledger using Supabase client
    const { data: dbRow, error: dbError } = await supabase
      .from('audits')
      .insert({
        tool_inputs: tools,
        team_size: teamSize,
        primary_use_case: primaryUseCase,
        total_monthly_savings: Number(totalMonthlySavings.toFixed(2)),
        total_annual_savings: Number(totalAnnualSavings.toFixed(2))
      })
      .select('id')
      .single();

    if (dbError || !dbRow) {
      console.error('Supabase DB Insert Error:', dbError);
      return NextResponse.json({ error: 'Database write operation failed' }, { status: 500 });
    }

    // Return CP4 compliant response block
    return NextResponse.json({
      auditId: dbRow.id,
      totalMonthlySavings: Number(totalMonthlySavings.toFixed(2)),
      totalAnnualSavings: Number(totalAnnualSavings.toFixed(2)),
      isHighYield,
      recommendations,
      aiSummaryText
    });

  } catch (error) {
    console.error('Unexpected error handling audit creation route:', error);
    return NextResponse.json({ error: 'Internal serverless runtime exception' }, { status: 500 });
  }
}
