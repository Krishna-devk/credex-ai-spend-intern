# Unit Economics & Funnel Conversion Math

This document details the financial modeling, conversion thresholds, and unit economics equation layouts supporting the **AI Spend Audit** as a primary customer acquisition funnel for **Credex**.

---

## 1. The Core Funnel Economics Equation

Credex generates revenue by selling discounted secondary-market AI infrastructure credits (e.g. API direct access tokens for OpenAI and Anthropic) to startups at a gross margin arbitrage. The Spend Audit is designed to capture high-volume API consumers at a low Client Acquisition Cost ($CAC$).

We model the Customer Lifetime Value ($LTV$) and lead yield using the following financial equations:

### Lead Value Equation ($V_{lead}$)

$$V_{lead} = (P_{low} \times C_{low} \times LTV_{low}) + (P_{med} \times C_{med} \times LTV_{med}) + (P_{high} \times C_{high} \times LTV_{high})$$

Where:
* $P_{tier}$: Probability of an audit falling into a specific savings bracket:
  - **Low-Yield ($< \$100/\text{mo}$)**: $P_{low} \approx 0.50$
  - **Medium-Yield ($\$100 - \$500/\text{mo}$)**: $P_{med} \approx 0.35$
  - **High-Yield ($> \$500/\text{mo}$)**: $P_{high} \approx 0.15$
* $C_{tier}$: Conversion rate from audit viewer to verified lead signup:
  - **Low-Yield**: $C_{low} \approx 0.08$ (passive optimization alerts)
  - **Medium-Yield**: $C_{med} \approx 0.18$ (report email checklists)
  - **High-Yield**: $C_{high} \approx 0.35$ (consultation booking scheduler)
* $LTV_{tier}$: The financial return per converted customer:
  - **Low-Yield Customer**: $LTV_{low} \approx \$120$ (small credit sales)
  - **Medium-Yield Customer**: $LTV_{med} \approx \$1,500$ (team credit packages)
  - **High-Yield Customer**: $LTV_{high} \approx \$12,000$ (bulk API credit contracts)

---

## 2. Funnel Inbound Projection Model (10,000 Visitors)

Based on a baseline of **10,000 unauthenticated monthly visitors**, the unit economics flow is modeled as follows:

```text
Inbound Traffic: 10,000 Sessions
├── Low-Yield (50%): 5,000 Audits
│   └── 8% Signups -> 400 Leads
│       └── 5% Conversion -> 20 Clients (LTV: $120)       = $2,400
│
├── Med-Yield (35%): 3,500 Audits
│   └── 18% Signups -> 630 Leads
│       └── 8% Conversion -> 50 Clients (LTV: $1,500)     = $75,000
│
└── High-Yield (15%): 1,500 Audits
    └── 35% Signups -> 525 Leads
        └── 12% Conversion -> 63 Clients (LTV: $12,000)   = $756,000
```

* **Total Leads Generated**: 1,555 leads (Average conversion rate: 15.5%)
* **Total New Active Clients**: 133 clients
* **Gross Projected Revenue Yield**: **$833,400**
* **Average Value per Completed Audit**: **$83.34**

---

## 3. Client Acquisition Cost ($CAC$) vs Lifetime Value ($LTV$)

Because the platform runs entirely on an unauthenticated, single-page client wizard, our hosting overhead is virtually zero:
* **Serverless Hosting (Vercel)**: Free tier / $20/mo standard.
* **Database (Supabase)**: Free tier / $25/mo standard.
* **LLM Inferences (Gemini 2.5 Flash)**: Free-tier safe.
* **Transactional Email (Resend)**: Free tier (up to 3,000 emails/mo).

This brings our baseline monthly tooling maintenance burn to under **$50**. 

If organic outreach and viral social share loops drive the traffic, the marketing cost per visitor is $0. Assuming an average CAC of under **$5** per acquired customer (incorporating basic automated cold outbound expenses):

$$\frac{LTV}{CAC} = \frac{\$6,266 \text{ (Average overall LTV)}}{\$5} \approx 1,250x$$

This incredibly high leverage ratio confirms that the unauthenticated spend audit widget is one of the most capital-efficient lead generation systems a B2B SaaS startup can deploy.
