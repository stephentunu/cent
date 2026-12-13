<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Project rules

- Roles live in `user_roles` and are checked via `has_role()`; access to data is enforced by RLS, route guards are UX only.
- Public pages read data through publishable-key server functions in `src/lib/public.functions.ts`; signed-in pages use the browser client under RLS.
- Shared business constants and Zod schemas (categories, statuses, KES formatting, limits) live in `src/lib/brand.ts` so forms and tests share one source.
- Public presentation shares semantic global design tokens and reusable floating-card styling; keeping visual effects centralized preserves theme and reduced-motion consistency without changing portal business logic.
- Header and footer reuse the same logo component, and the favicon is resized from that logo's symbol so the company identity stays consistent.
- Keep quotation and invoice authoring together in the admin workspace, share pure KES/VAT calculations, and generate branded PDFs in the browser to avoid persisting client financial details.
- Generate sitemap URLs from route-level `staticData.sitemap` decisions and include published article slugs through the server route, avoiding a stale hand-maintained URL list.
- Keep company catalogue entries in Lovable Cloud with public visibility controlled by approved active flags; keep client profiles and document drafts local unless persistence is explicitly requested, so private commercial terms are not exposed.
