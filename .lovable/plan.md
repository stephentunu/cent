# Centerbolt sitemap

## Goal
Resolve the failing sitemap finding using the public site address `https://centerbolt.co.ke`.

## Changes
- Add a router-derived `/sitemap.xml` endpoint and helper so public page routes stay in sync automatically.
- Include public company pages, the Insights index, and all published article slugs; exclude sign-in, password reset, and authenticated admin/client pages.
- Preserve existing crawler rules and add the sitemap URL to `public/robots.txt`.
- Add a small test for sitemap URL generation and verify the sitemap response and crawler exclusions.
- Record the sitemap approach in `AGENTS.md`, update the SEO roadmap, and mark the finding fixed after confirming the change.

## Technical details
- Use the installed TanStack Start server-route pattern and a session-free publishable-key client for paginated published-post reads.
- Use route-level `staticData.sitemap` decisions; no generated-file edits, static URL list, or generated `lastmod` timestamps.
- Verify with the project's focused tests and by requesting `/sitemap.xml` from the running preview.