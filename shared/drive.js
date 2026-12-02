// Google Drive helpers shared by every tool that saves data.
// Not active yet: needs CONFIG.googleClientId and CONFIG.sharedDriveId.
//
// Rules every tool follows (enforced here so individual tools can't drift):
// - Files live at: Finance Tools / {Client} / {Tool} / {YYYY-MM} / {file}
// - Saving again OVERWRITES the same file; Drive version history keeps prior versions.
// - Reports are saved as Google Sheets where possible (full version history).
// - Non-Sheets files are marked "keep forever" so revisions aren't pruned.
// - Each client/tool has one settings file: Finance Tools / {Client} / {Tool} / settings.json
// - Closed months are locked read-only.
// - Uses the drive.file scope: the app can only see files it created.

import { CONFIG } from "./config.js";

export function isDriveConfigured() {
  return Boolean(CONFIG.googleClientId && CONFIG.sharedDriveId);
}

export function periodKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function folderPath({ client, tool, period }) {
  if (!client || !tool) throw new Error("client and tool are required");
  const parts = [CONFIG.rootFolderName, clean(client), clean(tool)];
  if (period) {
    if (!/^\d{4}-\d{2}$/.test(period)) throw new Error(`Period must look like 2026-11, got "${period}"`);
    parts.push(period);
  }
  return parts;
}

function clean(name) {
  return String(name).trim().replace(/[\\/:*?"<>|]/g, "-");
}

function notReady() {
  throw new Error("Google Drive saving isn't switched on yet. Ask the tools owner to finish the Drive setup.");
}

// Implemented once the OAuth client exists. Signatures are fixed now so tools can be written against them.
export async function signIn() { if (!isDriveConfigured()) notReady(); /* TODO: Google Identity Services token flow */ }
export async function saveReport({ client, tool, period, name, rows }) { if (!isDriveConfigured()) notReady(); }
export async function loadReport({ client, tool, period, name }) { if (!isDriveConfigured()) notReady(); }
export async function loadSettings({ client, tool }) { if (!isDriveConfigured()) notReady(); }
export async function saveSettings({ client, tool, settings }) { if (!isDriveConfigured()) notReady(); }
export async function lockPeriod({ client, tool, period }) { if (!isDriveConfigured()) notReady(); }
