import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { buildProposalText, computePricing, formatCurrency, formatTimeline, plainProblemSummary } from "../src/proposal.js";
import { createProposalPdf } from "../src/pdf.js";
import { getTheme, THEMES } from "../src/themes.js";
import { MAX_LOGO_FILE_BYTES, validateLogoFile } from "../src/logos.js";
import { getLogoSettings, normalizeLogoScale } from "../src/logo-layout.js";

const arabicFontBase64 = await readFile(new URL("../public/fonts/NotoNaskhArabic-Regular.ttf", import.meta.url), "base64");
const example = {
  clientName: "Mara Chen",
  company: "Fieldwork Coffee",
  notes: "Our website is hard to update and no longer reflects the quality of the shop.",
  services: [{ name: "Website refresh", description: "Design and build", quantity: 1, unitPrice: 2200 }],
  discount: 5,
  currency: "USD",
  startDate: "2026-12-28",
  weeks: 3,
  paymentTerms: "50% upfront, balance on delivery.",
  termsAndConditions: "This proposal is valid for 30 days.",
  includeSignature: true,
  theme: "editorial",
};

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
  assert.equal(plainProblemSummary("  ", "ar"), "سنصمم العمل حول التحديات والأولويات التي تشاركها معنا.");
  assert.equal(plainProblemSummary("الموقع بطيء؟ نحتاج إلى تحديثه."), "الموقع بطيء؟ نحتاج إلى تحديثه.");
});

test("formats date ranges and currency in the selected locale", () => {
  assert.equal(formatTimeline("2026-12-28", 2), "December 28, 2026 — January 11, 2027 · 2 weeks");
  assert.equal(formatTimeline("", 2), "Start date to be confirmed");
  assert.match(formatTimeline("2026-12-28", 2, "ar"), /ديسمبر/);
  assert.match(formatTimeline("2026-12-28", 2, "ar"), /أسابيع/);
  assert.match(formatCurrency(1200, "USD", "ar"), /US\$/);
});

test("includes custom terms and signatures in English copy-ready proposal text", () => {
  const text = buildProposalText(example);
  assert.match(text, /PROPOSAL FOR FIELDWORK COFFEE/);
  assert.match(text, /Website refresh — Design and build/);
  assert.match(text, /Subtotal: \$2,200\.00/);
  assert.match(text, /Discount \(5%\): −\$110\.00/);
  assert.match(text, /Total: \$2,090\.00/);
  assert.match(text, /50% upfront, balance on delivery\./);
  assert.match(text, /TERMS & CONDITIONS[\s\S]*This proposal is valid for 30 days/);
  assert.match(text, /ACCEPTANCE & SIGNATURES/);
  assert.match(text, /Client signature/);
});

test("Arabic copy output localizes headings and keeps entered proposal content", () => {
  const text = buildProposalText({
    ...example,
    language: "ar",
    clientName: "ليلى القحطاني",
    company: "مقهى جذور",
    notes: "نحتاج إلى موقع أوضح وأسهل استخدامًا.",
    services: [{ name: "تصميم الموقع", description: "تصميم متجاوب", quantity: 1, unitPrice: 2200 }],
    paymentTerms: "50٪ مقدمًا والباقي عند التسليم.",
  });
  assert.match(text, /عرض مقدم إلى مقهى جذور/);
  assert.match(text, /الحل المقترح/);
  assert.match(text, /تصميم الموقع/);
  assert.match(text, /50٪ مقدمًا والباقي عند التسليم/);
  assert.match(text, /توقيع العميل/);
});

test("omits the signature lines when the option is disabled", () => {
  const text = buildProposalText({ ...example, includeSignature: false });
  assert.doesNotMatch(text, /ACCEPTANCE & SIGNATURES/);
  assert.match(text, /TERMS & CONDITIONS/);
});

test("offers four named brand aesthetics and a safe fallback", () => {
  assert.equal(THEMES.length, 4);
  assert.deepEqual(THEMES.map((theme) => theme.name), ["Editorial", "Modern", "Warm", "Bold"]);
  assert.equal(getTheme("unknown").id, "editorial");
});

test("accepts supported logo formats and rejects unsupported or oversized files", () => {
  assert.equal(validateLogoFile({ type: "image/png", size: 1024 }), true);
  assert.equal(validateLogoFile({ type: "image/jpeg", size: 1024 }), true);
  assert.equal(validateLogoFile({ type: "image/webp", size: 1024 }), true);
  assert.throws(() => validateLogoFile({ type: "image/svg+xml", size: 1024 }), /unsupported-format/);
  assert.throws(() => validateLogoFile({ type: "image/png", size: MAX_LOGO_FILE_BYTES + 1 }), /file-too-large/);
});

test("clamps logo scale and maps logical header positions for LTR and RTL", () => {
  assert.equal(normalizeLogoScale(35), 50);
  assert.equal(normalizeLogoScale(145), 150);
  assert.equal(normalizeLogoScale("bad"), 100);
  assert.equal(getLogoSettings({ providerLogoPosition: "start", providerLogoScale: 120 }, "providerLogo", "en").slot, "left");
  assert.equal(getLogoSettings({ providerLogoPosition: "start", providerLogoScale: 120 }, "providerLogo", "ar").slot, "right");
  assert.equal(getLogoSettings({ clientLogoPosition: "end", clientLogoScale: 80 }, "clientLogo", "ar").slot, "left");
  assert.equal(getLogoSettings({ providerLogoPosition: "center", providerLogoScale: 80 }, "providerLogo", "en").slot, "center");
});

test("exports a downloadable one-page English PDF with the selected theme", () => {
  const pdf = createProposalPdf(example);
  assert.equal(pdf.pageCount, 1);
  assert.equal(pdf.filename, "Fieldwork-Coffee-proposal.pdf");
  assert.match(Buffer.from(pdf.bytes).subarray(0, 8).toString("latin1"), /^%PDF-1\./);
  const themed = createProposalPdf({ ...example, theme: "warm" });
  assert.equal(themed.pageCount, 1);
});

test("embeds independently sized and positioned logos in one-page PDFs for every theme and language", () => {
  const logo = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGP4DwQACfsD/fteaysAAAAASUVORK5CYII=";
  const positions = ["start", "center", "end", "center"];
  THEMES.forEach((theme, index) => {
    const logoSettings = {
      theme: theme.id,
      providerLogo: logo,
      clientLogo: logo,
      providerLogoScale: 50 + index * 30,
      clientLogoScale: 150 - index * 20,
      providerLogoPosition: positions[index],
      clientLogoPosition: positions[(index + 1) % positions.length],
    };
    const english = createProposalPdf({ ...example, ...logoSettings });
    const arabic = createProposalPdf({ ...example, ...logoSettings, language: "ar" }, arabicFontBase64);
    for (const pdf of [english, arabic]) {
      const rawPdf = Buffer.from(pdf.bytes).toString("latin1");
      assert.equal(pdf.pageCount, 1, `${theme.id} ${pdf === english ? "English" : "Arabic"}`);
      assert.match(rawPdf, /\/Subtype \/Image/);
      assert.match(rawPdf, /^%PDF-1\./);
    }
    assert.match(Buffer.from(arabic.bytes).toString("latin1"), /NotoNaskhArabic/);
  });
});

test("exports a one-page Arabic PDF embedding the Arabic typeface and Unicode company filename", () => {
  const pdf = createProposalPdf({
    ...example,
    language: "ar",
    clientName: "ليلى القحطاني",
    company: "مقهى جذور",
    notes: "يحتاج الموقع إلى تحديث؛ كما نحتاج إلى تحسين قائمة الطعام.",
    services: [{ name: "تصميم الموقع", description: "تصميم وتطوير", quantity: 1, unitPrice: 2200 }],
    paymentTerms: "50٪ عند البدء، و50٪ عند التسليم.",
    termsAndConditions: "يسري هذا العرض لمدة 30 يومًا.",
  }, arabicFontBase64);
  const rawPdf = Buffer.from(pdf.bytes).toString("latin1");
  assert.equal(pdf.pageCount, 1);
  assert.equal(pdf.filename, "مقهى-جذور-proposal.pdf");
  assert.match(rawPdf, /NotoNaskhArabic/);
  assert.match(rawPdf, /\/ToUnicode/);
  assert.match(rawPdf, /^%PDF-1\./);
});
