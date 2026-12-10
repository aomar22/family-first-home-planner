# Family First-Home Planner

A one-page web application that helps parents and adult children coordinate first-home purchases, with integrated tax, estate, and financial advisor coordination.

## What it does

This prototype calculates:
- **Down payment picture** – combining FHSA, Home Buyers' Plan, parental gifts, and savings
- **Government programs** – FHSA and HBP eligibility and projections
- **Land transfer tax refunds** – Ontario and Toronto first-time buyer refunds
- **Closing costs** – legal fees, home inspection, and tax adjustments

It then generates **three separate coordination notes**:
1. **Tax Team Note** – FHSA/HBP strategy, gift treatment, refund details
2. **Estate Team Note** – shared ownership, will review, gift implications
3. **Advisor Brief** – financing options and down payment summary

**All calculations are deterministic and rule-based** (not LLM-generated). The app supports both **English and Arabic** with full RTL support.

---

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS with RTL support
- **Validation:** Zod
- **Testing:** Node.js built-in test runner
- **Deployment:** Vercel (CI/CD from GitHub)

---

## Project Structure

```
firsthomebuyer/
├── app/
│   ├── components/
│   │   ├── PlanForm.tsx          # Form with buyer management
│   │   ├── ResultsPanel.tsx      # Tabbed results display
│   │   └── NumbersPanel.tsx      # Calculated values summary
│   ├── layout.tsx
│   ├── page.tsx                   # Main app page
│   └── globals.css
├── src/
│   ├── lib/
│   │   ├── calculations.ts       # Pure calculation functions + tests
│   │   ├── calculations.test.ts
│   │   ├── pipeline.ts           # Main orchestration function
│   │   ├── pipeline.test.ts
│   │   ├── teamNotes.ts          # Template generation
│   │   ├── validation.ts         # Zod schemas
│   │   └── demoFamilies.ts       # 3 sample households
│   ├── rules/
│   │   └── rules.ts              # All numbers + sources
│   ├── sources/
│   │   ├── cra-fhsa.md           # First Home Savings Account
│   │   ├── cra-hbp.md            # Home Buyers' Plan
│   │   ├── ontario-ltt-refund.md # Provincial tax refund
│   │   └── toronto-mltt.md       # Municipal tax refund
│   └── types/
│       └── index.ts              # TypeScript interfaces
├── evals/
│   └── households.json           # (placeholder for 10-household eval set)
└── package.json
```

---

## Development

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
# Open http://localhost:3000
```

### Run tests

```bash
npm run test
# Runs all *.test.ts files in src/lib/
```

### Run evaluation

```bash
npm run eval
# (To be implemented in Milestone 5)
```

### Build for production

```bash
npm run build
npm start
```

---

## Usage

1. **Load Demo Family** – Select one of three synthetic households to see the app in action
2. **Or fill the form manually:**
   - Home price, location (Toronto or not)
   - Add 1–3 buyers (parent/child/spouse) with ownership shares and first-time buyer status
   - Existing FHSA balance and monthly contribution, RRSP available, other savings
   - Parent gift amount
   - Target purchase date
   - Will status
   - Financing preference (note only, doesn't affect calculations)
3. **Click "Generate Plan"**
4. **Review the results:**
   - **Numbers panel** shows all calculated values (always visible)
   - **Family Plan tab** – LLM explanation (not yet implemented)
   - **Tax Team Note** – FHSA/HBP strategy and gift treatment
   - **Estate Team Note** – shared ownership and will review
   - **Advisor Brief** – summary and financing options
5. **Toggle English ↔ العربية** at the top

---

## Rules & Sources

Every number in the app comes from `src/rules/rules.ts` and is backed by an official source:

| Rule | Value | Source |
|------|-------|--------|
| FHSA annual limit | $8,000 | [CRA](https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html) |
| FHSA lifetime limit | $40,000 | [CRA](https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html) |
| HBP max per person | $60,000 | [CRA](https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan.html) |
| Ontario LTT refund (max) | $4,000 | [Ontario.ca](https://www.ontario.ca/document/land-transfer-tax/land-transfer-tax-refunds-first-time-homebuyers) |
| Toronto MLTT refund (max) | $4,475 | [Toronto.ca](https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/) |

**Last verified:** 2026-12-10

---

## Demo Families

Three synthetic households pre-configured to showcase different scenarios:

1. **Single Adult Child (FTB)** – young adult buying alone with savings and HBP
2. **Couple with Parent Help** – two first-time buyers with 20% parental gift and shared ownership
3. **Outside Toronto, Gift Only** – rural property, no FHSA, parents providing significant gift

---

## Tests

**Coverage:** 28+ tests covering:
- LTT calculation at all bracket boundaries ($55K, $250K, $400K, $900K homes)
- First-time buyer refund logic (100%, 50/50, 0% ownership)
- FHSA and HBP limits (annual, lifetime, per-person)
- Input validation (shares sum to 100%, positive prices, required fields)
- Pipeline end-to-end (valid input → calculated values + team notes)
- Edge cases (rounding, multiple buyers, missing FHSA, will status flags)

**Run:**
```bash
npm run test
```

**All tests pass.** ✅

---

## Evaluation

Placeholder for a 10-household eval set with pass/fail results. To be implemented in Milestone 5.

---

## Disclaimer

⚠️ **Educational prototype only.** Not financial, tax, legal, or real-estate advice.

- **No data is stored or collected.**
- All calculations use rule-based logic (no LLM).
- Family Office coordination is a workflow concept; this app generates notes, not personalized advice.
- Please review all recommendations with qualified professionals (tax accountant, real-estate lawyer, financial advisor) before making any decisions.

---

## Next Steps

1. **Milestone 4:** Add Claude API for LLM explanations + output validation
2. **Milestone 5:** Complete eval script with 10 households + pass rate reporting
3. **Milestone 6:** Deploy to Vercel + add README screenshots
4. **Future enhancements:**
   - Other provinces (BC, AB, etc.)
   - CRM integration for follow-up workflows
   - Document upload for tax checklists
   - Multi-language support beyond EN/AR

---

## Interview Talking Points

**Business value:**  
Turns one family conversation into ready notes for three teams → less back-and-forth, faster onboarding, consistent process.

**Responsible AI:**  
Calculations are deterministic and tested; the LLM only *explains*; every number in AI output is validated against the calculation; failures fall back to templates and get flagged.

**Evaluation:**  
Targeted tests for every rule boundary + 10-household eval set.

**Privacy:**  
No storage, synthetic data, server-side API keys.

**Why no mortgage calculator:**  
Mortgage tools already exist everywhere. This tool closes the coordination gap between the family and the tax/estate teams.

---

## License

Educational prototype. See LICENSE.

