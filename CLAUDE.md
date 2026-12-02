# Rules for editing this repo

Impact Ops finance tools. Static HTML/JS, no framework, no bundler. Keep it that way unless asked.

- Each tool is a folder in `apps/internal/tools/` or `apps/client/tools/` with `index.html` and `tool.json`. Start new tools by copying `_template`.
- Every page loads `/shared/ui.css` and calls `renderHeader` from `/shared/portal.js`. That also installs the friendly error banner; don't remove it.
- Never hand-edit the portal `index.html` to add a tool. Cards come from `tool.json` at build time.
- New tools start as `"status": "draft"`. Only change status when the user says so.
- Save data only through `shared/drive.js`. Never add another storage location (Netlify Blobs, Forms, localStorage for real data, third-party APIs) without the user agreeing.
- No secrets, API keys or client data in the repo or in client-side code.
- Write staff-facing text in plain English: what to do, not how the code works.
- Internal and client portals must not import from each other. Shared code goes in `shared/`.
- Update `REGISTRY.md` when adding, renaming or retiring a tool.
- `main` is the live site: anything merged there publishes automatically. Work on a branch and open a pull request so Netlify builds a preview. Never push to or merge into `main` without the user's go-ahead.
- Check changes with `npm run check` before finishing.
