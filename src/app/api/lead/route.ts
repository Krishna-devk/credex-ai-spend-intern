// =========================================================================
// Credex AI Spend Audit Platform - POST /api/lead Ingestion Route
// =========================================================================

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { LeadPayload } from '@/lib/types';
import { isRateLimited } from '@/lib/rateLimiter';
import { Resend } from 'resend';

// Regex for email validation
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    // 1. CP6 Abuse Protection Threshold Guard
    if (isRateLimited(req)) {
      return NextResponse.json({ error: 'Too many requests. Please slow down.' }, { status: 429 });
    }

    const body = await req.json().catch(() => null);

    if (!body) {
      return NextResponse.json({ error: 'Invalid or missing JSON payload' }, { status: 400 });
    }

    // 2. Anti-Abuse Honeypot Verification Check
    const { bot_trap, auditId, email, companyName, role } = body as Partial<LeadPayload & { bot_trap?: string }>;

    if (bot_trap && bot_trap.trim() !== '') {
      // Obfuscated successful response for bots to dump scripts without throwing alerts
      console.warn('Bot trap triggered on honeypot parameter:', bot_trap);
      return NextResponse.json({ success: true, message: 'Lead recorded successfully' });
    }

    // 3. Request Parameter Validations
    if (!auditId || typeof auditId !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid audit identifier' }, { status: 400 });
    }

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'A verified, active email address is required' }, { status: 400 });
    }

    // Verify corresponding audit exists in Supabase
    const { data: auditRow, error: auditFetchError } = await supabase
      .from('audits')
      .select('id, total_monthly_savings, total_annual_savings, tool_inputs')
      .eq('id', auditId)
      .single();

    if (auditFetchError || !auditRow) {
      console.error('Audit relation lookup failed:', auditFetchError);
      return NextResponse.json({ error: 'Relational audit footprint not found in ledger' }, { status: 404 });
    }

    // 4. Commit Inbound Lead Ingestion to Supabase
    const { data: leadRow, error: leadInsertError } = await supabase
      .from('leads')
      .insert({
        audit_id: auditId,
        email: email.trim(),
        company_name: companyName ? companyName.trim() : null,
        user_role: role ? role.trim() : null
      })
      .select('id')
      .single();

    if (leadInsertError || !leadRow) {
      console.error('Supabase Lead Insert Error:', leadInsertError);
      return NextResponse.json({ error: 'Database write operation failed' }, { status: 500 });
    }

    // 5. Transactional Confirmation Mail Delivery via Resend
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      try {
        const resend = new Resend(resendKey);
        
        const monthlySavings = Number(auditRow.total_monthly_savings);
        const annualSavings = Number(auditRow.total_annual_savings);
        const isHighYield = monthlySavings > 500;

        // Custom consultation bookings template for premium waste brackets
        const premiumNotice = isHighYield
          ? `
            <div style="background-color: #fef3c7; border-left: 4px solid #d97706; padding: 16px; margin: 20px 0; border-radius: 4px;">
              <h3 style="color: #92400e; margin-top: 0;">🔥 High Savings Detected (> $500/mo)</h3>
              <p style="color: #78350f; font-size: 14px; line-height: 1.5; margin-bottom: 12px;">
                Your stack demonstrates substantial optimizations. A Credex representative will contact you directly within 24 hours to schedule an advanced technical audit.
              </p>
              <a href="https://calendly.com/credex-audit/consultation" style="display: inline-block; background-color: #d97706; color: #ffffff; padding: 10px 18px; border-radius: 4px; text-decoration: none; font-weight: bold; font-size: 14px;">Book Direct Consultation</a>
            </div>
          `
          : '';

        const emailHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1f2937; line-height: 1.6;">
            <div style="background-color: #09090b; padding: 24px; text-align: center; border-radius: 8px 8px 0 0;">
              <h2 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 0.5px;">Credex AI Spend Audit</h2>
            </div>
            
            <div style="padding: 24px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px; border-top: none;">
              <p style="font-size: 16px;">Hello,</p>
              <p style="font-size: 16px;">
                Thank you for utilizing the Credex AI Spend Audit platform. We have compiled your tailored SaaS financial efficiency report.
              </p>
              
              <div style="display: flex; gap: 16px; margin: 24px 0; text-align: center;">
                <div style="flex: 1; background-color: #f3f4f6; padding: 16px; border-radius: 6px;">
                  <span style="font-size: 12px; color: #4b5563; text-transform: uppercase; font-weight: bold; display: block; margin-bottom: 4px;">Monthly Savings</span>
                  <strong style="font-size: 24px; color: #10b981;">$${monthlySavings.toFixed(2)}</strong>
                </div>
                <div style="flex: 1; background-color: #f3f4f6; padding: 16px; border-radius: 6px;">
                  <span style="font-size: 12px; color: #4b5563; text-transform: uppercase; font-weight: bold; display: block; margin-bottom: 4px;">Annual Savings</span>
                  <strong style="font-size: 24px; color: #10b981;">$${annualSavings.toFixed(2)}</strong>
                </div>
              </div>

              ${premiumNotice}

              <p style="font-size: 14px; color: #4b5563; margin-top: 24px;">
                To review your interactive dashboard or share the dynamic summary with your team, access your dynamic shareable URL link below:
              </p>
              <p style="text-align: center; margin: 24px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/share/${auditId}" style="display: inline-block; background-color: #09090b; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 16px;">Access Optimization Dashboard</a>
              </p>
              
              <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
              <p style="font-size: 12px; color: #9ca3af; text-align: center;">
                Credex - Discounted Secondary-Market AI Infrastructure Credits.<br />
                This is a transactional automated message corresponding to your dynamic audit ID.
              </p>
            </div>
          </div>
        `;

        await resend.emails.send({
          from: 'Credex Spend Audit <onboarding@resend.dev>',
          to: [email.trim()],
          subject: `Your Credex AI Spend Optimization Report - $${annualSavings.toFixed(0)}/yr Saved!`,
          html: emailHtml
        });

      } catch (err) {
        console.error('Resend transaction broadcast failed gracefully:', err);
        // Fail-safe protection keeps response successful even if resend SMTP limits hit
      }
    }

    return NextResponse.json({ success: true, message: 'Conversion ledger committed and receipt dispatched' });

  } catch (error) {
    console.error('Unexpected exception during lead capture processing:', error);
    return NextResponse.json({ error: 'Internal serverless runtime exception' }, { status: 500 });
  }
}
