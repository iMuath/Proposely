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

export function formatCurrency(amount, currency = "USD") {
  const validCurrency = /^[A-Z]{3}$/.test(currency) ? currency : "USD";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: validCurrency,
      maximumFractionDigits: 2,
    }).format(safeNumber(amount));
  } catch {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(safeNumber(amount));
  }
}

export function plainProblemSummary(notes) {
  const cleaned = String(notes || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return "We’ll shape the work around the challenge and priorities you share with us.";
  const sentences = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [cleaned];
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

function displayDate(date) {
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(date);
}

export function formatTimeline(startDate, weeks) {
  const start = parseLocalDate(startDate);
  if (!start) return "Start date to be confirmed";
  const duration = Math.max(0, safeNumber(weeks));
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + Math.round(duration * 7));
  const weekLabel = `${duration} ${duration === 1 ? "week" : "weeks"}`;
  return `${displayDate(start)} — ${displayDate(end)} · ${weekLabel}`;
}

function listWithAnd(items) {
  if (items.length < 2) return items[0] || "the agreed services";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function buildProposalText(data) {
  const pricing = computePricing(data.services || [], data.discount);
  const currency = data.currency || "USD";
  const client = data.clientName?.trim() || "Client name";
  const company = data.company?.trim() || "Company";
  const serviceNames = pricing.lines.map((line) => line.name?.trim()).filter(Boolean);
  const scope = pricing.lines.length
    ? pricing.lines.map((line) => {
        const name = line.name?.trim() || "Service";
        const description = line.description?.trim() ? ` — ${line.description.trim()}` : "";
        return `• ${name}${description} | ${line.quantity} × ${formatCurrency(line.unitPrice, currency)} = ${formatCurrency(line.amount, currency)}`;
      }).join("\n")
    : "Scope to be agreed together.";
  const discountLine = pricing.discountPercent > 0
    ? `Discount (${pricing.discountPercent}%): −${formatCurrency(pricing.discountAmount, currency)}\n`
    : "";
  const paymentTerms = data.paymentTerms?.trim() || "Payment terms to be agreed.";
  const customTerms = data.termsAndConditions?.trim() || "No additional terms specified.";
  const sections = [
    `PROPOSAL FOR ${company.toUpperCase()}`,
    `Prepared for ${client}`,
    "",
    "THE CHALLENGE",
    plainProblemSummary(data.notes),
    "",
    "PROPOSED SOLUTION",
    serviceNames.length
      ? `We’ll address your priorities with a focused engagement covering ${listWithAnd(serviceNames)}. The work is shaped around the needs and outcomes described in your brief.`
      : "We’ll shape a focused engagement around the needs and outcomes described in your brief.",
    "",
    "SCOPE",
    scope,
    "",
    "INVESTMENT",
    `Subtotal: ${formatCurrency(pricing.subtotal, currency)}`,
    discountLine.trimEnd(),
    `Total: ${formatCurrency(pricing.total, currency)}`,
    "",
    "TIMELINE",
    formatTimeline(data.startDate, data.weeks),
    "",
    "PAYMENT TERMS",
    paymentTerms,
    "",
    "TERMS & CONDITIONS",
    customTerms,
    "",
    "NEXT STEP",
    "Review this proposal and reply with approval to confirm the scope and start date.",
  ];
  if (data.includeSignature !== false) {
    sections.push(
      "",
      "ACCEPTANCE & SIGNATURES",
      `Client: ${client} · ${company}`,
      "Client signature: ______________________________    Date: ______________",
      "Service provider signature: _____________________    Date: ______________",
    );
  }
  return sections.filter((line, index, lines) => !(line === "" && lines[index - 1] === "")).join("\n").trim();
}
