import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Check,
  Code2,
  Cloud,
  Database,
  Globe,
  Headphones,
  Layers,
  Plug,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { ProjectCTA } from "@/components/public-presentation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatKES } from "@/lib/brand";
import { calculateCataloguePricing } from "@/lib/commercial-documents";
import { listPublicServiceCatalog } from "@/lib/public.functions";

const catalogQ = queryOptions({
  queryKey: ["public-service-catalogue"],
  queryFn: () => listPublicServiceCatalog().catch(() => []),
});

export const Route = createFileRoute("/services")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Services & Website Design — Centerbolt Technologies" },
      {
        name: "description",
        content:
          "Catalogue of Services, KES planning ranges, VAT/discount rules, and Website Design prices & deliverables from Centerbolt Technologies in Nairobi.",
      },
      { property: "og:title", content: "Services & Website Design — Centerbolt Technologies" },
      {
        property: "og:description",
        content:
          "Software engineering, cloud, data, M-Pesa integrations, cybersecurity, IT support, and website design in KES.",
      },
      { property: "og:url", content: "https://centerbolt.co.ke/services" },
    ],
    links: [{ rel: "canonical", href: "https://centerbolt.co.ke/services" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQ),
  errorComponent: () => <p className="p-12 text-center">Couldn't load services right now.</p>,
  notFoundComponent: () => <p className="p-12 text-center">Not found.</p>,
  component: Services,
});

const SERVICE_ICONS = [Code2, Cloud, Database, Plug, ShieldCheck, Headphones];
const WEBSITE_ICONS = [Globe, Layers, ShoppingCart];

const WEBSITE_PACKAGE_DETAILS: Record<string, readonly string[]> = {
  "Landing page website": [
    "Mobile-first responsive layout & fast load speed",
    "Clear lead / enquiry capture form & WhatsApp link",
    "SSL setup, basic on-page SEO & analytics",
  ],
  "Business website": [
    "Tailored multi-page architecture (Home, Services, About, Contact)",
    "Enquiry forms, school/organisation announcements & CMS-ready sections",
    "Technical SEO metadata, sitemap & search console readiness",
  ],
  "E-commerce website": [
    "Product catalogue, categories, cart & order management",
    "M-Pesa STK Push / PayBill checkout & receipt workflow",
    "Inventory notifications, SSL security & admin training",
  ],
};

function formatRange(minKes: number, maxKes: number | null) {
  if (maxKes && maxKes > minKes) {
    return `${formatKES(minKes)} – ${formatKES(maxKes)}`;
  }
  return `From ${formatKES(minKes)}`;
}

function Services() {
  const { data: catalog } = useSuspenseQuery(catalogQ);
  const serviceItems = catalog.filter((item) => item.catalog_type === "service");
  const websiteItems = catalog.filter((item) => item.catalog_type === "website_design");

  return (
    <>
      <section className="relative overflow-hidden bg-inverse text-inverse-foreground">
        <div className="blueprint-grid absolute inset-0" />
        <div className="relative mx-auto max-w-[1200px] px-6 py-20">
          <p className="eyebrow mb-4">(02) Services &amp; Pricing</p>
          <h1 className="display page-title max-w-[850px] animate-rise">
            Enterprise technology &amp; website design.
          </h1>
          <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-inverse-foreground/80 md:text-lg">
            Indicative Kenya market planning ranges in KES, showing applicable VAT assumptions and
            any active catalogue discounts. Final scope is confirmed through your Client Profile and
            written Quotation.
          </p>
        </div>
      </section>

      {/* Catalogue of Services */}
      <section className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-2">Catalogue of Services</p>
            <h2 className="display text-3xl md:text-4xl">Engineering, Cloud &amp; IT Capabilities</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Every service listing includes its scope summary, billing unit, KES planning range,
              applicable VAT rate, and any active discount.
            </p>
          </div>
          <Button asChild size="lg" className="shrink-0">
            <Link to="/project-profile">
              Configure Project Profile <ArrowRight />
            </Link>
          </Button>
        </div>

        {serviceItems.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {serviceItems.map((item, idx) => {
              const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length] ?? Code2;
              const discountType =
                item.discount_type === "percentage" || item.discount_type === "fixed"
                  ? item.discount_type
                  : null;
              const pricing = calculateCataloguePricing(item.price_kes, item.vat_rate, {
                type: discountType,
                value: item.discount_value,
              });

              return (
                <div
                  key={item.id}
                  className="floating-card flex flex-col rounded-lg border border-border bg-card p-7"
                >
                  <div className="mb-5 flex items-center justify-between gap-2">
                    <Icon className="size-8 text-primary" strokeWidth={1.5} />
                    <Badge variant="outline" className="font-mono text-[10px] uppercase">
                      VAT {item.vat_rate}%
                    </Badge>
                  </div>
                  <span className="font-mono text-xs text-primary">
                    ({String.fromCharCode(97 + idx)}) · {item.billing_label}
                  </span>
                  <h3 className="display mt-2 text-2xl">{item.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                  <div className="mt-auto space-y-2 border-t border-border pt-5">
                    <p className="font-mono text-sm font-semibold">
                      {formatRange(item.price_kes, item.price_max_kes ?? null)}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      Indicative range ·{" "}
                      {pricing.discount > 0
                        ? `Discount: ${item.discount_type === "percentage" ? `${item.discount_value}%` : formatKES(pricing.discount)}`
                        : "Standard catalogue rate"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card p-8 text-sm text-muted-foreground">
            Public service catalogue entries are managed in the Centerbolt Admin Console. Request a
            custom quote through the client portal for an itemised KES proposal.
          </div>
        )}
      </section>

      {/* Website Design Prices & Details */}
      <section className="border-t border-border bg-muted/40">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <div className="mb-10 max-w-2xl">
            <p className="eyebrow mb-2">Website Design Prices &amp; Details</p>
            <h2 className="display text-3xl md:text-4xl">
              Built for Kenyan Schools, Organisations &amp; Stores
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Transparent planning ranges for landing pages, corporate or school websites, and
              M-Pesa-enabled e-commerce platforms — with clear deliverables and tax visibility.
            </p>
          </div>

          {websiteItems.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {websiteItems.map((pkg, idx) => {
                const Icon = WEBSITE_ICONS[idx % WEBSITE_ICONS.length] ?? Globe;
                const discountType =
                  pkg.discount_type === "percentage" || pkg.discount_type === "fixed"
                    ? pkg.discount_type
                    : null;
                const pricing = calculateCataloguePricing(pkg.price_kes, pkg.vat_rate, {
                  type: discountType,
                  value: pkg.discount_value,
                });
                const highlights = WEBSITE_PACKAGE_DETAILS[pkg.name] ?? [];

                return (
                  <div
                    key={pkg.id}
                    className="floating-card flex flex-col rounded-lg border border-border bg-card p-7"
                  >
                    <div className="mb-5 flex items-center justify-between gap-2">
                      <Icon className="size-8 text-primary" strokeWidth={1.5} />
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        {pkg.billing_label}
                      </Badge>
                    </div>
                    <h3 className="display text-2xl">{pkg.name}</h3>
                    <p className="mt-3 font-mono text-lg font-bold text-primary">
                      {formatRange(pkg.price_kes, pkg.price_max_kes ?? null)}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      VAT {pkg.vat_rate}% applicable ·{" "}
                      {pricing.discount > 0
                        ? `Discount: ${pkg.discount_type === "percentage" ? `${pkg.discount_value}%` : formatKES(pricing.discount)}`
                        : "Est. incl. VAT from " + formatKES(pricing.totalWithVat)}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                      {pkg.description}
                    </p>
                    {highlights.length > 0 && (
                      <ul className="mt-5 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                        {highlights.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <Button asChild variant="outline" className="mt-6 w-full">
                      <Link to="/project-profile">
                        Select in Project Profile <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-lg border border-border bg-card p-8 text-sm text-muted-foreground">
              Website design packages will appear here once published from the admin catalogue.
            </div>
          )}
        </div>
      </section>

      <ProjectCTA />
    </>
  );
}
