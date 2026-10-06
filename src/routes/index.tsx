import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { TechTicker } from "@/components/site-chrome";
import { listApprovedFeedback, listPosts } from "@/lib/public.functions";
import portal from "@/assets/portal-preview.jpg";

const feedbackQ = queryOptions({ queryKey: ["feedback", "public"], queryFn: () => listApprovedFeedback() });
const postsQ = queryOptions({ queryKey: ["posts"], queryFn: () => listPosts() });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Centerbolt Technologies — Software that ships at full sprint" },
      { name: "description", content: "Nairobi engineering firm building core banking integrations, M-Pesa payments and managed cloud for Kenyan enterprises." },
      { property: "og:title", content: "Centerbolt Technologies — Nairobi software engineering" },
      { property: "og:description", content: "Custom software, managed cloud and data for Kenyan enterprises, quoted in KES." },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(feedbackQ), context.queryClient.ensureQueryData(postsQ)]);
  },
  errorComponent: () => <p className="p-12 text-center">Couldn't load this page. Please refresh.</p>,
  notFoundComponent: () => <p className="p-12 text-center">Not found.</p>,
  component: Home,
});

const SERVICES = [
  { k: "a", t: "Custom Software", d: "Bespoke platforms built for Kenyan compliance, from ERP rollouts to SACCO and fintech rails." },
  { k: "b", t: "Managed Cloud", d: "Azure and AWS operations with 99.95% uptime SLAs and Nairobi-based on-call engineers." },
  { k: "c", t: "Data & AI", d: "Pipelines and models that turn operational records into decisions your board can act on." },
];

function Home() {
  const { data: feedback } = useSuspenseQuery(feedbackQ);
  const { data: posts } = useSuspenseQuery(postsQ);
  const quote = feedback[0];

  return (
    <>
      <section className="relative bg-inverse text-inverse-foreground overflow-hidden">
        <div className="absolute inset-0 pointer-events-none blueprint-grid" />
        <div className="absolute -left-24 top-1/2 -translate-y-1/2 -rotate-[18deg] opacity-[0.06] display text-[42vw] leading-none select-none pointer-events-none">BOLT</div>
        <div className="relative max-w-[1200px] mx-auto px-6 py-24 md:py-32">
          <p className="eyebrow mb-6 animate-rise">(01) Nairobi · KES-denominated delivery</p>
          <h1 className="display text-[13vw] md:text-[8.5vw] leading-[0.86] max-w-[16ch] text-balance animate-wipe">Software that ships at full sprint</h1>
          <p className="mt-8 max-w-[52ch] text-lg opacity-70 text-pretty animate-rise [animation-delay:.25s]">
            Centerbolt builds and runs the systems Kenyan enterprises depend on — from core banking integrations to 24/7 managed infrastructure.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4 animate-rise [animation-delay:.4s]">
            <Link to="/dashboard" className="bg-primary text-primary-foreground px-7 py-4 text-base font-semibold uppercase tracking-wide rounded-md hover:bg-inverse-foreground hover:text-inverse transition-colors">
              Request Quote
            </Link>
            <span className="font-mono text-xs opacity-50">→ routed to secure client portal</span>
          </div>
        </div>
        <TechTicker />
      </section>

      <section className="max-w-[1200px] mx-auto px-6 py-24">
        <h2 className="display text-4xl md:text-5xl mb-14 max-w-[18ch]">What we engineer</h2>
        <div className="grid md:grid-cols-3 gap-px bg-border border border-border rounded-lg overflow-hidden">
          {SERVICES.map((s, i) => (
            <div key={s.k} className="bg-background p-8 animate-rise" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
              <span className="font-mono text-xs text-primary">({s.k})</span>
              <h3 className="display text-xl mt-3 mb-3">{s.t}</h3>
              <p className="text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
        <Link to="/services" className="inline-block mt-8 font-mono text-sm hover:text-primary">All services →</Link>
      </section>

      <section className="bg-inverse text-inverse-foreground">
        <div className="max-w-[1200px] mx-auto px-6 py-24 grid md:grid-cols-[1.1fr_1fr] gap-16 items-center">
          <div>
            <span className="eyebrow">(d) portal preview</span>
            <h2 className="display text-4xl mt-4 mb-4 max-w-[16ch]">One login. Every deliverable.</h2>
            <p className="opacity-60 max-w-[46ch]">Clients sign in to submit service requests, track their status, and settle invoices in KES. Admins see the same data with delivery controls.</p>
          </div>
          <img src={portal} alt="Centerbolt client portal showing milestones and a KES invoice" width={1200} height={800} loading="lazy" className="w-full aspect-[3/2] object-cover rounded-lg" />
        </div>
      </section>

      {quote && (
        <section className="max-w-[1200px] mx-auto px-6 py-24">
          <blockquote className="max-w-[22ch] text-2xl md:text-3xl display leading-[1.1]">"{quote.message}"</blockquote>
          <p className="mt-6 font-mono text-sm text-muted-foreground">
            — {quote.author_name}{quote.company ? `, ${quote.company}` : ""} · <span className="text-primary">Verified</span>
          </p>
        </section>
      )}

      {posts.length > 0 && (
        <section className="border-t border-border">
          <div className="max-w-[1200px] mx-auto px-6 py-20">
            <span className="eyebrow">(e) from the engineering desk</span>
            <div className="mt-8 grid md:grid-cols-3 gap-8">
              {posts.slice(0, 3).map((p) => (
                <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="group">
                  <h3 className="display text-xl group-hover:text-primary transition-colors">{p.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
