// Shared behaviour for every page: header, tool cards, and friendly error handling.
import { CONFIG } from "./config.js";

const STATUS_LABEL = { live: "Ready to use", beta: "Testing", draft: "Draft (preview only)" };

// ---------- Friendly errors ----------
// Any unexpected error shows a plain-English banner with a button that copies
// the technical details, so staff can paste them to whoever maintains the tools.
function showError(detail) {
  if (document.getElementById("io-error")) return;
  const info = [
    `Page: ${location.href}`,
    `Time: ${new Date().toISOString()}`,
    `Browser: ${navigator.userAgent}`,
    `Error: ${detail}`,
  ].join("\n");

  const bar = document.createElement("div");
  bar.id = "io-error";
  bar.className = "io-error";
  bar.innerHTML = `
    <strong>Something went wrong with this tool.</strong>
    <span>Your files have not been changed. Copy the details and send them to the tools owner.</span>
    <div class="io-error-actions">
      <button type="button" data-copy>Copy details</button>
      ${CONFIG.reportEmail ? `<a data-mail>Email details</a>` : ""}
      <button type="button" data-close aria-label="Dismiss">Dismiss</button>
    </div>`;
  bar.querySelector("[data-copy]").onclick = async (e) => {
    try { await navigator.clipboard.writeText(info); e.target.textContent = "Copied"; }
    catch { prompt("Copy these details:", info); }
  };
  const mail = bar.querySelector("[data-mail]");
  if (mail) mail.href = `mailto:${CONFIG.reportEmail}?subject=${encodeURIComponent("Finance tool problem")}&body=${encodeURIComponent(info)}`;
  bar.querySelector("[data-close]").onclick = () => bar.remove();
  document.body.prepend(bar);
}
window.addEventListener("error", (e) => showError(e.message || String(e.error)));
window.addEventListener("unhandledrejection", (e) => showError(e.reason?.message || String(e.reason)));
export { showError };

// ---------- Header ----------
export function renderHeader({ portalName, home = "/" }) {
  const header = document.createElement("header");
  header.className = "io-header";
  header.innerHTML = `
    <a class="io-brand" href="${home}">Impact Ops <span>${portalName}</span></a>
    <nav><a href="${home}">All tools</a></nav>`;
  document.body.prepend(header);
}

// ---------- Tool cards (portal home) ----------
export async function renderToolGrid(container) {
  const res = await fetch("/tools.json", { cache: "no-store" });
  if (!res.ok) throw new Error(`Could not load tool list (${res.status})`);
  const { tools } = await res.json();

  if (!tools.length) {
    container.innerHTML = `<p class="io-empty">No tools published yet.</p>`;
    return;
  }
  container.innerHTML = tools.map((t) => `
    <a class="io-card" href="${t.url}">
      <span class="io-badge io-badge-${t.status}">${STATUS_LABEL[t.status] ?? t.status}</span>
      <h2>${escapeHtml(t.name)}</h2>
      <p>${escapeHtml(t.description)}</p>
      ${t.category ? `<span class="io-meta">${escapeHtml(t.category)}</span>` : ""}
    </a>`).join("");
}

function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
