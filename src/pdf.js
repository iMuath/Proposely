import { jsPDF } from "jspdf";
import { computePricing, formatCurrency, formatTimeline, plainProblemSummary } from "./proposal.js";
import { getTheme } from "./themes.js";
import { t } from "./i18n.js";
import { getLogoSettings } from "./logo-layout.js";

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 17;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BODY_SIZE = 9;

function rgb(hex) {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16));
}

function setTextColor(doc, hex) {
  doc.setTextColor(...rgb(hex));
}

function drawLogo(doc, dataUrl, x, y, maxWidth, maxHeight) {
  if (!dataUrl) return;
  const { width: sourceWidth, height: sourceHeight } = doc.getImageProperties(dataUrl);
  if (!sourceWidth || !sourceHeight) return;
  const scale = Math.min(maxWidth / sourceWidth, maxHeight / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  doc.addImage(dataUrl, "PNG", x + (maxWidth - width) / 2, y + (maxHeight - height) / 2, width, height, undefined, "FAST");
}

function listServices(services, language) {
  const names = services.map((service) => service.name?.trim()).filter(Boolean);
  if (!names.length) return t("solution.empty", language);
  const joined = names.length === 1 ? names[0] : language === "ar"
    ? names.length === 2 ? `${names[0]} و${names[1]}` : `${names.slice(0, -1).join("، ")}، و${names.at(-1)}`
    : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
  return t("solution.prefix", language, { services: joined });
}

function safeName(value) {
  const slug = String(value || "Client").normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  return slug || "Client";
}

export function createProposalPdf(data, arabicFontBase64 = null) {
  const language = data.language === "ar" ? "ar" : "en";
  const rtl = language === "ar";
  if (rtl && !arabicFontBase64) throw new Error("Arabic PDF export needs the bundled Arabic font.");
  const theme = getTheme(data.theme);
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const pricing = computePricing(data.services || [], data.discount);
  const currency = data.currency || "USD";
  const company = data.company?.trim() || t("proposal.fallbackCompany", language);
  const client = data.clientName?.trim() || t("proposal.fallbackClient", language);
  const locale = rtl ? "ar-SA" : "en-US";
  const titleFont = !rtl && theme.display === "serif" ? "times" : "helvetica";
  const arabicFont = "NotoNaskhArabic";
  const regularFont = rtl ? arabicFont : "helvetica";
  const accent = theme.accentRgb;
  const bodyLeading = rtl ? 4.65 : 4.1;
  let y = 18;

  if (rtl) {
    doc.addFileToVFS("NotoNaskhArabic-Regular.ttf", arabicFontBase64);
    doc.addFont("NotoNaskhArabic-Regular.ttf", arabicFont, "normal");
    doc.setR2L(true);
  }

  const setFont = (font = regularFont, style = "normal") => doc.setFont(rtl ? arabicFont : font, rtl ? "normal" : style);
  const putText = (text, x, atY, align = rtl ? "right" : "left") => {
    const options = rtl ? { align, isInputRtl: true, isOutputRtl: true, isSymmetricSwapping: true } : { align };
    const pdfText = Array.isArray(text) ? text.map((line) => String(line ?? "")) : String(text ?? "");
    doc.text(pdfText, x, atY, options);
  };
  const tr = (key, values) => t(key, language, values);
  const numberFormat = new Intl.NumberFormat(locale);

  doc.setProperties({ title: rtl ? `عرض مقدم إلى ${company}` : `Proposal for ${company}`, subject: rtl ? "عرض مشروع" : "Project proposal", author: "Proposely" });
  doc.setFillColor(...rgb(theme.paper));
  doc.rect(0, 0, PAGE_W, PAGE_H, "F");

  const setThemeColor = (color) => setTextColor(doc, color);
  const ensureSpace = (height) => {
    if (y + height <= PAGE_H - MARGIN) return;
    doc.addPage("a4", "portrait");
    doc.setFillColor(...rgb(theme.paper));
    doc.rect(0, 0, PAGE_W, PAGE_H, "F");
    y = 19;
    setFont(regularFont, "bold");
    doc.setFontSize(8);
    setThemeColor(theme.muted);
    putText(`${tr("proposal.for")} ${company.toLocaleUpperCase(locale)} · CONTINUED`, rtl ? PAGE_W - MARGIN : MARGIN, y);
    y += 11;
  };
  const drawWrapped = (text, x, width, { size = BODY_SIZE, color = theme.text, font = regularFont, style = "normal", leading = bodyLeading } = {}) => {
    setFont(font, style);
    doc.setFontSize(size);
    setThemeColor(color);
    const lines = doc.splitTextToSize(String(text || "—"), width);
    for (const line of lines) {
      ensureSpace(leading);
      putText(line, rtl ? x + width : x, y);
      y += leading;
    }
    return lines.length;
  };
  const drawSection = (number, heading, estimate = 16, edge = rtl ? PAGE_W - MARGIN : MARGIN) => {
    ensureSpace(estimate);
    setFont(regularFont, "bold");
    doc.setFontSize(rtl ? 9 : 8);
    doc.setTextColor(...accent);
    putText(number, edge, y);
    setThemeColor(theme.ink);
    doc.setFontSize(rtl ? 11 : 8);
    putText(heading, rtl ? edge - 9 : edge + 8, y);
    y += rtl ? 7 : 6;
  };
  const drawRule = () => {
    doc.setDrawColor(...rgb(theme.line));
    doc.setLineWidth(0.3);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  };

  const logoSlots = { left: [], center: [], right: [] };
  const logoBoxWidth = 24;
  const logoBoxHeight = 12;
  for (const role of ["providerLogo", "clientLogo"]) {
    if (!data[role]) continue;
    const settings = getLogoSettings(data, role, language);
    const scale = settings.scalePercent / 100;
    logoSlots[settings.slot].push({ dataUrl: data[role], width: logoBoxWidth * scale, height: logoBoxHeight * scale });
  }
  const logoBandY = 7;
  for (const [slot, logos] of Object.entries(logoSlots)) {
    if (!logos.length) continue;
    const gap = 4;
    const groupWidth = logos.reduce((total, logo) => total + logo.width, 0) + gap * (logos.length - 1);
    let x = slot === "left" ? MARGIN : slot === "right" ? PAGE_W - MARGIN - groupWidth : (PAGE_W - groupWidth) / 2;
    for (const logo of logos) {
      drawLogo(doc, logo.dataUrl, x, logoBandY + (18 - logo.height) / 2, logo.width, logo.height);
      x += logo.width + gap;
    }
  }

  setFont(regularFont, "bold");
  doc.setFontSize(rtl ? 9 : 8);
  setThemeColor(theme.muted);
  y = data.providerLogo || data.clientLogo ? 28 : 18;
  putText("PROPOSELY  /  PROJECT PROPOSAL", rtl ? PAGE_W - MARGIN : MARGIN, y, rtl ? "right" : "left");
  putText(`${tr("proposal.number")} · 001`, rtl ? MARGIN : PAGE_W - MARGIN, y, rtl ? "left" : "right");
  y += 13;

  setFont(rtl ? arabicFont : titleFont, "normal");
  doc.setFontSize(rtl ? 22 : 26);
  setThemeColor(theme.ink);
  putText(rtl ? "خطوة مدروسة نحو الأفضل." : "A thoughtful way forward.", rtl ? PAGE_W - MARGIN : MARGIN, y);
  y += 10;

  setFont(regularFont, "bold");
  doc.setFontSize(rtl ? 13 : 11);
  setThemeColor(theme.ink);
  putText(company, rtl ? PAGE_W - MARGIN : MARGIN, y);
  setFont(regularFont, "normal");
  doc.setFontSize(rtl ? 10 : 8.5);
  setThemeColor(theme.muted);
  putText(tr("proposal.preparedFor", { client }), rtl ? PAGE_W - MARGIN : MARGIN, y + 5);
  putText(new Intl.DateTimeFormat(locale, { month: "long", day: "numeric", year: "numeric" }).format(new Date()), rtl ? MARGIN : PAGE_W - MARGIN, y + 5, rtl ? "left" : "right");
  y += 12;
  drawRule();
  y += 7;

  drawSection("01", tr("proposal.challenge"));
  drawWrapped(plainProblemSummary(data.notes, language), MARGIN + 8, CONTENT_W - 16, { size: rtl ? 10 : BODY_SIZE });
  y += 2;
  drawSection("02", tr("proposal.approach"));
  drawWrapped(listServices(data.services || [], language), MARGIN + 8, CONTENT_W - 16, { size: rtl ? 10 : BODY_SIZE });
  y += 2;

  drawSection("03", tr("proposal.scopeInvestment"));
  const serviceEdge = rtl ? PAGE_W - MARGIN - 8 : MARGIN + 8;
  const qtyEdge = rtl ? 88 : 151;
  const amountEdge = rtl ? MARGIN + 42 : PAGE_W - MARGIN;
  setFont(regularFont, "bold");
  doc.setFontSize(rtl ? 8 : 7);
  setThemeColor(theme.muted);
  putText(tr("proposal.serviceDeliverable"), serviceEdge, y);
  putText(tr("proposal.qtyRate"), qtyEdge, y, rtl ? "center" : "right");
  putText(tr("proposal.amount"), amountEdge, y, "right");
  y += 3;
  drawRule();
  y += 4;

  const lines = pricing.lines.length ? pricing.lines : [{ name: tr("copy.scopeFallback"), description: "", quantity: 0, unitPrice: 0, amount: 0 }];
  for (const line of lines) {
    const rowStart = y;
    const name = line.name?.trim() || tr("proposal.fallbackService");
    const description = line.description?.trim() || "";
    const nameLines = doc.splitTextToSize(name, 91);
    const descLines = description ? doc.splitTextToSize(description, 91) : [];
    const rowHeight = Math.max(10, nameLines.length * (rtl ? 4.1 : 3.7) + descLines.length * (rtl ? 3.8 : 3.4) + 3);
    ensureSpace(rowHeight + 2);
    const currentY = y;
    setFont(regularFont, "bold");
    doc.setFontSize(rtl ? 10 : 9);
    setThemeColor(theme.ink);
    putText(nameLines, serviceEdge, currentY + (rtl ? 4.1 : 3.4));
    if (descLines.length) {
      setFont(regularFont, "normal");
      doc.setFontSize(rtl ? 9 : 7.5);
      setThemeColor(theme.muted);
      putText(descLines, serviceEdge, currentY + (rtl ? 4.1 : 3.4) + nameLines.length * (rtl ? 4.1 : 3.7));
    }
    setFont(regularFont, "normal");
    doc.setFontSize(rtl ? 9 : 8);
    setThemeColor(theme.text);
    const quantity = numberFormat.format(line.quantity);
    putText(`${quantity} × ${formatCurrency(line.unitPrice, currency, language)}`, qtyEdge, currentY + 4, rtl ? "center" : "right");
    setFont(regularFont, "bold");
    setThemeColor(theme.ink);
    putText(formatCurrency(line.amount, currency, language), amountEdge, currentY + 4, "right");
    y = Math.max(rowStart + rowHeight, currentY + 9);
    drawRule();
    y += 2;
  }

  ensureSpace(29);
  const totalLabelX = rtl ? MARGIN : PAGE_W - MARGIN - 58;
  const totalValueX = rtl ? MARGIN + 61 : PAGE_W - MARGIN;
  const drawTotal = (label, value, { bold = false, color = theme.text, size = rtl ? 9 : 8.5 } = {}) => {
    setFont(regularFont, bold ? "bold" : "normal");
    doc.setFontSize(size);
    setThemeColor(color);
    putText(label, totalLabelX, y, rtl ? "left" : "left");
    putText(value, totalValueX, y, rtl ? "left" : "right");
    y += rtl ? 5 : 4.5;
  };
  drawTotal(tr("proposal.subtotal"), formatCurrency(pricing.subtotal, currency, language));
  drawTotal(tr("proposal.discount", { value: numberFormat.format(pricing.discountPercent) }), `−${formatCurrency(pricing.discountAmount, currency, language)}`, { color: theme.accent });
  drawRule();
  y += 4;
  drawTotal(tr("proposal.total"), formatCurrency(pricing.total, currency, language), { bold: true, color: theme.accent, size: rtl ? 11 : 11 });
  y += 2;

  const halfWidth = (CONTENT_W - 12) / 2;
  const columnStart = y;
  const leftCol = MARGIN;
  const rightCol = MARGIN + halfWidth + 12;
  const timelineX = rtl ? rightCol : leftCol;
  const paymentX = rtl ? leftCol : rightCol;
  const timelineEdge = rtl ? timelineX + halfWidth : timelineX;
  const paymentEdge = rtl ? paymentX + halfWidth : paymentX;
  drawSection("04", tr("proposal.timeline"), 10, timelineEdge);
  const timelineY = y;
  drawWrapped(formatTimeline(data.startDate, data.weeks, language), timelineX + 8, halfWidth - 8, { size: rtl ? 9 : 8, leading: rtl ? 4.3 : 3.6 });
  const timelineBottom = y;
  y = columnStart;
  drawSection("05", tr("proposal.paymentTerms"), 10, paymentEdge);
  drawWrapped(data.paymentTerms?.trim() || tr("proposal.fallbackPayment"), paymentX + 8, halfWidth - 8, { size: rtl ? 9 : 8, leading: rtl ? 4.3 : 3.6 });
  y = Math.max(timelineBottom, y) + 3;

  drawSection("06", tr("proposal.terms"));
  drawWrapped(data.termsAndConditions?.trim() || tr("proposal.fallbackTerms"), MARGIN + 8, CONTENT_W - 16, { size: rtl ? 9 : 8, leading: rtl ? 4.2 : 3.6 });
  y += 3;
  ensureSpace(19);
  doc.setFillColor(...rgb(theme.accentSoft));
  doc.roundedRect(MARGIN, y, CONTENT_W, 15, 1.2, 1.2, "F");
  setFont(regularFont, "bold");
  doc.setFontSize(rtl ? 8 : 7);
  doc.setTextColor(...accent);
  putText(tr("proposal.nextStep"), rtl ? PAGE_W - MARGIN - 4 : MARGIN + 4, y + 5);
  setFont(regularFont, "normal");
  doc.setFontSize(rtl ? 9 : 8);
  setThemeColor(theme.text);
  drawWrapped(tr("proposal.nextStepCopy"), MARGIN + 38, CONTENT_W - 43, { size: rtl ? 9 : 8, leading: rtl ? 4.2 : 4.1 });
  y += 19;

  if (data.includeSignature !== false) {
    ensureSpace(27);
    setFont(regularFont, "bold");
    doc.setFontSize(rtl ? 9 : 7);
    setThemeColor(theme.ink);
    putText(tr("proposal.acceptance"), rtl ? PAGE_W - MARGIN : MARGIN, y);
    y += 8;
    const gutter = 12;
    const colW = (CONTENT_W - gutter) / 2;
    const sigY = y + 4;
    const leftX = MARGIN;
    const rightX = MARGIN + colW + gutter;
    doc.setDrawColor(...rgb(theme.line));
    doc.line(leftX, sigY, leftX + colW, sigY);
    doc.line(rightX, sigY, PAGE_W - MARGIN, sigY);
    setFont(regularFont, "normal");
    doc.setFontSize(rtl ? 8 : 7);
    setThemeColor(theme.muted);
    const clientX = rtl ? rightX + colW : leftX;
    const providerX = rtl ? leftX + colW : rightX;
    putText(`${tr("proposal.clientSignature")} · ${client}`, clientX, sigY + 4);
    putText(tr("proposal.signatureDate"), clientX, sigY + 8);
    putText(tr("proposal.provider"), providerX, sigY + 4);
    putText(tr("proposal.signatureDate"), providerX, sigY + 8);
  }

  const bytes = new Uint8Array(doc.output("arraybuffer"));
  return {
    bytes,
    pageCount: doc.getNumberOfPages(),
    filename: `${safeName(company)}-proposal.pdf`,
  };
}
