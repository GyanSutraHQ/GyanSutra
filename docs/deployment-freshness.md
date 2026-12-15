# Deployment freshness

A push is not a live release until the hosting service finishes building and switching traffic. The web frontend and Render backend have separate deployments. Firestore corpus updates are a separate operation too; pushing edited JSON does not write to the production database.

## What changed

- Cloudflare Pages receives one `no-store` rule covering **all** paths, including SPA fallback URLs, alternate hosts, queries, version metadata and mutable public images. The service worker no longer falls back to old HTML or scripture API responses during slow connections or outages. This removes cached web reading while offline; the native Android build retains its existing offline fallback and releases separately.
- Content-hashed JS/CSS can still be reused through the service worker without serving old HTML or data. Already-open web tabs look for a newer release on foreground return, back/forward restoration, reconnect, or about once a minute while visible. Updates preserve the current URL and wait until the user leaves the input field. Background or offline browsers cannot update immediately; browsers may throttle inactive tabs.
- The build stamps all generated app HTML and its fallback template with the same version as `version.json`. The production verifier checks normal, **non-cache-busted** URLs so an old CDN response does not pass. It can also check all published sitemap routes. It cannot prove what every private browser cache contains or preclude temporary edge propagation.
- Normal web reads bypass browser storage, and FastAPI marks API GET responses `no-store`. The backend `/health` reports the deployed Render commit when that environment value is available. Server-side application caches and Firestore still require their own content rollout: for a corpus change, follow the ingestion dry run and increment `RAG_CORPUS_VERSION` as documented in the README.

## Release procedure

1. Apply the feature patch and review. Confirm **Cloudflare Pages** and **Render** use the intended production branch (normally `main`) and that their builds completed. GitHub Pages already runs its own `main` deployment workflow and has a separate asset origin.
2. Check for any Cloudflare Cache Rule or Worker on the custom domain that overrides origin cache directives. Disable or narrow the stale rule if present. If an old rule left stale cached HTML or JSON, do a **one-time** affected-path cache purge after the new deployment. Do not purge every push if the policy is being honored. See [Cloudflare Pages serving and caching](https://developers.cloudflare.com/pages/configuration/serving-pages/).
3. From `frontend/`, run:
   ```sh
   node scripts/verify-release.mjs https://gyansutraapp.com/ YOUR_FULL_COMMIT_SHA --require-no-store --sitemap
   node scripts/verify-release.mjs https://www.gyansutraapp.com/ YOUR_FULL_COMMIT_SHA --require-no-store --sitemap
   node scripts/verify-release.mjs https://gyansutrahq.github.io/GyanSutra/ YOUR_FULL_COMMIT_SHA --github-pages
   ```
   GitHub Pages does not apply the Cloudflare-specific `_headers` file; the client release check still runs. Only run verification on hosts you use for delivery. A site that redirects to the canonical host is checked at the redirected endpoint. Check `/health` on the API separately when the backend was part of the release.
4. In staging, keep a verse URL open from the prior build, publish the new build, then bring the tab to the foreground. Verify the release changes without losing the verse number or filter. Open a chapter, a verse detail deep link, a search URL, and a Purana section directly. Confirm the old content is not swapped in on a deliberately slow connection.

The optional production freshness workflow runs these canonical and www checks after each push to main once the repository Actions variable `GS_VERIFY_PRODUCTION` is set to `true`. It waits for Cloudflare’s version marker before verifying. Enable it only after the first deployment of this patch, with both hostnames pointed at the intended site.
