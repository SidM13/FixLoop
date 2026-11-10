# FixLoop

FixLoop is a repair-before-recycle marketplace that connects customers with trusted local repair shops.

Live site: <https://sidm13.github.io/FixLoop/>

## Deployment

The site is deployed automatically to GitHub Pages whenever `main` is updated. The workflow publishes the repository as a static site and includes a `404.html` fallback for client-side routes.

## Local preview

From the repository root:

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173/>.

## Chat assistant

GitHub Pages is a static host and cannot serve the `/api/chat` route referenced
by the exported chat widget. `assets/fixloop-chat-api.js` handles that request in
the browser with deterministic answers for FixLoop's supported customer topics.
This avoids publishing a private AI-provider key in client-side code. If the site
is later moved to a host with serverless functions, this adapter can be replaced
by a server-side `/api/chat` implementation.
