import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ProjectCTA } from "@/components/public-presentation";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "About — Centerbolt Technologies" },
      { name: "description", content: "A Nairobi engineering firm of 42 people delivering software and infrastructure for Kenyan banks, SACCOs, retailers and logistics companies." },
      { property: "og:title", content: "About Centerbolt Technologies" },
      { property: "og:description", content: "Founded in Nairobi in 2017. 120+ engagements delivered across East Africa." },
      { property: "og:url", content: "https://centerbolt.co.ke/about" },
    ],
    links: [{ rel: "canonical", href: "https://centerbolt.co.ke/about" }],
  }),
  component: About,
});

const STATS = [
  ["2017", "Founded in Nairobi"],
  ["42", "Engineers & analysts"],
  ["120+", "Engagements delivered"],
  ["99.95%", "Managed uptime"],
];

function About() {
  return (
    <>
      <section className="bg-inverse text-inverse-foreground relative overflow-hidden">
        <div className="absolute inset-0 blueprint-grid" />
        <div className="relative max-w-[1200px] mx-auto px-6 py-20">
          <p className="eyebrow mb-4">(03) About</p>
          <h1 className="display page-title max-w-[850px] animate-rise">Built in Nairobi, for the way Kenya runs.</h1>
        </div>
      </section>
      <section className="max-w-[1200px] mx-auto px-6 py-20 grid md:grid-cols-2 gap-16">
        <div className="space-y-5 text-muted-foreground">
          <p className="text-foreground text-lg">Centerbolt Technologies Limited was founded in 2025 by three engineers who had spent a decade integrating systems for Kenyan banks and mobile money operators.</p>
          <p>We saw the same pattern repeatedly: enterprises paying international rates for consultants who did not understand M-Pesa reconciliation, KRA eTIMS, SASRA reporting or the realities of load-shedding in a data centre in Industrial Area.</p>
          <p>Today our team of 42 serves SACCOs, retailers, logistics firms and county governments. Every engagement is quoted in KES, run from our Westlands office, and tracked transparently in the client portal.</p>
          <Button asChild variant="outline" className="mt-2">
            <Link to="/founders">Meet our Founders <ArrowRight /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-5 self-start">
          {STATS.map(([n, l]) => (
            <div key={l} className="floating-card rounded-lg border border-border bg-card p-5 sm:p-7">
              <p className="display text-4xl text-primary">{n}</p>
              <p className="mt-2 font-mono text-xs uppercase text-muted-foreground">{l}</p>
            </div>
          ))}
        </div>
      </section>
      <ProjectCTA />
    </>
  );
}
