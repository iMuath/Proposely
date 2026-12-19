import test from "node:test";
import assert from "node:assert/strict";
import { buildProposalText, computePricing, formatTimeline, plainProblemSummary } from "../src/proposal.js";

 test("calculates item totals, subtotal, discount and net total", () => {
  const result = computePricing([
    { name: "Design", quantity: 2, unitPrice: 1250 },
    { name: "Research", quantity: 1, unitPrice: 800 },
  ], 10);
  assert.equal(result.subtotal, 3300);
  assert.equal(result.discountAmount, 330);
  assert.equal(result.total, 2970);
  assert.deepEqual(result.lines.map((line) => line.amount), [2500, 800]);
});

test("clamps negative amounts and discount to safe ranges", () => {
  const result = computePricing([{ quantity: -2, unitPrice: -40 }], 150);
  assert.equal(result.subtotal, 0);
  assert.equal(result.discountPercent, 100);
  assert.equal(result.total, 0);
});

test("handles invalid numeric input without producing NaN", () => {
  const result = computePricing([{ quantity: "nope", unitPrice: 100 }], "-");
  assert.equal(result.subtotal, 0);
  assert.equal(result.total, 0);
});

test("summarizes pasted notes in plain language and provides an empty-state fallback", () => {
  assert.equal(plainProblemSummary("We need a clearer website. Leads are low. The team is stretched."), "We need a clearer website. Leads are low. The team is stretched.");
  assert.match(plainProblemSummary("  "), /priorities you share/);
});

test("formats a date range from a local start date and duration", () => {
  assert.equal(formatTimeline("2026-12-28", 2), "December 28, 2026 — January 11, 2027 · 2 weeks");
  assert.equal(formatTimeline("", 2), "Start date to be confirmed");
});

test("builds copy-ready proposal text including scope and totals", () => {
  const text = buildProposalText({
    clientName: "Mara Chen",
    company: "Fieldwork Coffee",
    notes: "Our website is hard to update and no longer reflects the quality of the shop.",
    services: [{ name: "Website refresh", description: "Design and build", quantity: 1, unitPrice: 2200 }],
    discount: 5,
    currency: "USD",
    startDate: "2026-12-28",
    weeks: 3,
    paymentTerms: "50% upfront, balance on delivery.",
  });
  assert.match(text, /PROPOSAL FOR FIELDWORK COFFEE/);
  assert.match(text, /Website refresh — Design and build/);
  assert.match(text, /Subtotal: \$2,200\.00/);
  assert.match(text, /Discount \(5%\): −\$110\.00/);
  assert.match(text, /Total: \$2,090\.00/);
  assert.match(text, /50% upfront, balance on delivery\./);
  assert.match(text, /NEXT STEP/);
});
