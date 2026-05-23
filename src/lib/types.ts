// =========================================================================
// Credex AI Spend Audit Platform - Type Contracts
// =========================================================================

export type PrimaryUseCase = 'coding' | 'writing' | 'data' | 'research' | 'mixed';

export interface ToolInputEntry {
  toolName: string;      // e.g., 'cursor', 'github_copilot', 'claude', 'chatgpt', 'anthropic_api', 'openai_api', 'gemini', 'windsurf', 'v0'
  planTier: string;      // e.g., 'individual', 'pro', 'team', 'business', 'enterprise', 'api_consumption'
  monthlySpend: number;  // User's recorded current monthly billing input
  seatCount: number;     // Active licenses allocated
}

export interface AuditPayload {
  teamSize: number;
  primaryUseCase: PrimaryUseCase;
  tools: ToolInputEntry[];
}

export interface RecommendationBlock {
  toolName: string;
  currentSpend: number;
  recommendedSpend: number;
  calculatedMonthlySavings: number;
  actionVector: 'downgrade' | 'substitute' | 'arbitrage' | 'maintain';
  defensibleReasoning: string; // Exact, quantitative short sentence proof
}

export interface AuditResultResponse {
  auditId: string; // Supabase generated UUID key
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  isHighYield: boolean; // Evaluated true if monthly savings > $500
  recommendations: RecommendationBlock[];
  aiSummaryText: string;
}

export interface LeadPayload {
  auditId: string;
  email: string;
  companyName?: string;
  role?: string;
}
