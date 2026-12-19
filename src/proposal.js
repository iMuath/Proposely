import { t } from "./i18n.js";

const safeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export function computePricing(services, discountPercent) {
  const lines = services.map((service) => {
    const quantity = Math.max(0, safeNumber(service.quantity));
    const unitPrice = Math.max(0, safeNumber(service.unitPrice));
    return { ...service, quantity, unitPrice, amount: quantity * unitPrice };
  });
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const discount = Math.min(100, Math.max(0, safeNumber(discountPercent)));
  const discountAmount = subtotal * (discount / 100);
  return { lines, subtotal, discountPercent: discount, discountAmount, total: subtotal - discountAmount };
}

const localeFor = (language) => language === "ar" ? "ar-SA" : "en-US";

export function formatCurrency(amount, currency = "USD", language = "en") {
  const validCurrency = /^[A-Z]{3}$/.test(currency) ? currency : "USD";
  try {
    return new Intl.NumberFormat(localeFor(language), {
      style: "currency",
      currency: validCurrency,
      maximumFractionDigits: 2,
    }).format(safeNumber(amount));
  } catch {
    return new Intl.NumberFormat(localeFor(language), { style: "currency", currency: "USD" }).format(safeNumber(amount));
  }
}

export function plainProblemSummary(notes, language = "en") {
  const cleaned = String(notes || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return t("problem.empty", language);
  const sentences = cleaned.match(/[^.!?؟]+[.!?؟]+|[^.!?؟]+$/g) || [cleaned];
  const summary = sentences.slice(0, 3).map((sentence) => sentence.trim()).join(" ").trim();
  if (summary.length <= 420) return summary;
  const cut = summary.slice(0, 417).lastIndexOf(" ");
  return `${summary.slice(0, cut > 0 ? cut : 417).trimEnd()}…`;
}

function parseLocalDate(value) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function displayDate(date, language) {
  return new Intl.DateTimeFormat(localeFor(language), { month: "long", day: "numeric", year: "numeric" }).format(date);
}

export function formatTimeline(startDate, weeks, language = "en") {
  const start = parseLocalDate(startDate);
  if (!start) return t("timeline.confirm", language);
  const duration = Math.max(0, safeNumber(weeks));
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + Math.round(duration * 7));
  const weekLabel = language === "ar"
    ? `${new Intl.NumberFormat(localeFor(language)).format(duration)} ${duration === 1 ? t("timeline.week", language) : t("timeline.weeks", language)}`
    : `${duration} ${duration === 1 ? t("timeline.week", language) : t("timeline.weeks", language)}`;
  return `${displayDate(start, language)} — ${displayDate(end, language)} · ${weekLabel}`;
}

function listWithAnd(items, language) {
  if (items.length < 2) return items[0] || (language === "ar" ? "الخدمات المتفق عليها" : "the agreed services");
  if (language === "ar") return items.length === 2 ? `${items[0]} و${items[1]}` : `${items.slice(0, -1).join("، ")}، و${items.at(-1)}`;
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

export function buildProposalText(data) {
  const language = data.language === "ar" ? "ar" : "en";
  const pricing = computePricing(data.services || [], data.discount);
  const currency = data.currency || "USD";
  const client = data.clientName?.trim() || t("proposal.fallbackClient", language);
  const company = data.company?.trim() || t("proposal.fallbackCompany", language);
  const serviceNames = pricing.lines.map((line) => line.name?.trim()).filter(Boolean);
  const scope = pricing.lines.length
    ? pricing.lines.map((line) => {
        const name = line.name?.trim() || t("copy.serviceFallback", language);
        const description = line.description?.trim() ? ` — ${line.description.trim()}` : "";
        const quantity = new Intl.NumberFormat(localeFor(language)).format(line.quantity);
        return `• ${name}${description} | ${quantity} × ${formatCurrency(line.unitPrice, currency, language)} = ${formatCurrency(line.amount, currency, language)}`;
      }).join("\n")
    : t("copy.scopeFallback", language);
  const discountLine = pricing.discountPercent > 0
    ? `${t("proposal.discount", language, { value: new Intl.NumberFormat(localeFor(language)).format(pricing.discountPercent) })}: −${formatCurrency(pricing.discountAmount, currency, language)}\n`
    : "";
  const paymentTerms = data.paymentTerms?.trim() || t("copy.paymentFallback", language);
  const customTerms = data.termsAndConditions?.trim() || t("copy.termsFallback", language);
  const solution = serviceNames.length
    ? t("solution.prefix", language, { services: listWithAnd(serviceNames, language) })
    : t("solution.empty", language);
  const sections = [
    t("copy.title", language, { company: company.toLocaleUpperCase(localeFor(language)) }),
    t("copy.preparedFor", language, { client }),
    "",
    t("copy.challenge", language).toLocaleUpperCase(localeFor(language)),
    plainProblemSummary(data.notes, language),
    "",
    t("copy.solution", language).toLocaleUpperCase(localeFor(language)),
    solution,
    "",
    t("copy.scope", language).toLocaleUpperCase(localeFor(language)),
    scope,
    "",
    t("copy.investment", language).toLocaleUpperCase(localeFor(language)),
    `${t("copy.subtotal", language)}: ${formatCurrency(pricing.subtotal, currency, language)}`,
    discountLine.trimEnd(),
    `${t("copy.total", language)}: ${formatCurrency(pricing.total, currency, language)}`,
    "",
    t("copy.timeline", language).toLocaleUpperCase(localeFor(language)),
    formatTimeline(data.startDate, data.weeks, language),
    "",
    t("copy.paymentTerms", language).toLocaleUpperCase(localeFor(language)),
    paymentTerms,
    "",
    t("copy.terms", language).toLocaleUpperCase(localeFor(language)),
    customTerms,
    "",
    t("copy.nextStep", language).toLocaleUpperCase(localeFor(language)),
    t("copy.nextStepText", language),
  ];
  if (data.includeSignature !== false) {
    sections.push(
      "",
      t("copy.acceptance", language).toLocaleUpperCase(localeFor(language)),
      t("copy.client", language, { client, company }),
      `${t("copy.clientSignature", language)}: ______________________________    ${t("proposal.signatureDate", language)}: ______________`,
      `${t("copy.providerSignature", language)}: _____________________    ${t("proposal.signatureDate", language)}: ______________`,
    );
  }
  return sections.filter((line, index, lines) => !(line === "" && lines[index - 1] === "")).join("\n").trim();
}
