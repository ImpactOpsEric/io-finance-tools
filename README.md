# Impact Ops Finance Tools

One GitHub repo (`ImpactOpsEric/io-finance-tools`), two Netlify sites. Changes merged into `main` publish automatically; GitHub keeps the full history of every change.

| Portal | Folder | Netlify project | Who can open it |
|---|---|---|---|
| Staff tools | `apps/internal` | `io-tools-internal` | IO staff (Netlify team login) |
| Client tools | `apps/client` | `io-tools-client` | Locked to IO staff until client login is built |

```
apps/
  internal/            staff portal
    _headers           security headers for the site
    netlify.toml       Netlify build settings (base directory: apps/internal)
    index.html         home page (tool cards are generated, don't edit per tool)
    tools/<tool>/      one folder per tool: index.html + tool.json
    tools/_template/   copy this to start a new tool
  client/              client portal, same layout
shared/                used by every tool: styles, header, error handling, Drive helpers, settings
scripts/build.mjs      builds a portal and checks every tool before it can go live
REGISTRY.md            list of every tool, its owner and the data it touches
CLAUDE.md              rules for Claude when editing this repo
```

## How changes go live

| Where the change is | What Netlify does |
|---|---|
| A pull request | Builds a **preview** link (posted on the pull request). Draft tools are visible. The live site doesn't change. |
| Merged into `main` | Builds without drafts and publishes the **live** site, about a minute later. |

Netlify project settings: base directory `apps/internal` (staff) or `apps/client` (client). Leave build command and publish directory blank; `netlify.toml` supplies them.

## Add a new tool

1. Copy `apps/internal/tools/_template` (or the client one) to `apps/internal/tools/<tool-name>`. Use lowercase-with-hyphens.
2. Fill in `tool.json`. Leave `"status": "draft"`.
3. Build the tool in `index.html`.
4. Add a row to `REGISTRY.md`.
5. Open a pull request and check the preview link. Staff on the live site don't see the draft.
6. When it's reviewed, set `"status": "beta"` (shows as "Testing") or `"live"` and merge.

## Update or fix a tool

1. Change the tool on a branch, open a pull request, check the preview link.
2. Merge. It's live within a minute.

**If a change breaks something:** revert the pull request in GitHub. Netlify publishes the reverted version automatically.
**If the build fails:** nothing is published and the live site is unchanged. Netlify's deploy log says which tool and what's wrong (for example, a missing field in `tool.json`).

`npm run check` runs the same checks locally.

## Statuses

| Status | Shown on live site | Card label |
|---|---|---|
| `draft` | No (preview links only) | Draft |
| `beta` | Yes | Testing |
| `live` | Yes | Ready to use |
| `retired` | No | |

## When staff report a problem

Every page catches errors and shows a "Something went wrong" banner with a **Copy details** button. Staff paste those details to you: they include the page, time, browser and error. Set `reportEmail` in `shared/config.js` to add an email button too.

## Settings to fill in later (`shared/config.js`)

- `googleClientId` — from the Google Cloud OAuth client (Internal user type). Not a secret.
- `sharedDriveId` — the Shared Drive that holds the `Finance Tools` folder.
- `reportEmail` — where problem reports go.

## Data rules

- Tools process files in the browser. Netlify never stores client data.
- Anything saved goes to Google Drive via `shared/drive.js`, at `Finance Tools / {Client} / {Tool} / {YYYY-MM}`.
- Re-saving overwrites the same file; Drive version history keeps earlier versions.
- No API keys or secrets in this repo. It is deployed as public files behind a login.
