import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Code2, Cloud, Database, Plug, ShieldCheck, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectCTA } from "@/components/public-presentation";

export const Route = createFileRoute("/services")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Services — Centerbolt Technologies" },
      { name: "description", content: "Custom software, managed cloud, data & AI, M-Pesa integrations, cybersecurity and managed IT for Kenyan enterprises." },
      { property: "og:title", content: "Services — Centerbolt Technologies" },
      { property: "og:description", content: "Six practice areas, priced in KES, delivered from Nairobi." },
      { property: "og:url", content: "https://centerbolt.co.ke/services" },
    ],
    links: [{ rel: "canonical", href: "https://centerbolt.co.ke/services" }],
  }),
  component: Services,
});

const ICONS = [Code2, Cloud, Database, Plug, ShieldCheck, Headphones];
const ITEMS = [
  { t: "Custom Software", p: "From KES 850,000", d: "Member portals, ERP extensions and internal tools built in TypeScript and Go. Fixed-scope milestones, signed off in your client portal before the next begins." },
  { t: "Managed Cloud", p: "From KES 180,000 / mo", d: "Azure and AWS (Cape Town region) landing zones, Kubernetes operations, cost reviews and a 99.95% uptime SLA with Nairobi on-call engineers." },
  { t: "Data & AI", p: "From KES 600,000", d: "Warehousing on PostgreSQL and BigQuery, credit-scoring models for lenders, and dashboards your finance team will actually open." },
  { t: "Integrations & M-Pesa", p: "From KES 450,000", d: "Daraja STK Push, C2B and B2C, bank APIs, KRA eTIMS and core banking connectors, with nightly reconciliation built in." },
  { t: "Cybersecurity & Compliance", p: "From KES 350,000", d: "Kenya Data Protection Act 2019 readiness, CBK and SASRA IT audits, penetration testing and ISO 27001 gap assessments." },
  { t: "Managed IT Support", p: "From KES 95,000 / mo", d: "Helpdesk, device management and network support for offices across Nairobi, Mombasa and Kisumu, with a 4-hour on-site response." },
];

function Services() {
  return (
    <>
      <section className="bg-inverse text-inverse-foreground relative overflow-hidden">
        <div className="absolute inset-0 blueprint-grid" />
        <div className="relative max-w-[1200px] mx-auto px-6 py-20">
          <p className="eyebrow mb-4">(02) Services</p>
          <h1 className="display page-title max-w-[850px] animate-rise">Enterprise technology.<br />One delivery standard.</h1>
        </div>
      </section>
      <section className="max-w-[1200px] mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ITEMS.map((s, i) => { const Icon = ICONS[i] ?? Code2; return (
            <div key={s.t} className="floating-card flex flex-col rounded-lg border border-border bg-card p-7">
              <Icon className="mb-6 size-8 text-primary" strokeWidth={1.5} />
              <span className="font-mono text-xs text-primary">({String.fromCharCode(97 + i)})</span>
              <h2 className="display text-2xl mt-3">{s.t}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{s.d}</p>
              <p className="mt-auto pt-6 font-mono text-sm">{s.p}</p>
            </div>
          ); })}
        </div>
        <Button asChild size="lg" className="mt-10"><Link to="/dashboard">Request Quote <ArrowRight /></Link></Button>
      </section>
      <ProjectCTA />
    </>
  );
}
