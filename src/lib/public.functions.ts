import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  // External hosts (e.g. Vercel) often only expose the VITE_* build-time vars,
  // so fall back to them. These are publishable values, safe to inline.
  const url = process.env["SUPABASE_URL"] || (import.meta.env as { VITE_SUPABASE_URL?: string }).VITE_SUPABASE_URL;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || (import.meta.env as { VITE_SUPABASE_PUBLISHABLE_KEY?: string }).VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Content service is not configured: set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const listPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("blog_posts")
    .select("slug, title, excerpt, author, published_at")
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getPost = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { data: post, error } = await publicClient()
      .from("blog_posts")
      .select("slug, title, excerpt, content, author, published_at")
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return post;
  });

export const listApprovedFeedback = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("feedback")
    .select("id, author_name, company, message, rating")
    .eq("is_approved", true)
    .order("created_at", { ascending: false })
    .limit(6);
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const listPublicServiceCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("service_catalog_items")
    .select(
      "id, catalog_type, name, description, price_kes, price_max_kes, billing_label, vat_rate, discount_type, discount_value",
    )
    .eq("is_public", true)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
});
