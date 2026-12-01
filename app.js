/* Prototype local uniquement : aucune banque ni aucun paiement réel. */
(() => {
  "use strict";
  const KEYS = { session: "bankflow_demo_session12", balance: "bankflow_demo_balance12", history: "bankflow_demo_history12" };
  const DEMO_EMAIL = "janujacqvirement@gmail.com";
  const DEMO_PASSWORD = "COESY@1basse-terre";
  const INITIAL_BALANCE = 464121.01;
  const DEMO_RIB = "FR00 12345 67890 12345 67890 123";
  const DEFAULT_HISTORY = [
    { id: "seed-1", date: "2026-11-20T15:50:00", beneficiary: "Coesy jacqueline", iban: "FR76 •••• •••• •••• •••• •••• 185", amount: 5000, balanceAfter: 458212.09, status: "Opération enregistrée" },
    { id: "seed-2", date: "2026-11-20T15:54:00", beneficiary: "Coesy januel", iban: "FR76 •••• •••• •••• •••• •••• 492", amount: 5000, balanceAfter: 453212.09, status: "Opération enregistrée" },
    { id: "seed-3", date: "2026-11-20T15:59:00", beneficiary: "Coesy jacqueline", iban: "FR76 •••• •••• •••• •••• •••• 804", amount: 261811, balanceAfter: 191401.09, status: "Opération enregistrée" },
    { id: "seed-4", date: "2026-11-20T16:02:00", beneficiary: "Coesy januel", iban: "FR76 •••• •••• •••• •••• •••• 639", amount: 142025, balanceAfter: 49376.09, status: "Opération enregistrée" }
  ];
  const $ = (selector) => document.querySelector(selector);
  const page = document.body.dataset.page || "login";
  let amountsVisible = true;
  let toastTimer;
  const balance = () => { const value = Number(localStorage.getItem(KEYS.balance)); return Number.isFinite(value) ? value : INITIAL_BALANCE; };
  const saveBalance = (value) => localStorage.setItem(KEYS.balance, value.toFixed(2));
  const history = () => {
    try {
      const raw = localStorage.getItem(KEYS.history);
      if (raw === null) return DEFAULT_HISTORY.slice();
      const value = JSON.parse(raw);
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  };
  const saveHistory = (value) => localStorage.setItem(KEYS.history, JSON.stringify(value));
  const euro = (value) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value);
  const when = (value) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
  const maskIban = (iban) => {
    const clean = String(iban || "").replace(/\s+/g, "");
    if (!clean) return "";
    if (clean.includes("•")) return iban;
    const end = clean.slice(-4);
    return `${clean.slice(0, 4)} •••• •••• •••• •••• •••• ${end}`;
  };
  function toast(message, error = false) { const box = $("#toast"); if (!box) return; clearTimeout(toastTimer); box.textContent = message; box.className = `toast show ${error ? "error-toast" : "success"}`; toastTimer = setTimeout(() => box.classList.remove("show"), 3200); }
  function requireSession() { const active = localStorage.getItem(KEYS.session) === DEMO_EMAIL; if (page !== "login" && !active) location.replace("index.html"); if (page === "login" && active) location.replace("dashboard.html"); }
  function header() { const email = $("#userEmail"); if (email) email.textContent = localStorage.getItem(KEYS.session) || ""; const logout = $("#logoutBtn"); if (logout) logout.addEventListener("click", () => { localStorage.removeItem(KEYS.session); location.replace("index.html"); }); }
  function mask(value) { return String(value).includes("€") ? "•••••••• €" : "••••••••"; }
  function visibility() { document.querySelectorAll("[data-sensitive]").forEach((el) => { el.textContent = amountsVisible ? (el.dataset.value || "") : mask(el.dataset.value || ""); }); document.querySelectorAll("[data-visibility-toggle]").forEach((button) => { button.setAttribute("aria-pressed", String(amountsVisible)); button.textContent = button.classList.contains("panel-visibility") ? (amountsVisible ? "◉ Masquer les montants" : "◉ Afficher les montants") : (amountsVisible ? "◉" : "◌"); }); }
  function setupVisibility() { document.querySelectorAll("[data-visibility-toggle]").forEach((button) => button.addEventListener("click", () => { amountsVisible = !amountsVisible; visibility(); })); }
  function sensitiveCell(row, value, cls = "") { const td = document.createElement("td"); td.className = `sensitive ${cls}`; td.dataset.sensitive = "true"; td.dataset.value = value; row.append(td); }
  function renderDashboard() { const el = $("#balance"); if (el) { el.dataset.value = euro(balance()); el.dataset.sensitive = "true"; } const name = $("#welcomeName"); if (name) name.textContent = "COESY"; const items = history(); if ($("#transferCount")) $("#transferCount").textContent = String(items.length); if ($("#historyCount")) $("#historyCount").textContent = `${items.length} opération${items.length > 1 ? "s" : ""}`; visibility(); }
  function renderHistory() { const entries = history(); if ($("#historyCount")) $("#historyCount").textContent = `${entries.length} opération${entries.length > 1 ? "s" : ""}`; $("#emptyState")?.classList.toggle("hidden", entries.length > 0); $("#historyTableWrap")?.classList.toggle("hidden", entries.length === 0); $("#clearHistoryBtn")?.classList.toggle("hidden", entries.length === 0); const rows = $("#historyRows"); if (!rows) return; rows.replaceChildren(); entries.slice().reverse().forEach((tx) => { const tr = document.createElement("tr"); const beneficiary = document.createElement("td"); const strong = document.createElement("strong"); strong.textContent = tx.beneficiary; const small = document.createElement("small"); small.textContent = maskIban(tx.iban); beneficiary.append(strong, small); tr.append(beneficiary); const date = document.createElement("td"); date.textContent = when(tx.date); tr.append(date); sensitiveCell(tr, `− ${euro(tx.amount)}`, "debit"); sensitiveCell(tr, euro(tx.balanceAfter)); rows.append(tr); }); visibility(); }
  function setupLogin() { const form = $("#loginForm"); if (!form) return; form.addEventListener("submit", (event) => { event.preventDefault(); const email = $("#email").value.trim().toLowerCase(); const password = $("#password").value; const message = $("#loginError"); message.textContent = ""; if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) { message.textContent = "Identifiants de test incorrects. Utilisez ceux indiqués sur cette page."; return; } localStorage.setItem(KEYS.session, DEMO_EMAIL); if (localStorage.getItem(KEYS.balance) === null) localStorage.setItem(KEYS.balance, String(INITIAL_BALANCE)); location.replace("dashboard.html"); }); }
  function setupTransfer() { const form = $("#transferForm"); if (!form) return; const available = $("#availableSmall"); if (available) { available.dataset.value = euro(balance()); available.dataset.sensitive = "true"; } const amountInput = $("#amount"); if (amountInput) amountInput.max = balance().toFixed(2); visibility(); form.addEventListener("submit", (event) => { event.preventDefault(); const error = $("#transferError"); error.textContent = ""; const beneficiary = $("#beneficiary").value.trim(); const iban = $("#iban").value.trim().replace(/\s+/g, "").toUpperCase(); const amount = Number(amountInput.value); const current = balance(); if (!beneficiary || !iban || !Number.isFinite(amount) || amount <= 0) { error.textContent = "Saisissez un bénéficiaire, un RIB de test et un montant valide."; return; } if (iban.length < 14 || iban.length > 34) { error.textContent = "Le RIB de test doit contenir entre 14 et 34 caractères."; return; } if (amount > current) { error.textContent = "Solde disponible insuffisant."; return; } const next = Math.round((current - amount + Number.EPSILON) * 100) / 100; const items = history(); items.push({ id: `${Date.now()}-${Math.random()}`, date: new Date().toISOString(), beneficiary, iban: maskIban(iban), amount: Math.round(amount * 100) / 100, balanceAfter: next, status: "Opération enregistrée" }); saveBalance(next); saveHistory(items); form.reset(); renderTransfer(); toast(`Virement de ${euro(amount)} ajouté aux validations.`); }); }
  function renderTransfer() { const el = $("#availableSmall"); if (el) { el.dataset.value = euro(balance()); el.dataset.sensitive = "true"; } const amount = $("#amount"); if (amount) amount.max = balance().toFixed(2); visibility(); }
  function setupHistory() { $("#clearHistoryBtn")?.addEventListener("click", () => { if (!confirm("Effacer l’historique ?")) return; saveHistory([]); renderHistory(); toast("Historique effacé."); }); }
  function renderValidations() { const entries = history(); const pending = $("#approvalStatus"); if (pending) pending.textContent = "En attente d'approbation"; const wrap = $("#validationList"); const empty = $("#validationEmpty"); if (!wrap) return; wrap.replaceChildren(); if (empty) empty.classList.toggle("hidden", entries.length > 0); entries.slice().reverse().forEach((tx) => { const item = document.createElement("div"); item.className = "validation-item"; const title = document.createElement("strong"); title.textContent = `${tx.beneficiary} · ${euro(tx.amount)}`; const meta = document.createElement("p"); meta.textContent = `${when(tx.date)} · ${tx.status || "Opération enregistrée"}`; item.append(title, meta); wrap.append(item); }); }
  function renderRib() { const output = $("#demoRib"); if (output) output.textContent = DEMO_RIB; $("#copyRib")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(DEMO_RIB); toast("RIB de test copié."); } catch { const range = document.createRange(); range.selectNodeContents(output); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); toast("Sélectionnez le RIB de test pour le copier.", true); } }); }
  requireSession();
  if (page === "login") setupLogin();
  else { header(); setupVisibility(); if (page === "dashboard") renderDashboard(); if (page === "transfer") { renderTransfer(); setupTransfer(); } if (page === "history") { renderHistory(); setupHistory(); } if (page === "validations") renderValidations(); if (page === "rib") renderRib(); }
})();
