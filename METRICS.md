# B2B Lead-Generation Metrics Framework

This document outlines the core business performance indicators (KPIs), conversion metrics, and tracking targets supporting the **AI Spend Audit** platform.

---

## 1. The North Star Metric

### **Dynamic Lead-Conversion Rate ($LCR$)**
Our absolute North Star is the percentage of unauthenticated users completing a spend evaluation who successfully submit their email demographics (converting into a high-intent marketing lead for Credex).

$$LCR = \frac{\text{Total Verified Leads Captured}}{\text{Total Completed Audits}} \times 100$$

* **Baseline Target**: $\ge 15\%$ average across all inbound traffic segments.
* **Strategic Value**: Focuses the product strictly on value-first engagement (displaying the computed savings dashboard immediately) while capturing leads without mandatory logins or oauth gates.

---

## 2. Key Driver Metrics (KPIs)

To scale our North Star metric, we monitor and optimize three primary driver metrics:

### Driver 1: Viral Share Loop Coefficient ($K_{viral}$)
The rate at which shared dynamic unindexed audit URLs (`/share/[id]`) generate new inbound audit sessions from referral platforms (X/Twitter, LinkedIn, HN).

$$K_{viral} = \frac{\text{Referral Sessions Generated via Shared URLs}}{\text{Total Dynamic share Links Created}}$$

* **Baseline Target**: $\ge 0.12$ (Every 100 shared links generate at least 12 new, organic audit visitors).
* **Optimization Vector**: Ensuring dinamically-generated Open Graph meta title headers interpolate savings values beautifully, creating highly clickable social previews.

### Driver 2: High-Yield Consultation Booking Yield ($CBY$)
The conversion rate of high-savings users ($> \$500/\text{mo}$ computed waste) who schedule a direct consultation slot via the Calendly interface.

$$CBY = \frac{\text{Consultation Bookings Scheduled}}{\text{Total High-Yield Audits Completed}} \times 100$$

* **Baseline Target**: $\ge 35\%$
* **Optimization Vector**: Highlight amber glowing borders, insert calendar booking interfaces, and emphasize direct email reports to establish maximum authority and conversion pull.

### Driver 3: State Hydration Retention Rate ($SRR$)
The rate at which visitors return to complete their stack evaluation after leaving the form wizard incomplete.

$$SRR = \frac{\text{Returned Sessions Hydrated from LocalStorage}}{\text{Total Sessions with Incomplete Form Wizard Left}}$$

* **Baseline Target**: $\ge 25\%$
* **Optimization Vector**: Connect `localStorage` serialization hooks (CP1) listening to adjustments on every slider and keypress, allowing returning visitors to resume cost auditing immediately.
