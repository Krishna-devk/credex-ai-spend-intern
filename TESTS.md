# Quality Assurance & Invariant Verification Suite

This document outlines the testing methodologies, property-based verification models, and execution instructions for the **AI Spend Audit Platform** quality assurance pipeline.

---

## 1. Automated Verification Scope

The test runner utilizes **Vitest** combined with **fast-check** to execute mathematical verification checks. Our property tests evaluate the logic over **1,000 randomized variant arrays** to ensure that all core domain invariants hold true under any input bounds.

### Invariants Tested

1. **CP2 (Audit Engine Invariant Conservation)**:
   Asserts that for any generated payload matrix $S$:
   $$\text{Current Aggregated Spend} - \text{Recommended Spend} \equiv \text{Total Evaluated Savings}$$
   Ensures that individual tool recommendations and cumulative metric cards never diverge.

2. **CP3 (Proportional Annual Savings Scaling)**:
   Asserts that projected annual metrics remain a linear multiplication scale factor of exactly 12:
   $$\text{Annual Savings} \equiv \text{Monthly Savings} \times 12$$

3. **Zero-State & Boundary Robustness**:
   Asserts that:
   - Feeding an empty matrix (`tools: []`) returns `$0` savings without error, loops, or NaN faults.
   - Zero monthly spends (`monthlySpend: 0`) evaluate cleanly to `$0` savings with a `'maintain'` action vector.
   - Team boundaries and seats are verified correctly (e.g. Claude minimum 5 seats, ChatGPT minimum 2 seats).

---

## 2. Test Execution Commands

To execute the automated verification suite, run the following commands in your terminal:

```bash
# Run all verification tests once
bun run test

# Run tests in hot-reload watch mode for active development
bunx vitest
```

---

## 3. Automated Test Coverage Logs

The mathematical test runner output displays:

```text
 RUN  v4.1.7 C:/Users/MY LENOVO/Music/projects/ai_spend_intern

 ✓ tests/auditEngine.test.ts (7 tests) 116ms

 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  11:17:39
   Duration  405ms (transform 59ms, setup 0ms, import 98ms, tests 116ms, environment 0ms)
```
All 7 tests passed successfully.
