import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OFFICE } from "@/lib/brand";

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Contact — Centerbolt Technologies, Nairobi" },
      { name: "description", content: "Visit our Westlands office in Nairobi or request a quote through the client portal." },
      { property: "og:title", content: "Contact Centerbolt Technologies" },
      { property: "og:description", content: "Westlands Business Park, Nairobi. Quotes returned within two working days." },
      { property: "og:url", content: "https://centerbolt.co.ke/contact" },
    ],
    links: [{ rel: "canonical", href: "https://centerbolt.co.ke/contact" }],
  }),
  component: Contact,
});

function Contact() {
  const rows = [
    ["Office", OFFICE.address],
    ["Postal", OFFICE.poBox],
    ["Email", OFFICE.email],
    ["Phone", OFFICE.phone],
    ["Hours", OFFICE.hours],
  ];
  return (
    <>
      <section className="bg-inverse text-inverse-foreground relative overflow-hidden">
        <div className="absolute inset-0 blueprint-grid" />
        <div className="relative max-w-[1200px] mx-auto px-6 py-20">
          <p className="eyebrow mb-4">(05) Contact</p>
          <h1 className="display page-title max-w-[850px] animate-rise">Talk to us in Nairobi.</h1>
        </div>
      </section>
      <section className="max-w-[1200px] mx-auto px-6 py-20 grid md:grid-cols-2 gap-16">
        <dl className="divide-y divide-border border-y border-border">
          {rows.map(([k, v]) => (
            <div key={k} className="py-4 grid grid-cols-[100px_1fr] gap-4">
              <dt className="font-mono text-xs uppercase text-muted-foreground pt-1">{k}</dt>
              <dd className="break-words">{k === "Email" ? <a className="hover:text-primary" href={`mailto:${v}`}>{v}</a> : k === "Phone" ? <a className="hover:text-primary" href={`tel:${v?.replace(/\s/g, "")}`}>{v}</a> : v}</dd>
            </div>
          ))}
        </dl>
        <div>
          <h2 className="display text-3xl">Have a project in mind?</h2>
          <p className="mt-3 text-muted-foreground">Create a client account and submit a service request with your budget and category. We return a scoped quote in KES within two working days.</p>
          <Button asChild size="lg" className="mt-8"><Link to="/dashboard">Request Quote <ArrowRight /></Link></Button>
        </div>
      </section>
    </>
  );
}
