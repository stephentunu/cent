import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { ProjectCTA } from "@/components/public-presentation";
import { listPosts } from "@/lib/public.functions";

const postsQ = queryOptions({ queryKey: ["posts"], queryFn: () => listPosts().catch(() => []) });

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Insights — Centerbolt Engineering Blog" },
      { name: "description", content: "Field notes on M-Pesa integrations, core banking, cloud and pricing for Kenyan enterprises." },
      { property: "og:title", content: "Insights — Centerbolt Engineering Blog" },
      { property: "og:description", content: "Field notes from Centerbolt's Nairobi engineering team." },
      { property: "og:url", content: "https://centerbolt.co.ke/blog" },
    ],
    links: [{ rel: "canonical", href: "https://centerbolt.co.ke/blog" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQ),
  errorComponent: () => <p className="p-12 text-center">Couldn't load articles.</p>,
  notFoundComponent: () => <p className="p-12 text-center">Not found.</p>,
  component: Blog,
});

function Blog() {
  const { data } = useSuspenseQuery(postsQ);
  return (
    <>
    <section className="max-w-[1200px] mx-auto px-6 py-20">
      <p className="eyebrow mb-4">(04) Insights</p>
      <h1 className="display page-title mb-12">From the engineering desk</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((p) => (
          <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="floating-card group flex flex-col gap-6 rounded-lg border border-border bg-card p-7">
            <span className="font-mono text-xs text-muted-foreground pt-2">{new Date(p.published_at).toLocaleDateString("en-KE", { dateStyle: "medium" })}</span>
            <div>
              <h2 className="font-display font-bold text-2xl leading-snug group-hover:text-primary transition-colors">{p.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.excerpt}</p>
            </div>
            <ArrowUpRight className="mt-auto size-5 text-primary" />
          </Link>
        ))}
      </div>
    </section>
    <ProjectCTA />
    </>
  );
}
