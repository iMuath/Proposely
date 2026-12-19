import { jsPDF } from "jspdf";
import { computePricing, formatCurrency, formatTimeline, plainProblemSummary } from "./proposal.js";
import { getTheme } from "./themes.js";

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 17;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BODY_SIZE = 9;
const BODY_LEADING = 4.1;

function rgb(hex) {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16));
}

function setTextColor(doc, hex) {
  doc.setTextColor(...rgb(hex));
}

function solutionSentence(services) {
  const names = services.map((service) => service.name?.trim()).filter(Boolean);
  if (!names.length) return "We’ll shape a focused engagement around the needs and outcomes described in your brief.";
  const joined = names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
  return `We’ll address your priorities with a focused engagement covering ${joined}. Each step is designed to bring your brief into a clearer, more useful outcome.`;
}

function safeName(value) {
  return String(value || "Client").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "Client";
}

export function createProposalPdf(data) {
  const theme = getTheme(data.theme);
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const pricing = computePricing(data.services || [], data.discount);
  const currency = data.currency || "USD";
  const company = data.company?.trim() || "Company";
  const client = data.clientName?.trim() || "Client name";
  const titleFont = theme.display === "serif" ? "times" : "helvetica";
  const regularFont = "helvetica";
  const accent = theme.accentRgb;
  let y = 18;

  doc.setProperties({ title: `Proposal for ${company}`, subject: "Project proposal", author: "Proposely" });
  doc.setFillColor(...rgb(theme.paper));
  doc.rect(0, 0, PAGE_W, PAGE_H, "F");

  const setThemeColor = (color) => setTextColor(doc, color);
  const ensureSpace = (height) => {
    if (y + height <= PAGE_H - MARGIN) return;
    doc.addPage("a4", "portrait");
    doc.setFillColor(...rgb(theme.paper));
    doc.rect(0, 0, PAGE_W, PAGE_H, "F");
    y = 19;
    doc.setFont(regularFont, "bold");
    doc.setFontSize(8);
    setThemeColor(theme.muted);
    doc.text(`PROPOSAL FOR ${company.toUpperCase()} · CONTINUED`, MARGIN, y);
    y += 11;
  };
  const drawWrapped = (text, x, width, { size = BODY_SIZE, color = theme.text, font = regularFont, style = "normal", leading = BODY_LEADING } = {}) => {
    doc.setFont(font, style);
    doc.setFontSize(size);
    setThemeColor(color);
    const lines = doc.splitTextToSize(String(text || "—"), width);
    for (const line of lines) {
      ensureSpace(leading);
      doc.text(line, x, y);
      y += leading;
    }
    return lines.length;
  };
  const drawSection = (number, heading, estimate = 16, x = MARGIN) => {
    ensureSpace(estimate);
    doc.setFont(regularFont, "bold");
    doc.setFontSize(8);
    doc.setTextColor(...accent);
    doc.text(number, x, y);
    setThemeColor(theme.ink);
    doc.text(heading.toUpperCase(), x + 8, y);
    y += 6;
  };
  const drawRule = () => {
    doc.setDrawColor(...rgb(theme.line));
    doc.setLineWidth(0.3);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  };

  doc.setFont(regularFont, "bold");
  doc.setFontSize(8);
  setThemeColor(theme.muted);
  doc.text("PROPOSELY  /  PROJECT PROPOSAL", MARGIN, y);
  doc.text("PROPOSAL · 001", PAGE_W - MARGIN, y, { align: "right" });
  y += 13;

  doc.setFont(titleFont, "normal");
  doc.setFontSize(26);
  setThemeColor(theme.ink);
  doc.text("A thoughtful way forward.", MARGIN, y);
  y += 10;

  doc.setFont(regularFont, "bold");
  doc.setFontSize(11);
  setThemeColor(theme.ink);
  doc.text(company, MARGIN, y);
  doc.setFont(regularFont, "normal");
  doc.setFontSize(8.5);
  setThemeColor(theme.muted);
  doc.text(`Prepared for ${client}`, MARGIN, y + 5);
  doc.text(new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date()), PAGE_W - MARGIN, y + 5, { align: "right" });
  y += 12;
  drawRule();
  y += 8;

  drawSection("01", "The challenge");
  drawWrapped(plainProblemSummary(data.notes), MARGIN + 8, CONTENT_W - 8);
  y += 3;
  drawSection("02", "Our approach");
  drawWrapped(solutionSentence(data.services || []), MARGIN + 8, CONTENT_W - 8);
  y += 3;

  drawSection("03", "Scope & investment");
  doc.setFont(regularFont, "bold");
  doc.setFontSize(7);
  setThemeColor(theme.muted);
  doc.text("SERVICE / DELIVERABLE", MARGIN + 8, y);
  doc.text("QTY × RATE", 151, y, { align: "right" });
  doc.text("AMOUNT", PAGE_W - MARGIN, y, { align: "right" });
  y += 3;
  drawRule();
  y += 4;

  const lines = pricing.lines.length ? pricing.lines : [{ name: "Scope to be agreed together", description: "", quantity: 0, unitPrice: 0, amount: 0 }];
  for (const line of lines) {
    const rowStart = y;
    const nameLines = doc.splitTextToSize(line.name?.trim() || "Untitled service", 91);
    const descLines = line.description?.trim() ? doc.splitTextToSize(line.description.trim(), 91) : [];
    const rowHeight = Math.max(10, nameLines.length * 3.7 + descLines.length * 3.4 + 3);
    ensureSpace(rowHeight + 2);
    const currentY = y;
    doc.setFont(regularFont, "bold");
    doc.setFontSize(9);
    setThemeColor(theme.ink);
    doc.text(nameLines, MARGIN + 8, currentY + 3.4);
    if (descLines.length) {
      doc.setFont(regularFont, "normal");
      doc.setFontSize(7.5);
      setThemeColor(theme.muted);
      doc.text(descLines, MARGIN + 8, currentY + 3.4 + nameLines.length * 3.7);
    }
    doc.setFont(regularFont, "normal");
    doc.setFontSize(8);
    setThemeColor(theme.text);
    doc.text(`${line.quantity} × ${formatCurrency(line.unitPrice, currency)}`, 151, currentY + 4, { align: "right" });
    doc.setFont(regularFont, "bold");
    setThemeColor(theme.ink);
    doc.text(formatCurrency(line.amount, currency), PAGE_W - MARGIN, currentY + 4, { align: "right" });
    y = Math.max(rowStart + rowHeight, currentY + 9);
    drawRule();
    y += 2;
  }

  ensureSpace(29);
  const totalX = PAGE_W - MARGIN - 58;
  const drawTotal = (label, value, { bold = false, color = theme.text, size = 8.5 } = {}) => {
    doc.setFont(regularFont, bold ? "bold" : "normal");
    doc.setFontSize(size);
    setThemeColor(color);
    doc.text(label, totalX, y);
    doc.text(value, PAGE_W - MARGIN, y, { align: "right" });
    y += 4.5;
  };
  drawTotal("Subtotal", formatCurrency(pricing.subtotal, currency));
  drawTotal(`Discount (${pricing.discountPercent}%)`, `-${formatCurrency(pricing.discountAmount, currency)}`, { color: theme.accent });
  drawRule();
  y += 4;
  drawTotal("Total investment", formatCurrency(pricing.total, currency), { bold: true, color: theme.accent, size: 11 });
  y += 2;

  const halfWidth = (CONTENT_W - 12) / 2;
  const columnStart = y;
  drawSection("04", "Timeline", 10, MARGIN);
  const timelineY = y;
  drawWrapped(formatTimeline(data.startDate, data.weeks), MARGIN + 8, halfWidth - 8, { size: 8, leading: 3.6 });
  const timelineBottom = y;
  y = columnStart;
  drawSection("05", "Payment terms", 10, MARGIN + halfWidth + 12);
  drawWrapped(data.paymentTerms?.trim() || "Payment terms to be agreed.", MARGIN + halfWidth + 12, halfWidth - 8, { size: 8, leading: 3.6 });
  y = Math.max(timelineBottom, y) + 3;

  drawSection("06", "Terms & conditions");
  drawWrapped(data.termsAndConditions?.trim() || "No additional terms specified.", MARGIN + 8, CONTENT_W - 8, { size: 8, leading: 3.6 });
  y += 3;
  ensureSpace(17);
  doc.setFillColor(...rgb(theme.accentSoft));
  doc.roundedRect(MARGIN, y, CONTENT_W, 14, 1.2, 1.2, "F");
  doc.setFont(regularFont, "bold");
  doc.setFontSize(7);
  doc.setTextColor(...accent);
  doc.text("THE NEXT STEP", MARGIN + 4, y + 5);
  doc.setFont(regularFont, "normal");
  doc.setFontSize(8);
  setThemeColor(theme.text);
  doc.text("Reply with approval to confirm the scope and start date.", MARGIN + 4, y + 10);
  y += 20;

  if (data.includeSignature !== false) {
    ensureSpace(27);
    doc.setFont(regularFont, "bold");
    doc.setFontSize(7);
    setThemeColor(theme.ink);
    doc.text("ACCEPTANCE & SIGNATURES", MARGIN, y);
    y += 8;
    const gutter = 12;
    const colW = (CONTENT_W - gutter) / 2;
    const sigY = y + 4;
    doc.setDrawColor(...rgb(theme.line));
    doc.line(MARGIN, sigY, MARGIN + colW, sigY);
    doc.line(MARGIN + colW + gutter, sigY, PAGE_W - MARGIN, sigY);
    doc.setFont(regularFont, "normal");
    doc.setFontSize(7);
    setThemeColor(theme.muted);
    doc.text(`Client · ${client}`, MARGIN, sigY + 4);
    doc.text("Signature / date", MARGIN, sigY + 8);
    doc.text("Service provider", MARGIN + colW + gutter, sigY + 4);
    doc.text("Signature / date", MARGIN + colW + gutter, sigY + 8);
  }

  const bytes = new Uint8Array(doc.output("arraybuffer"));
  return {
    bytes,
    pageCount: doc.getNumberOfPages(),
    filename: `${safeName(company)}-proposal.pdf`,
  };
}
