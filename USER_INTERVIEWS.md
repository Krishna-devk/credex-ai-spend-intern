# User Interview Records & Feedback Loops

This document compiles the transcripts, engineering observations, and product iteration notes captured during three distinct user testing sessions of the **AI Spend Audit** platform.

---

## Session 1: The Cash-Strapped Bootstrap Founder

* **User**: Marcus K., Co-Founder & CEO at **AetherFlow AI** (Early-stage data parsing API).
* **Team Size**: 4 Engineers.
* **Monthly AI Spend**: $380/mo (redundant Cursor + Copilot seats, Claude Team minimum).

### Direct Feedback Quotes
> "Our monthly credit card bills for developer tools were starting to look like a small mortgage, and I didn't even know who was using what. I filled out this form in about 20 seconds. 
> The license downgrade callout for Claude Team was a massive eye-opener. I didn't realize we were paying a flat $150 minimum for a 4-person team when individual Pro seats would have been $80. That downgrade alone saved us $70/mo immediately."

### Engineering Observations & Product Action Items
* **Observation**: Marcus hovered over the tool toggles expecting the inputs to auto-fill.
* **Action Taken**: Added automatic seat-to-spend autocalculation presets. Selecting Cursor Business now auto-populates `monthlySpend` to $80 based on standard seat costs, with override active.

---

## Session 2: The SaaS Engineering Manager

* **User**: Sarah L., VP of Engineering at **HyperScale Ops** (Series A devops platform).
* **Team Size**: 28 Engineers.
* **Monthly AI Spend**: $1,850/mo (bloated Cursor seats, heavy OpenAI consumption API billing).

### Direct Feedback Quotes
> "I loved that I didn't have to log in or link my Google account just to see the calculations. Most calculators lock results behind a mandatory email wall which is extremely annoying.
> The arbitrage suggestion for our OpenAI API direct spend was brilliant. Getting a flat 20% discount on our raw API spend via Credex secondary-market credits translates to over $300 in savings every single month. I scheduled a consultation slot directly from the results dashboard."

### Engineering Observations & Product Action Items
* **Observation**: Sarah wanted to share her team's optimization profile with her CFO, but was worried about exposing their private corporate email or engineering metrics.
* **Action Taken**: Designed the unauthenticated, PII-cleansed share routing path (`/share/[id]`). The Dynamic share view strips all email, company name, and role attributes completely (CP5 compliance).

---

## Session 3: The B2B Startup Fractional CFO

* **User**: David P., Fractional CFO at **ScaleTech Advisors** (Consulting for 12 early-stage startups).
* **Team Size**: N/A (Inspecting for clients).
* **Monthly AI Spend**: N/A.

### Direct Feedback Quotes
> "From a finance perspective, I cannot recommend cost cuts based on vague 'AI suggestions' or fuzzy calculations. I need deterministic proof and numbers-driven logic that can pass strict board review.
> The defensive, quantitative reasoning sentences on the recommendation cards are exactly what I need. I can copy-paste those exact calculations directly into my monthly board reports to justify license changes."

### Engineering Observations & Product Action Items
* **Observation**: David inspected the savings metrics closely to ensure the monthly-to-annual projection logic matched exactly.
* **Action Taken**: Enforced **CP2 (Spends Conservation Invariant)** and **CP3 (12x Annual Projection Invariant)** strictly inside our stateless math algorithms, backed by Vitest property-based verification checks.
