import { buildProposalText, computePricing, formatCurrency, formatTimeline, plainProblemSummary } from "./proposal.js";
import { createProposalPdf } from "./pdf.js";
import { THEMES } from "./themes.js";
import { t } from "./i18n.js";
import { logoFileToPngDataUrl } from "./logos.js";
import { getLogoSettings, normalizeLogoScale } from "./logo-layout.js";
import "./styles.css";

const icon = (name, size = 18) => {
  const paths = {
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
};

const englishSample = {
  clientName: "Mara Chen",
  company: "Fieldwork Coffee",
  notes: "Our website is hard to update and doesn’t reflect the care we put into the shop. Most new customers find us on social, but they can’t easily see the menu, learn about our beans, or order ahead. We’d like a more considered online presence before the spring launch.",
  services: [
    { id: crypto.randomUUID(), name: "Discovery & direction", description: "A focused workshop, customer journey, and creative direction.", quantity: 1, unitPrice: 1200 },
    { id: crypto.randomUUID(), name: "Website design", description: "Responsive design for the home, menu, and story pages.", quantity: 1, unitPrice: 2850 },
    { id: crypto.randomUUID(), name: "Build & handoff", description: "Implementation, content setup, and team walkthrough.", quantity: 1, unitPrice: 1950 },
  ],
  startDate: "2027-01-11", weeks: 5,
  paymentTerms: "50% to begin, 50% on delivery. Invoices are due within 14 days.",
  termsAndConditions: "This proposal is valid for 30 days. Changes outside the agreed scope will be quoted separately before work begins.",
  includeSignature: true, discount: 8, currency: "USD", theme: "editorial", providerLogo: "", clientLogo: "",
  providerLogoScale: 100, clientLogoScale: 100, providerLogoPosition: "start", clientLogoPosition: "end",
};

const arabicSample = {
  clientName: "ليلى القحطاني",
  company: "مقهى جذور",
  notes: "يحتاج موقعنا إلى تحديث مستمر، لكنه لا يعكس العناية التي نقدمها في المقهى. يتعرف معظم عملائنا الجدد علينا عبر وسائل التواصل، لكنهم لا يجدون القائمة أو معلومات البن بسهولة، ولا يمكنهم الطلب مسبقًا. نرغب في حضور رقمي أكثر تميزًا قبل إطلاق الموسم الجديد.",
  services: [
    { id: crypto.randomUUID(), name: "الاكتشاف والتوجه الإبداعي", description: "ورشة عمل مركّزة ورسم رحلة العميل ووضع التوجه الإبداعي.", quantity: 1, unitPrice: 1200 },
    { id: crypto.randomUUID(), name: "تصميم الموقع", description: "تصميم متجاوب للصفحة الرئيسية والقائمة وقصة المقهى.", quantity: 1, unitPrice: 2850 },
    { id: crypto.randomUUID(), name: "التطوير والتسليم", description: "التنفيذ وإعداد المحتوى وشرح الموقع لفريق العمل.", quantity: 1, unitPrice: 1950 },
  ],
  startDate: "2027-01-11", weeks: 5,
  paymentTerms: "50٪ عند البدء، و50٪ عند التسليم. تستحق الفواتير خلال 14 يومًا.",
  termsAndConditions: "يسري هذا العرض لمدة 30 يومًا. وتُسعّر أي تعديلات خارج النطاق المتفق عليه بصورة مستقلة قبل بدء العمل.",
  includeSignature: true, discount: 8, currency: "USD", theme: "editorial", providerLogo: "", clientLogo: "",
  providerLogoScale: 100, clientLogoScale: 100, providerLogoPosition: "start", clientLogoPosition: "end",
};

const app = document.querySelector("#app");
const state = { ...structuredClone(englishSample), language: "en" };
let sampleUntouched = true;
let arabicFontBase64;

const tr = (key, values) => t(key, state.language, values);
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const locale = () => state.language === "ar" ? "ar-SA" : "en-US";
const logoAccept = "image/png,image/jpeg,image/webp";

function logoInputMarkup(role) {
  const provider = role === "providerLogo";
  const inputId = provider ? "provider-logo-input" : "client-logo-input";
  const label = tr(provider ? "logos.provider" : "logos.client");
  const scaleKey = `${role}Scale`;
  const positionKey = `${role}Position`;
  const image = state[role]
    ? `<img src="${escapeHtml(state[role])}" alt="${escapeHtml(label)}" />`
    : `<span class="logo-empty">${tr("logos.empty")}</span>`;
  return `<div class="logo-control">
    <label class="field-label" for="${inputId}">${escapeHtml(label)}</label>
    <div class="logo-preview" data-logo-preview="${role}">${image}</div>
    <input class="text-input logo-file-input" id="${inputId}" type="file" accept="${logoAccept}" data-logo-input="${role}" aria-describedby="${inputId}-hint" />
    <div class="logo-layout-controls">
      <label class="field-label" for="${inputId}-scale">${tr("logos.size")}</label>
      <div class="logo-scale-control"><input id="${inputId}-scale" type="range" min="50" max="150" step="10" value="${normalizeLogoScale(state[scaleKey])}" data-logo-setting="${scaleKey}" aria-describedby="${inputId}-scale-hint" /><output data-logo-scale-value="${role}">${normalizeLogoScale(state[scaleKey])}%</output></div>
      <span class="logo-layout-hint" id="${inputId}-scale-hint">${tr("logos.sizeHint")}</span>
      <label class="field-label" for="${inputId}-position">${tr("logos.position")}</label>
      <select class="text-input select-input logo-position-select" id="${inputId}-position" data-logo-setting="${positionKey}"><option value="start" ${state[positionKey] === "start" ? "selected" : ""}>${tr("logos.position.start")}</option><option value="center" ${state[positionKey] === "center" ? "selected" : ""}>${tr("logos.position.center")}</option><option value="end" ${state[positionKey] === "end" ? "selected" : ""}>${tr("logos.position.end")}</option></select>
    </div>
    <div class="logo-control-footer"><p class="logo-hint" id="${inputId}-hint">${tr("logos.hint")}</p><button class="logo-clear" type="button" data-clear-logo="${role}" ${state[role] ? "" : "hidden"}>${tr("logos.remove")}</button></div>
  </div>`;
}

function updateLogoControl(role) {
  const preview = document.querySelector(`[data-logo-preview="${role}"]`);
  const clearButton = document.querySelector(`[data-clear-logo="${role}"]`);
  if (!preview || !clearButton) return;
  const label = tr(role === "providerLogo" ? "logos.provider" : "logos.client");
  preview.innerHTML = state[role]
    ? `<img src="${escapeHtml(state[role])}" alt="${escapeHtml(label)}" />`
    : `<span class="logo-empty">${tr("logos.empty")}</span>`;
  clearButton.hidden = !state[role];
}

function proposalLogoBand() {
  const slots = { left: [], center: [], right: [] };
  let maxScale = 0;
  for (const role of ["providerLogo", "clientLogo"]) {
    if (!state[role]) continue;
    const settings = getLogoSettings(state, role, state.language);
    maxScale = Math.max(maxScale, settings.scalePercent);
    slots[settings.slot].push(`<img class="proposal-logo" src="${escapeHtml(state[role])}" alt="${escapeHtml(tr(role === "providerLogo" ? "logos.provider" : "logos.client"))}" style="--logo-scale:${settings.scalePercent / 100}" />`);
  }
  if (!maxScale) return "";
  const slotMarkup = Object.entries(slots).map(([slot, images]) => `<div class="proposal-logo-slot logo-slot-${slot}">${images.join("")}</div>`).join("");
  return `<div class="proposal-logo-band" style="--logo-band-height:${Math.round(42 * maxScale / 100)}px">${slotMarkup}</div>`;
}

function renderAppShell() {
  const dir = state.language === "ar" ? "rtl" : "ltr";
  document.documentElement.lang = state.language;
  document.documentElement.dir = dir;
  document.title = state.language === "ar" ? "Proposely — استوديو العروض" : "Proposely — Proposal Studio";
  app.innerHTML = `
    <header class="topbar">
      <a class="brand" href="#" aria-label="Proposely">
        <span class="brand-mark"><svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M7 3.75h9l6 6V23a1.25 1.25 0 0 1-1.25 1.25H7A1.25 1.25 0 0 1 5.75 23V5A1.25 1.25 0 0 1 7 3.75Z"/><path d="M16 4v6h6M9.5 15h9M9.5 19h6"/><path d="m19.5 14.75.6 1.65 1.65.6-1.65.6-.6 1.65-.6-1.65-1.65-.6 1.65-.6.6-1.65Z"/></svg></span>
        <span class="brand-name">proposely<span class="brand-period">.</span></span>
      </a>
      <div class="topbar-center"><span class="status-dot"></span><span>${tr("app.proposalStudio")}</span><span class="topbar-divider">/</span><span>${tr("app.draft")}</span></div>
      <div class="topbar-actions">
        <button class="button button-quiet language-button" id="language-button" type="button" aria-label="${tr("app.langSwitchLabel")}">${tr("app.langSwitch")}</button>
        <button class="button button-quiet print-button" id="print-button" type="button">${tr("app.print")}</button>
        <button class="button button-quiet pdf-button" id="pdf-button" type="button">${icon("download", 15)}<span>${tr("app.exportPdf")}</span></button>
        <button class="button button-primary" id="copy-button" type="button">${icon("copy", 16)}<span>${tr("app.copyText")}</span></button>
      </div>
    </header>

    <main class="workspace">
      <aside class="editor" aria-label="${tr("editor.aria")}">
        <div class="editor-heading">
          <div class="eyebrow">${tr("editor.eyebrow")}</div>
          <h1>${tr("editor.title")}<br /><span>${tr("editor.titleEmphasis")}</span></h1>
          <p>${tr("editor.intro")}</p>
        </div>
        <form id="proposal-form" autocomplete="off">
          <section class="form-section theme-section">
            <div class="section-heading"><span class="section-number">01</span><h2>${tr("theme.heading")}</h2></div>
            <div class="theme-options" id="theme-options" role="radiogroup" aria-label="${tr("theme.aria")}"></div>
          </section>
          <section class="form-section logo-section">
            <div class="section-heading"><span class="section-number">02</span><h2>${tr("logos.heading")}</h2></div>
            <div class="logo-upload-grid" id="logo-controls">${logoInputMarkup("providerLogo")}${logoInputMarkup("clientLogo")}</div>
          </section>
          <section class="form-section">
            <div class="section-heading"><span class="section-number">03</span><h2>${tr("client.heading")}</h2></div>
            <label class="field-label" for="client-name">${tr("client.name")}</label>
            <input class="text-input" id="client-name" name="clientName" data-root="clientName" value="${escapeHtml(state.clientName)}" placeholder="${tr("client.namePlaceholder")}" />
            <label class="field-label" for="company">${tr("client.company")}</label>
            <input class="text-input" id="company" name="company" data-root="company" value="${escapeHtml(state.company)}" placeholder="${tr("client.companyPlaceholder")}" />
            <label class="field-label label-with-hint" for="problem-notes"><span>${tr("client.problem")}</span><span class="field-hint">${tr("client.paste")}</span></label>
            <textarea class="text-input textarea-notes" id="problem-notes" name="notes" data-root="notes" rows="5" placeholder="${tr("client.notesPlaceholder")}">${escapeHtml(state.notes)}</textarea>
          </section>

          <section class="form-section services-section">
            <div class="section-heading section-heading-between"><div class="section-title-wrap"><span class="section-number">04</span><h2>${tr("services.heading")}</h2></div><span id="service-count" class="count-pill"></span></div>
            <div id="services-list" class="services-list"></div>
            <button class="add-service" id="add-service" type="button">${icon("plus", 16)}<span>${tr("services.add")}</span></button>
          </section>

          <section class="form-section">
            <div class="section-heading"><span class="section-number">05</span><h2>${tr("timeline.heading")}</h2></div>
            <div class="field-row">
              <div class="field-grow"><label class="field-label" for="start-date">${tr("timeline.startDate")}</label><div class="input-icon-wrap">${icon("calendar", 15)}<input class="text-input date-input" id="start-date" name="startDate" data-root="startDate" type="date" value="${escapeHtml(state.startDate)}" /></div></div>
              <div class="field-weeks"><label class="field-label" for="weeks">${tr("timeline.duration")}</label><div class="number-with-suffix"><input class="text-input" id="weeks" name="weeks" data-root="weeks" type="number" min="0" step="1" value="${escapeHtml(state.weeks)}" /><span>${tr("timeline.weeks")}</span></div></div>
            </div>
          </section>

          <section class="form-section">
            <div class="section-heading"><span class="section-number">06</span><h2>${tr("payment.heading")}</h2></div>
            <div class="field-row field-row-terms">
              <div class="field-grow"><label class="field-label" for="discount">${tr("payment.discount")}</label><div class="number-with-suffix"><input class="text-input" id="discount" name="discount" data-root="discount" type="number" min="0" max="100" step="1" value="${escapeHtml(state.discount)}" /><span>%</span></div></div>
              <div class="field-grow"><label class="field-label" for="currency">${tr("payment.currency")}</label><select class="text-input select-input" id="currency" name="currency" data-root="currency"><option value="USD">USD · $</option><option value="EUR">EUR · €</option><option value="GBP">GBP · £</option><option value="CAD">CAD · $</option><option value="AUD">AUD · $</option></select></div>
            </div>
            <label class="field-label" for="payment-terms">${tr("payment.terms")}</label>
            <textarea class="text-input textarea-terms" id="payment-terms" name="paymentTerms" data-root="paymentTerms" rows="3" placeholder="${tr("payment.placeholder")}">${escapeHtml(state.paymentTerms)}</textarea>
          </section>
          <section class="form-section last-section">
            <div class="section-heading"><span class="section-number">07</span><h2>${tr("terms.heading")}</h2></div>
            <label class="field-label" for="custom-terms">${tr("terms.label")}</label>
            <textarea class="text-input textarea-custom-terms" id="custom-terms" name="termsAndConditions" data-root="termsAndConditions" rows="4" placeholder="${tr("terms.placeholder")}">${escapeHtml(state.termsAndConditions)}</textarea>
            <p class="terms-helper">${tr("terms.helper")}</p>
            <label class="signature-toggle" for="include-signature"><input type="checkbox" id="include-signature" data-root="includeSignature" ${state.includeSignature ? "checked" : ""} /><span>${tr("terms.signature")}</span></label>
          </section>
        </form>
        <div class="editor-footnote"><span class="privacy-dot"></span>${tr("editor.privacy")}</div>
      </aside>

      <section class="preview-area" aria-label="${tr("preview.aria")}">
        <div class="preview-toolbar"><div class="preview-label"><span class="live-pulse"></span><span>${tr("preview.live")}</span><span class="preview-separator">·</span><span>${tr("preview.onePage")}</span></div><div class="sample-label"><span class="sample-spark">✳</span> ${tr("preview.sample")}</div></div>
        <article class="proposal-sheet" id="proposal-preview" dir="${dir}" aria-live="polite"></article>
        <div class="preview-footnote">${tr("preview.footnote")}</div>
      </section>
    </main>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  `;
  document.querySelector("#currency").value = state.currency;
}

function solutionCopy() {
  const services = state.services.map((service) => service.name.trim()).filter(Boolean);
  if (!services.length) return tr("solution.empty");
  const joined = services.length === 1
    ? services[0]
    : state.language === "ar"
      ? services.length === 2 ? `${services[0]} و${services[1]}` : `${services.slice(0, -1).join("، ")}، و${services.at(-1)}`
      : services.length === 2 ? `${services[0]} and ${services[1]}` : `${services.slice(0, -1).join(", ")}, and ${services.at(-1)}`;
  return tr("solution.prefix", { services: escapeHtml(joined) });
}

function renderThemeOptions() {
  document.querySelector("#theme-options").innerHTML = THEMES.map((theme) => `
    <button class="theme-choice" type="button" role="radio" aria-checked="${theme.id === state.theme}" data-theme-choice="${theme.id}">
      <span class="theme-swatch" style="--swatch-paper:${theme.paper};--swatch-accent:${theme.accent}"></span>
      <span class="theme-choice-copy"><strong>${tr(`theme.${theme.id}`)}</strong><small>${tr(`theme.${theme.id}Desc`)}</small></span>
    </button>`).join("");
}

function renderServices() {
  const host = document.querySelector("#services-list");
  const count = state.services.length;
  document.querySelector("#service-count").textContent = state.language === "ar"
    ? count === 1 ? tr("services.countOne") : tr("services.count", { count: new Intl.NumberFormat(locale()).format(count) })
    : count === 1 ? tr("services.countOne") : tr("services.count", { count });
  host.innerHTML = state.services.map((service, index) => `
    <div class="service-card" data-service-card="${escapeHtml(service.id)}">
      <div class="service-card-top"><span class="service-index">${tr("services.service", { number: String(index + 1).padStart(2, "0") })}</span><button class="remove-service" type="button" data-action="remove" data-id="${escapeHtml(service.id)}" aria-label="${tr("services.remove", { name: escapeHtml(service.name || tr("services.name")) })}">${icon("close", 15)}</button></div>
      <label class="sr-only" for="service-name-${escapeHtml(service.id)}">${tr("services.name")}</label>
      <input class="text-input service-name" id="service-name-${escapeHtml(service.id)}" data-id="${escapeHtml(service.id)}" data-service="name" value="${escapeHtml(service.name)}" placeholder="${tr("services.name")}" />
      <label class="sr-only" for="service-description-${escapeHtml(service.id)}">${tr("services.description")}</label>
      <textarea class="text-input service-description" id="service-description-${escapeHtml(service.id)}" data-id="${escapeHtml(service.id)}" data-service="description" rows="2" placeholder="${tr("services.description")}">${escapeHtml(service.description)}</textarea>
      <div class="service-price-row">
        <div class="service-quantity"><label for="service-qty-${escapeHtml(service.id)}">${tr("services.qty")}</label><input class="text-input" id="service-qty-${escapeHtml(service.id)}" data-id="${escapeHtml(service.id)}" data-service="quantity" type="number" min="0" step="1" value="${escapeHtml(service.quantity)}" /></div>
        <div class="service-rate"><label for="service-rate-${escapeHtml(service.id)}">${tr("services.unitPrice")}</label><div class="price-field"><span class="currency-prefix" data-currency-prefix></span><input class="text-input" id="service-rate-${escapeHtml(service.id)}" data-id="${escapeHtml(service.id)}" data-service="unitPrice" type="number" min="0" step="50" value="${escapeHtml(service.unitPrice)}" /></div></div>
      </div>
    </div>`).join("");
  const prefix = ({ USD: "$", CAD: "$", AUD: "$", EUR: "€", GBP: "£" })[state.currency] || "$";
  host.querySelectorAll(".currency-prefix").forEach((node) => { node.textContent = prefix; });
}

function renderProposal() {
  const pricing = computePricing(state.services, state.discount);
  const clientName = state.clientName.trim() || tr("proposal.fallbackClient");
  const company = state.company.trim() || tr("proposal.fallbackCompany");
  const currency = state.currency;
  const numberFormat = new Intl.NumberFormat(locale());
  const problem = plainProblemSummary(state.notes, state.language);
  const discountLabel = tr("proposal.discount", { value: numberFormat.format(pricing.discountPercent) });
  const rows = pricing.lines.length ? pricing.lines.map((line) => `
    <div class="pricing-row">
      <div class="pricing-service"><strong>${escapeHtml(line.name.trim() || tr("proposal.fallbackService"))}</strong><span>${escapeHtml(line.description.trim() || tr("proposal.fallbackScope"))}</span></div>
      <div class="pricing-qty">${escapeHtml(numberFormat.format(line.quantity))} <span>× ${formatCurrency(line.unitPrice, currency, state.language)}</span></div>
      <div class="pricing-amount">${formatCurrency(line.amount, currency, state.language)}</div>
    </div>`).join("") : `<div class="empty-scope">${tr("proposal.emptyScope")}</div>`;
  const payment = state.paymentTerms.trim() || tr("proposal.fallbackPayment");
  const customTerms = state.termsAndConditions.trim() || tr("proposal.fallbackTerms");
  const dateLine = formatTimeline(state.startDate, state.weeks, state.language);
  const proposalDate = new Intl.DateTimeFormat(locale(), { month: "long", day: "numeric", year: "numeric" }).format(new Date());
  const logoBand = proposalLogoBand();
  const signatureBlock = state.includeSignature ? `
    <section class="acceptance-block"><div class="acceptance-title">${tr("proposal.acceptance")}</div><div class="signature-grid">
      <div><div class="signature-line"></div><div class="signature-name">${escapeHtml(clientName)} · ${escapeHtml(company)}</div><div class="signature-line-label">${tr("proposal.clientSignature")}</div></div>
      <div><div class="signature-line"></div><div class="signature-name">${tr("proposal.provider")}</div><div class="signature-line-label">${tr("proposal.signatureDate")}</div></div>
    </div></section>` : "";
  document.querySelector("#proposal-preview").innerHTML = `
    ${logoBand}<div class="proposal-topline"><div class="proposal-meta-start"><div class="proposal-overline">${tr("proposal.for")}</div></div><div class="proposal-meta-end"><div class="proposal-doc-number">${tr("proposal.number")} <span>·</span> 001</div></div></div>
    <h2 class="proposal-title">${tr("proposal.title")}</h2>
    <div class="proposal-client-row"><div><div class="proposal-company">${escapeHtml(company)}</div><div class="proposal-client">${tr("proposal.preparedFor", { client: escapeHtml(clientName) })}</div></div><div class="proposal-date">${escapeHtml(proposalDate)}</div></div>
    <div class="proposal-rule"></div>
    <section class="proposal-section problem-section"><div class="proposal-section-heading"><span>01</span><h3>${tr("proposal.challenge")}</h3></div><p class="problem-copy">${escapeHtml(problem)}</p></section>
    <section class="proposal-section solution-section"><div class="proposal-section-heading"><span>02</span><h3>${tr("proposal.approach")}</h3></div><p class="solution-copy">${solutionCopy()}</p></section>
    <section class="proposal-section scope-section"><div class="proposal-section-heading"><span>03</span><h3>${tr("proposal.scopeInvestment")}</h3></div><div class="pricing-head"><span>${tr("proposal.serviceDeliverable")}</span><span>${tr("proposal.qtyRate")}</span><span>${tr("proposal.amount")}</span></div><div class="pricing-rows">${rows}</div>
      <div class="totals"><div class="total-line"><span>${tr("proposal.subtotal")}</span><span>${formatCurrency(pricing.subtotal, currency, state.language)}</span></div><div class="total-line discount-line"><span>${discountLabel}</span><span>−${formatCurrency(pricing.discountAmount, currency, state.language)}</span></div><div class="total-divider"></div><div class="total-line grand-total"><span>${tr("proposal.total")}</span><span>${formatCurrency(pricing.total, currency, state.language)}</span></div></div>
    </section>
    <div class="proposal-lower-grid"><section class="proposal-section compact-section"><div class="proposal-section-heading"><span>04</span><h3>${tr("proposal.timeline")}</h3></div><p>${escapeHtml(dateLine)}</p></section><section class="proposal-section compact-section"><div class="proposal-section-heading"><span>05</span><h3>${tr("proposal.paymentTerms")}</h3></div><p>${escapeHtml(payment)}</p></section></div>
    <section class="proposal-section terms-section"><div class="proposal-section-heading"><span>06</span><h3>${tr("proposal.terms")}</h3></div><p>${escapeHtml(customTerms)}</p></section>
    <section class="next-step"><div class="next-step-mark">${icon("arrow", 18)}</div><div><div class="next-step-label">${tr("proposal.nextStep")}</div><p>${tr("proposal.nextStepCopy")}</p></div></section>
    ${signatureBlock}
    <footer class="proposal-footer"><span>${tr("proposal.footerPrepared", { company: escapeHtml(company) })}</span><span>${tr("proposal.brand")} <i>✳</i></span></footer>
  `;
  const preview = document.querySelector("#proposal-preview");
  preview.dataset.theme = state.theme;
  preview.dir = state.language === "ar" ? "rtl" : "ltr";
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.innerHTML = `${icon("check", 17)}<span>${escapeHtml(message)}</span>`;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function renderAll() {
  renderAppShell();
  renderThemeOptions();
  renderServices();
  renderProposal();
  bindEvents();
}

async function loadArabicFont() {
  if (arabicFontBase64) return arabicFontBase64;
  const response = await fetch(`${import.meta.env.BASE_URL}fonts/NotoNaskhArabic-Regular.ttf`);
  if (!response.ok) throw new Error("Arabic font download failed");
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (let offset = 0x8000; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset - 0x8000, offset));
  }
  binary += String.fromCharCode(...bytes.subarray(Math.floor(bytes.length / 0x8000) * 0x8000));
  arabicFontBase64 = btoa(binary);
  return arabicFontBase64;
}

function markSampleEdited() {
  sampleUntouched = false;
}

function bindEvents() {
  document.querySelector("#proposal-form").addEventListener("input", (event) => {
    const target = event.target;
    if (target.dataset.logoSetting && target.type === "range") {
      state[target.dataset.logoSetting] = normalizeLogoScale(target.value);
      const role = target.dataset.logoSetting.replace(/Scale$/, "");
      const output = document.querySelector(`[data-logo-scale-value="${role}"]`);
      if (output) output.textContent = `${state[target.dataset.logoSetting]}%`;
      markSampleEdited();
    }
    if (target.dataset.root) {
      state[target.dataset.root] = target.type === "checkbox" ? target.checked : target.value;
      markSampleEdited();
    }
    if (target.dataset.service) {
      const service = state.services.find((item) => item.id === target.dataset.id);
      if (service) service[target.dataset.service] = target.value;
      markSampleEdited();
    }
    if (target.dataset.root === "currency") renderServices();
    if (target.type !== "file") renderProposal();
  });

  document.querySelector("#proposal-form").addEventListener("change", async (event) => {
    const logoInput = event.target;
    if (logoInput.dataset.logoInput) {
      const role = logoInput.dataset.logoInput;
      const file = logoInput.files?.[0];
      if (!file || !["providerLogo", "clientLogo"].includes(role)) return;
      try {
        state[role] = await logoFileToPngDataUrl(file);
        markSampleEdited();
        updateLogoControl(role);
        renderProposal();
      } catch (error) {
        const key = error.message === "unsupported-format" ? "logos.unsupported" : error.message === "file-too-large" ? "logos.tooLarge" : "logos.processError";
        showToast(tr(key));
      } finally {
        logoInput.value = "";
      }
      return;
    }
    if (logoInput.dataset.logoSetting) {
      const key = logoInput.dataset.logoSetting;
      state[key] = key.endsWith("Scale") ? normalizeLogoScale(logoInput.value) : logoInput.value;
      markSampleEdited();
      renderProposal();
      return;
    }
    if (event.target.dataset.root === "currency" || event.target.dataset.root === "includeSignature") {
      state[event.target.dataset.root] = event.target.type === "checkbox" ? event.target.checked : event.target.value;
      markSampleEdited();
      if (event.target.dataset.root === "currency") renderServices();
      renderProposal();
    }
  });

  document.querySelector("#logo-controls").addEventListener("click", (event) => {
    const button = event.target.closest("[data-clear-logo]");
    if (!button) return;
    const role = button.dataset.clearLogo;
    if (!["providerLogo", "clientLogo"].includes(role)) return;
    state[role] = "";
    markSampleEdited();
    updateLogoControl(role);
    renderProposal();
  });

  document.querySelector("#theme-options").addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme-choice]");
    if (!button) return;
    state.theme = button.dataset.themeChoice;
    markSampleEdited();
    renderThemeOptions();
    renderProposal();
  });

  document.querySelector("#services-list").addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="remove"]');
    if (!button) return;
    state.services = state.services.filter((service) => service.id !== button.dataset.id);
    markSampleEdited();
    renderServices();
    renderProposal();
  });

  document.querySelector("#add-service").addEventListener("click", () => {
    const service = { id: crypto.randomUUID(), name: "", description: "", quantity: 1, unitPrice: 0 };
    state.services.push(service);
    markSampleEdited();
    renderServices();
    renderProposal();
    document.querySelector(`#service-name-${CSS.escape(service.id)}`)?.focus();
  });

  document.querySelector("#language-button").addEventListener("click", () => {
    state.language = state.language === "en" ? "ar" : "en";
    if (sampleUntouched) Object.assign(state, structuredClone(state.language === "ar" ? arabicSample : englishSample));
    renderAll();
  });

  document.querySelector("#copy-button").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(buildProposalText({ ...state }));
      button.classList.add("is-copied");
      button.innerHTML = `${icon("check", 16)}<span>${tr("app.copied")}</span>`;
      showToast(tr("toast.copied"));
      window.setTimeout(() => {
        if (!button.isConnected) return;
        button.classList.remove("is-copied");
        button.innerHTML = `${icon("copy", 16)}<span>${tr("app.copyText")}</span>`;
      }, 2100);
    } catch {
      showToast(tr("toast.clipboardError"));
    }
  });

  document.querySelector("#pdf-button").addEventListener("click", async () => {
    const button = document.querySelector("#pdf-button");
    button.disabled = true;
    try {
      const fontBase64 = state.language === "ar" ? await loadArabicFont() : null;
      const file = createProposalPdf({ ...state }, fontBase64);
      const url = URL.createObjectURL(new Blob([file.bytes], { type: "application/pdf" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = file.filename;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(tr("toast.pdfDownloaded"));
    } catch (error) {
      console.error("Proposal PDF export failed", error);
      showToast(error.message === "Arabic font download failed" ? tr("toast.fontError") : tr("toast.pdfError"));
    } finally {
      button.disabled = false;
    }
  });

  document.querySelector("#print-button").addEventListener("click", () => window.print());
}

renderAll();
