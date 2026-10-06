import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { listPosts } from "@/lib/public.functions";

const postsQ = queryOptions({ queryKey: ["posts"], queryFn: () => listPosts() });

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Insights — Centerbolt Engineering Blog" },
      { name: "description", content: "Field notes on M-Pesa integrations, core banking, cloud and pricing for Kenyan enterprises." },
      { property: "og:title", content: "Insights — Centerbolt Engineering Blog" },
      { property: "og:description", content: "Field notes from Centerbolt's Nairobi engineering team." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQ),
  errorComponent: () => <p className="p-12 text-center">Couldn't load articles.</p>,
  notFoundComponent: () => <p className="p-12 text-center">Not found.</p>,
  component: Blog,
});

function Blog() {
  const { data } = useSuspenseQuery(postsQ);
  return (
    <section className="max-w-[1200px] mx-auto px-6 py-20">
      <p className="eyebrow mb-4">(04) Insights</p>
      <h1 className="display text-5xl md:text-7xl leading-[0.9] mb-14">From the engineering desk</h1>
      <div className="divide-y divide-border border-y border-border">
        {data.map((p) => (
          <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="group grid md:grid-cols-[160px_1fr] gap-4 py-8">
            <span className="font-mono text-xs text-muted-foreground pt-2">{new Date(p.published_at).toLocaleDateString("en-KE", { dateStyle: "medium" })}</span>
            <div>
              <h2 className="display text-2xl md:text-3xl group-hover:text-primary transition-colors">{p.title}</h2>
              <p className="mt-2 text-muted-foreground">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
