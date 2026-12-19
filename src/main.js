import { buildProposalText, computePricing, formatCurrency, formatTimeline, plainProblemSummary } from "./proposal.js";
import { createProposalPdf } from "./pdf.js";
import { THEMES } from "./themes.js";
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

const sample = {
  clientName: "Mara Chen",
  company: "Fieldwork Coffee",
  notes: "Our website is hard to update and doesn’t reflect the care we put into the shop. Most new customers find us on social, but they can’t easily see the menu, learn about our beans, or order ahead. We’d like a more considered online presence before the spring launch.",
  services: [
    { id: crypto.randomUUID(), name: "Discovery & direction", description: "A focused workshop, customer journey, and creative direction.", quantity: 1, unitPrice: 1200 },
    { id: crypto.randomUUID(), name: "Website design", description: "Responsive design for the home, menu, and story pages.", quantity: 1, unitPrice: 2850 },
    { id: crypto.randomUUID(), name: "Build & handoff", description: "Implementation, content setup, and team walkthrough.", quantity: 1, unitPrice: 1950 },
  ],
  startDate: "2027-01-11",
  weeks: 5,
  paymentTerms: "50% to begin, 50% on delivery. Invoices are due within 14 days.",
  termsAndConditions: "This proposal is valid for 30 days. Changes outside the agreed scope will be quoted separately before work begins.",
  includeSignature: true,
  discount: 8,
  currency: "USD",
  theme: "editorial",
};

const state = structuredClone(sample);
const app = document.querySelector("#app");

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="#" aria-label="Proposely home">
      <span class="brand-mark"><svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M7 3.75h9l6 6V23a1.25 1.25 0 0 1-1.25 1.25H7A1.25 1.25 0 0 1 5.75 23V5A1.25 1.25 0 0 1 7 3.75Z"/><path d="M16 4v6h6M9.5 15h9M9.5 19h6"/><path d="m19.5 14.75.6 1.65 1.65.6-1.65.6-.6 1.65-.6-1.65-1.65-.6 1.65-.6.6-1.65Z"/></svg></span>
      <span class="brand-name">proposely<span class="brand-period">.</span></span>
    </a>
    <div class="topbar-center"><span class="status-dot"></span><span>Proposal studio</span><span class="topbar-divider">/</span><span>Draft</span></div>
    <div class="topbar-actions">
      <button class="button button-quiet print-button" id="print-button" type="button">Print</button>
      <button class="button button-quiet pdf-button" id="pdf-button" type="button">${icon("download", 15)}<span>Export PDF</span></button>
      <button class="button button-primary" id="copy-button" type="button">${icon("copy", 16)}<span>Copy as text</span></button>
    </div>
  </header>

  <main class="workspace">
    <aside class="editor" aria-label="Proposal details">
      <div class="editor-heading">
        <div class="eyebrow">THE DETAILS</div>
        <h1>Build your<br /><span>proposal.</span></h1>
        <p>Make it yours. Your proposal updates as you go.</p>
      </div>
      <form id="proposal-form" autocomplete="off">
        <section class="form-section theme-section">
          <div class="section-heading"><span class="section-number">01</span><h2>Brand aesthetic</h2></div>
          <div class="theme-options" id="theme-options" role="radiogroup" aria-label="Proposal brand aesthetic"></div>
        </section>
        <section class="form-section">
          <div class="section-heading"><span class="section-number">02</span><h2>Client details</h2></div>
          <label class="field-label" for="client-name">Client name</label>
          <input class="text-input" id="client-name" name="clientName" data-root="clientName" value="${state.clientName}" placeholder="e.g. Alex Morgan" />
          <label class="field-label" for="company">Company</label>
          <input class="text-input" id="company" name="company" data-root="company" value="${state.company}" placeholder="e.g. Acme Studio" />
          <label class="field-label label-with-hint" for="problem-notes"><span>What problem did they describe?</span><span class="field-hint">Paste your notes</span></label>
          <textarea class="text-input textarea-notes" id="problem-notes" name="notes" data-root="notes" rows="5" placeholder="Their goals, challenges, and what success looks like…">${state.notes}</textarea>
        </section>

        <section class="form-section services-section">
          <div class="section-heading section-heading-between"><div class="section-title-wrap"><span class="section-number">03</span><h2>Services & scope</h2></div><span id="service-count" class="count-pill"></span></div>
          <div id="services-list" class="services-list"></div>
          <button class="add-service" id="add-service" type="button">${icon("plus", 16)}<span>Add a service</span></button>
        </section>

        <section class="form-section">
          <div class="section-heading"><span class="section-number">04</span><h2>Timeline</h2></div>
          <div class="field-row">
            <div class="field-grow"><label class="field-label" for="start-date">Start date</label><div class="input-icon-wrap">${icon("calendar", 15)}<input class="text-input date-input" id="start-date" name="startDate" data-root="startDate" type="date" value="${state.startDate}" /></div></div>
            <div class="field-weeks"><label class="field-label" for="weeks">Duration</label><div class="number-with-suffix"><input class="text-input" id="weeks" name="weeks" data-root="weeks" type="number" min="0" step="1" value="${state.weeks}" /><span>weeks</span></div></div>
          </div>
        </section>

        <section class="form-section">
          <div class="section-heading"><span class="section-number">05</span><h2>Investment & payment</h2></div>
          <div class="field-row field-row-terms">
            <div class="field-grow"><label class="field-label" for="discount">Discount</label><div class="number-with-suffix"><input class="text-input" id="discount" name="discount" data-root="discount" type="number" min="0" max="100" step="1" value="${state.discount}" /><span>%</span></div></div>
            <div class="field-grow"><label class="field-label" for="currency">Currency</label><select class="text-input select-input" id="currency" name="currency" data-root="currency"><option value="USD">USD · $</option><option value="EUR">EUR · €</option><option value="GBP">GBP · £</option><option value="CAD">CAD · $</option><option value="AUD">AUD · $</option></select></div>
          </div>
          <label class="field-label" for="payment-terms">Payment terms</label>
          <textarea class="text-input textarea-terms" id="payment-terms" name="paymentTerms" data-root="paymentTerms" rows="3" placeholder="e.g. 50% upfront, balance on delivery">${state.paymentTerms}</textarea>
        </section>
        <section class="form-section last-section">
          <div class="section-heading"><span class="section-number">06</span><h2>Custom terms</h2></div>
          <label class="field-label" for="custom-terms">Terms & conditions</label>
          <textarea class="text-input textarea-custom-terms" id="custom-terms" name="termsAndConditions" data-root="termsAndConditions" rows="4" placeholder="Add your terms, exclusions, or validity period…">${state.termsAndConditions}</textarea>
          <p class="terms-helper">Sample wording only. Customize to match your agreement.</p>
          <label class="signature-toggle" for="include-signature"><input type="checkbox" id="include-signature" data-root="includeSignature" checked /><span>Include signature block</span></label>
        </section>
      </form>
      <div class="editor-footnote"><span class="privacy-dot"></span>Everything stays in this browser.</div>
    </aside>

    <section class="preview-area" aria-label="Live proposal preview">
      <div class="preview-toolbar"><div class="preview-label"><span class="live-pulse"></span><span>LIVE PREVIEW</span><span class="preview-separator">·</span><span>One-page proposal</span></div><div class="sample-label"><span class="sample-spark">✳</span> Sample client</div></div>
      <article class="proposal-sheet" id="proposal-preview" aria-live="polite"></article>
      <div class="preview-footnote">A considered proposal is the start of good work.</div>
    </section>
  </main>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

document.querySelector("#currency").value = state.currency;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function solutionCopy() {
  const services = state.services.map((service) => service.name.trim()).filter(Boolean);
  if (!services.length) return "We’ll shape a focused engagement around the needs and outcomes described in your brief.";
  const joined = services.length === 1 ? services[0] : services.length === 2 ? `${services[0]} and ${services[1]}` : `${services.slice(0, -1).join(", ")}, and ${services.at(-1)}`;
  return `We’ll address your priorities with a focused engagement covering ${escapeHtml(joined)}. Each step is designed to bring your brief into a clearer, more useful outcome.`;
}

function renderThemeOptions() {
  document.querySelector("#theme-options").innerHTML = THEMES.map((theme) => `
    <button class="theme-choice" type="button" role="radio" aria-checked="${theme.id === state.theme}" data-theme-choice="${theme.id}">
      <span class="theme-swatch" style="--swatch-paper:${theme.paper};--swatch-accent:${theme.accent}"></span>
      <span class="theme-choice-copy"><strong>${theme.name}</strong><small>${theme.description}</small></span>
    </button>`).join("");
}

function renderServices() {
  const host = document.querySelector("#services-list");
  document.querySelector("#service-count").textContent = `${state.services.length} ${state.services.length === 1 ? "item" : "items"}`;
  host.innerHTML = state.services.map((service, index) => `
    <div class="service-card" data-service-card="${escapeHtml(service.id)}">
      <div class="service-card-top"><span class="service-index">Service ${String(index + 1).padStart(2, "0")}</span><button class="remove-service" type="button" data-action="remove" data-id="${escapeHtml(service.id)}" aria-label="Remove ${escapeHtml(service.name || "service")}">${icon("close", 15)}</button></div>
      <label class="sr-only" for="service-name-${escapeHtml(service.id)}">Service name</label>
      <input class="text-input service-name" id="service-name-${escapeHtml(service.id)}" data-id="${escapeHtml(service.id)}" data-service="name" value="${escapeHtml(service.name)}" placeholder="Service name" />
      <label class="sr-only" for="service-description-${escapeHtml(service.id)}">Service description</label>
      <textarea class="text-input service-description" id="service-description-${escapeHtml(service.id)}" data-id="${escapeHtml(service.id)}" data-service="description" rows="2" placeholder="What’s included?">${escapeHtml(service.description)}</textarea>
      <div class="service-price-row">
        <div class="service-quantity"><label for="service-qty-${escapeHtml(service.id)}">Qty</label><input class="text-input" id="service-qty-${escapeHtml(service.id)}" data-id="${escapeHtml(service.id)}" data-service="quantity" type="number" min="0" step="1" value="${escapeHtml(service.quantity)}" /></div>
        <div class="service-rate"><label for="service-rate-${escapeHtml(service.id)}">Unit price</label><div class="price-field"><span class="currency-prefix" data-currency-prefix>$</span><input class="text-input" id="service-rate-${escapeHtml(service.id)}" data-id="${escapeHtml(service.id)}" data-service="unitPrice" type="number" min="0" step="50" value="${escapeHtml(service.unitPrice)}" /></div></div>
      </div>
    </div>`).join("");
  const prefix = ({ USD: "$", CAD: "$", AUD: "$", EUR: "€", GBP: "£" })[state.currency] || "$";
  host.querySelectorAll(".currency-prefix").forEach((node) => { node.textContent = prefix; });
}

function renderProposal() {
  const pricing = computePricing(state.services, state.discount);
  const clientName = state.clientName.trim() || "Client name";
  const company = state.company.trim() || "Company name";
  const currency = state.currency;
  const problem = plainProblemSummary(state.notes);
  const discountLabel = `Discount <span>(${pricing.discountPercent}%)</span>`;
  const rows = pricing.lines.length ? pricing.lines.map((line) => `
    <div class="pricing-row">
      <div class="pricing-service"><strong>${escapeHtml(line.name.trim() || "Untitled service")}</strong><span>${escapeHtml(line.description.trim() || "Scope to be confirmed")}</span></div>
      <div class="pricing-qty">${escapeHtml(line.quantity)} <span>× ${formatCurrency(line.unitPrice, currency)}</span></div>
      <div class="pricing-amount">${formatCurrency(line.amount, currency)}</div>
    </div>`).join("") : '<div class="empty-scope">Add a service to build the scope and pricing.</div>';
  const payment = state.paymentTerms.trim() || "Payment terms to be agreed.";
  const customTerms = state.termsAndConditions.trim() || "No additional terms specified.";
  const dateLine = formatTimeline(state.startDate, state.weeks);
  const proposalDate = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date());
  const signatureBlock = state.includeSignature ? `
    <section class="acceptance-block"><div class="acceptance-title">Acceptance & signatures</div><div class="signature-grid">
      <div><div class="signature-line"></div><div class="signature-name">${escapeHtml(clientName)} · ${escapeHtml(company)}</div><div class="signature-line-label">Client signature / date</div></div>
      <div><div class="signature-line"></div><div class="signature-name">Service provider</div><div class="signature-line-label">Signature / date</div></div>
    </div></section>` : "";
  document.querySelector("#proposal-preview").innerHTML = `
    <div class="proposal-topline"><div class="proposal-overline">A PROPOSAL FOR</div><div class="proposal-doc-number">PROPOSAL <span>·</span> 001</div></div>
    <h2 class="proposal-title">A thoughtful<br />way forward.</h2>
    <div class="proposal-client-row"><div><div class="proposal-company">${escapeHtml(company)}</div><div class="proposal-client">Prepared for ${escapeHtml(clientName)}</div></div><div class="proposal-date">${escapeHtml(proposalDate)}</div></div>
    <div class="proposal-rule"></div>
    <section class="proposal-section problem-section"><div class="proposal-section-heading"><span>01</span><h3>The challenge</h3></div><p class="problem-copy">${escapeHtml(problem)}</p></section>
    <section class="proposal-section solution-section"><div class="proposal-section-heading"><span>02</span><h3>Our approach</h3></div><p class="solution-copy">${solutionCopy()}</p></section>
    <section class="proposal-section scope-section"><div class="proposal-section-heading"><span>03</span><h3>Scope & investment</h3></div><div class="pricing-head"><span>SERVICE / DELIVERABLE</span><span>QTY × RATE</span><span>AMOUNT</span></div><div class="pricing-rows">${rows}</div>
      <div class="totals"><div class="total-line"><span>Subtotal</span><span>${formatCurrency(pricing.subtotal, currency)}</span></div><div class="total-line discount-line"><span>${discountLabel}</span><span>−${formatCurrency(pricing.discountAmount, currency)}</span></div><div class="total-divider"></div><div class="total-line grand-total"><span>Total investment</span><span>${formatCurrency(pricing.total, currency)}</span></div></div>
    </section>
    <div class="proposal-lower-grid"><section class="proposal-section compact-section"><div class="proposal-section-heading"><span>04</span><h3>Timeline</h3></div><p>${escapeHtml(dateLine)}</p></section><section class="proposal-section compact-section"><div class="proposal-section-heading"><span>05</span><h3>Payment terms</h3></div><p>${escapeHtml(payment)}</p></section></div>
    <section class="proposal-section terms-section"><div class="proposal-section-heading"><span>06</span><h3>Terms & conditions</h3></div><p>${escapeHtml(customTerms)}</p></section>
    <section class="next-step"><div class="next-step-mark">${icon("arrow", 18)}</div><div><div class="next-step-label">THE NEXT STEP</div><p>Review this proposal and reply with approval to confirm the scope and start date.</p></div></section>
    ${signatureBlock}
    <footer class="proposal-footer"><span>Prepared with care for ${escapeHtml(company)}</span><span>PROPOSELY <i>✳</i></span></footer>
  `;
  document.querySelector("#proposal-preview").dataset.theme = state.theme;
}

function updatePreview() {
  renderProposal();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.innerHTML = `${icon("check", 17)}<span>${escapeHtml(message)}</span>`;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

renderThemeOptions();
renderServices();
renderProposal();

document.querySelector("#proposal-form").addEventListener("input", (event) => {
  const target = event.target;
  if (target.dataset.root) state[target.dataset.root] = target.type === "checkbox" ? target.checked : target.value;
  if (target.dataset.service) {
    const service = state.services.find((item) => item.id === target.dataset.id);
    if (service) service[target.dataset.service] = target.value;
  }
  if (target.dataset.root === "currency") renderServices();
  updatePreview();
});

document.querySelector("#theme-options").addEventListener("click", (event) => {
  const button = event.target.closest("[data-theme-choice]");
  if (!button) return;
  state.theme = button.dataset.themeChoice;
  renderThemeOptions();
  updatePreview();
});

document.querySelector("#services-list").addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="remove"]');
  if (!button) return;
  state.services = state.services.filter((service) => service.id !== button.dataset.id);
  renderServices();
  updatePreview();
});

document.querySelector("#add-service").addEventListener("click", () => {
  const service = { id: crypto.randomUUID(), name: "", description: "", quantity: 1, unitPrice: 0 };
  state.services.push(service);
  renderServices();
  updatePreview();
  document.querySelector(`#service-name-${CSS.escape(service.id)}`)?.focus();
});

document.querySelector("#copy-button").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(buildProposalText(state));
    button.classList.add("is-copied");
    button.innerHTML = `${icon("check", 16)}<span>Copied to clipboard</span>`;
    showToast("Proposal copied — ready to paste.");
    window.setTimeout(() => {
      button.classList.remove("is-copied");
      button.innerHTML = `${icon("copy", 16)}<span>Copy as text</span>`;
    }, 2100);
  } catch {
    showToast("Clipboard access isn’t available in this browser.");
  }
});

document.querySelector("#pdf-button").addEventListener("click", () => {
  const button = document.querySelector("#pdf-button");
  button.disabled = true;
  try {
    const file = createProposalPdf(state);
    const url = URL.createObjectURL(new Blob([file.bytes], { type: "application/pdf" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("PDF downloaded — ready to share.");
  } catch (error) {
    console.error("Proposal PDF export failed", error);
    showToast("Couldn’t export the PDF. Try again.");
  } finally {
    button.disabled = false;
  }
});

document.querySelector("#print-button").addEventListener("click", () => window.print());
