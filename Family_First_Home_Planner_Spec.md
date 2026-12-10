# Family First-Home Planner — Build Spec (1-day prototype)

> **How to use this file:** put it in an empty folder as `SPEC.md`, open the folder in VS Code, start Claude Code, and paste the kickoff prompt below.

## Kickoff prompt for Claude Code

```
Read SPEC.md fully. Build this prototype step by step, test-first.
Work in small commits. After each milestone, run the tests and stop
so I can review before you continue. Do not invent any tax or program
numbers: every rule value must come from src/rules/rules.ts, which I
will verify against the official source URLs listed there.
Start with Milestone 1.
```

---

## 1. What it is

A one-page web app for a common Toronto situation: **parents helping an adult child buy a first home.**

The family enters their situation. The app:
1. **Calculates** (in code, not the LLM) the down-payment picture, the government programs they may qualify for (FHSA, RRSP Home Buyers' Plan, land transfer tax refunds) and estimated closing costs.
2. **Explains** the plan in plain English or Arabic with an LLM, grounded only in a small set of official sources, with citations.
3. **Coordinates**: produces a short note for each specialist team (Tax, Estate, Advisor), the way a Family Office's "integrated wealth coordination" works.

It is **information and coordination only, not advice.** An advisor reviews everything.

### Out of scope (on purpose)
- No mortgage or loan calculations, no interest rates, no lender recommendations.
- No investment recommendations.
- No storage of any user data. Demo data is synthetic.
- No branding of any real company. Generic name only.

---

## 2. Tech stack (same as CareMap)

- Next.js (App Router) + TypeScript
- Tailwind CSS, EN/AR toggle with full RTL support
- Claude API via direct REST call (server-side route only; key in env var)
- `zod` for input validation
- Node built-in test runner (`node --test`) for tests
- Deploy on Vercel (GitHub → Vercel CI/CD)

---

## 3. Inputs (form)

All amounts in CAD, approximate values are fine.

| Field | Type | Notes |
|---|---|---|
| Target home price | number | |
| Home in City of Toronto? | yes/no | adds municipal land transfer tax |
| Buyers | list of 1–3 people | each: role (parent / child / spouse of child), first-time buyer? (yes/no), ownership share % (must sum to 100) |
| Parent gift toward down payment | number | 0 if none |
| Child's FHSA: open? current balance, planned monthly contribution | numbers | per first-time buyer |
| Child's RRSP balance available for HBP | number | per first-time buyer |
| Other savings for the purchase | number | |
| Target purchase date | month/year | |
| Do the parents have a current will? | yes / no / not sure | |
| Financing preference (note for advisor only) | Conventional / Alternative or asset-based / Not sure yet | **Stored as a note only. No calculations use it.** |
| Language | English / العربية | |

---

## 4. Rules file — `src/rules/rules.ts`

**Every number lives here, with its source URL and a `lastVerified` date. I verify each one myself before deploying.**

```ts
export const RULES = {
  lastVerified: "2026-12-__", // fill in after checking each source
  fhsa: {
    annualLimit: 8000,
    lifetimeLimit: 40000,
    maxCarryForward: 8000,
    note: "Participation room starts only when the first FHSA is opened.",
    source: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html",
  },
  hbp: {
    maxWithdrawalPerPerson: 60000,
    canCombineWithFHSA: true,
    source: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan.html",
  },
  ontarioLTT: {
    // VERIFY brackets on ontario.ca before use
    brackets: [
      { upTo: 55000, rate: 0.005 },
      { upTo: 250000, rate: 0.01 },
      { upTo: 400000, rate: 0.015 },
      { upTo: 2000000, rate: 0.02 },
      { upTo: Infinity, rate: 0.025 },
    ],
    firstTimeRefundMax: 4000,
    refundIsProportionalToFirstTimeShare: true,
    source: "https://www.ontario.ca/document/land-transfer-tax/land-transfer-tax-refunds-first-time-homebuyers",
  },
  torontoMLTT: {
    // VERIFY brackets on toronto.ca before use (higher tiers exist for very expensive homes)
    brackets: "TODO: copy from toronto.ca after verifying",
    firstTimeRefundMax: 4475,
    source: "https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/",
  },
  closingCostDefaults: {
    // Editable EXAMPLE values shown with an "example — edit me" label, not facts
    legalFees: 2000,
    homeInspection: 500,
    otherAdjustments: 1500,
  },
} as const;
```

---

## 5. Request pipeline (one testable function, like CareMap)

`planRequest(input) → PlanResult`

1. **Validate** input with `zod` (shares sum to 100, no negative numbers, price > 0).
2. **Calculate** with pure functions (no LLM):
   - `calcLTT(price, brackets)` for provincial (+ Toronto if selected)
   - `calcFirstTimeRefund(tax, max, firstTimeShare)`: refund × share owned by first-time buyers
   - `calcFhsaProjection(balance, monthly, months, limits)`: respects annual + lifetime limits
   - `calcHbpAvailable(rrspBalance, cap)`
   - `calcFundsAvailable()`: gift + FHSA projection + HBP + other savings
   - `calcClosingCosts()`: LTT after refunds + editable defaults
   - Output: `funds available`, `closing costs`, `funds left for down payment`, `months to target`
3. **Build team notes** from rules-based templates (no LLM):
   - **Tax team:** who is first-time; FHSA/HBP eligibility to confirm; "Parent gift of $X: tax team to confirm treatment"; partial LTT refund explanation if a non-first-time buyer is on title.
   - **Estate team:** "Large gift / shared ownership: review whether parents' wills should be updated"; flag if will = no / not sure.
   - **Advisor brief:** one-page summary + financing preference as a plain note.
4. **LLM explanation** (Claude API):
   - Input: the computed JSON + only the matching source snippets from `src/sources/*.md`.
   - Output: a short, plain-language explanation in the chosen language, each fact followed by a source tag like `[CRA-FHSA]`.
   - System prompt rules: use only numbers present in the JSON; never recommend lenders, loans, interest rates or investments; never say "guaranteed"; end with "Please review this plan with your advisor."
   - User text is treated as data (prompt-injection defence): user-entered strings are never placed in the system prompt.
5. **Validate the LLM output** (this is the evaluation showcase):
   - Extract every number from the LLM text; each must match a value in the computed JSON (after normalising formats like `$4,000` / `4000` / Arabic numerals).
   - Banned-phrase check (EN + AR): guarantee, mortgage rate, interest rate, you should invest, we recommend [lender], etc.
   - Every paragraph must contain at least one source tag.
   - **If any check fails → don't show the LLM text.** Show the template explanation instead and a "⚠️ Needs advisor review" badge. Log only the check name that failed, never user data.

---

## 6. Sources — `src/sources/`

Short summaries **written in my own words** (not copied pages), each with its official URL:
- `cra-fhsa.md`
- `cra-hbp.md`
- `ontario-ltt-refund.md`
- `toronto-mltt.md`

Retrieval: simple keyword/tag match, picking which files apply based on the calculated plan (e.g., include `toronto-mltt.md` only if the Toronto option is chosen). No vector DB needed for v1.

---

## 7. UI (one page)

- Left: the form. "Load demo family" button with 3 synthetic households.
- Right: tabs → **Family Plan** · **Tax Team Note** · **Estate Team Note** · **Advisor Brief**
- Numbers panel (from code) is always visible, separate from the AI explanation, so a reviewer sees what was calculated vs. explained.
- Badge: ✅ "Checks passed" or ⚠️ "Needs advisor review".
- EN/AR toggle; Arabic uses `dir="rtl"`; numbers stay LTR inside RTL text.
- Footer disclaimer: "Educational prototype. Not financial, tax, legal or real-estate advice. No data is stored."

---

## 8. Safety & privacy

- No database. No logging of inputs or outputs.
- API key server-side only. Token cap per request; simple per-IP daily limit.
- Synthetic demo data only.
- LLM failure or timeout → template explanation (fail-safe).

---

## 9. Tests (target 20+)

- LTT: each bracket boundary; a $400,000 and a $900,000 example.
- First-time refund: 100% first-time → full refund (capped); 50/50 parent+child → 50% of refund.
- FHSA projection never exceeds annual or lifetime limits.
- HBP capped at the per-person maximum.
- Shares not summing to 100 → validation error.
- Output validator: catches an invented number; catches each banned phrase (EN + AR); passes a clean explanation; handles Arabic numerals.
- Fallback: simulated LLM failure → template explanation + ⚠️ badge.
- Pipeline: financing preference never changes any number.

### Evaluation set
`evals/households.json`: 10 synthetic families (single child, couple, parent on title, Toronto vs. outside Toronto, no FHSA, gift only…). Script `npm run eval` runs each through the pipeline and prints pass/fail per check. **Put the pass rate in the README.**

---

## 10. Milestones (one day)

| # | Time | Milestone |
|---|---|---|
| 1 | 1 h | Project setup, `rules.ts`, zod schema, calculation functions + their tests |
| 2 | 1 h | Team-note templates + pipeline function + tests |
| 3 | 2 h | UI: form, tabs, demo families, EN/AR + RTL |
| 4 | 1.5 h | Claude API route, source snippets, prompt |
| 5 | 1 h | Output validator + fallback + eval script |
| 6 | 0.5 h | Deploy to Vercel, README with screenshots and eval results |

**Before deploying:** open every source URL in `rules.ts` and confirm each number yourself; fill in `lastVerified`.

---

## 11. README outline

1. Problem (parents helping a child buy a first home; tax, estate and advisor teams each need a different piece)
2. What it does (screenshot)
3. Design decisions: numbers in code, LLM only explains · grounded sources · output validator + human review · no data stored
4. Evaluation results (pass rate on 10 households)
5. Limitations & next steps (CRM integration, document upload for the tax checklist, more provinces)

---

## 12. Interview talking points

- **Business value:** turns one family conversation into ready notes for three teams → less back-and-forth, faster onboarding, consistent process.
- **Responsible AI:** calculations are deterministic and tested; the LLM only explains; every number in its answer is checked against the calculation; failures fall back to templates and get flagged for a human.
- **Evaluation:** 10-household eval set with a pass rate, and tests for every rule boundary.
- **Privacy:** no storage, synthetic data, server-side keys.
- **Why no mortgage calculator:** "Mortgage tools already exist everywhere, and your mortgages are provided through a partner. I focused on the coordination gap between the family and the tax and estate teams, where an AI tool adds something new."

> One-sentence pitch: *"I built a Family First-Home Planner that calculates the down payment, government programs and land transfer tax refund in code, explains the plan in English or Arabic from official sources, checks every number the AI writes, and sends a short note to the tax, estate and advisor teams."*
