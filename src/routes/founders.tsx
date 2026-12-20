import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, GraduationCap, Users } from "lucide-react";
import { ProjectCTA } from "@/components/public-presentation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FOUNDER_PROFILES, LEADERSHIP_VALUES } from "@/lib/founders";

export const Route = createFileRoute("/founders")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Founders Profiles — Centerbolt Technologies" },
      {
        name: "description",
        content:
          "Meet the founding directors of Centerbolt Technologies Limited: Moses Abuya, Kevin Bett, Tunu Iha, and Mark Agwanda.",
      },
      { property: "og:title", content: "Founders Profiles — Centerbolt Technologies" },
      {
        property: "og:description",
        content:
          "Multidisciplinary executive leadership across software engineering, finance, innovation, legal governance, standards, education, and human resources.",
      },
      { property: "og:url", content: "https://centerbolt.co.ke/founders" },
    ],
    links: [{ rel: "canonical", href: "https://centerbolt.co.ke/founders" }],
  }),
  component: FoundersProfilesPage,
});

function FoundersProfilesPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-inverse text-inverse-foreground">
        <div className="blueprint-grid absolute inset-0" />
        <div className="relative mx-auto max-w-[1200px] px-6 py-20">
          <p className="eyebrow mb-4">(01) Leadership</p>
          <h1 className="display page-title max-w-[900px] animate-rise">Founders Profiles</h1>
          <p className="mt-5 max-w-[66ch] text-base leading-relaxed text-inverse-foreground/80 md:text-lg">
            Centerbolt Technologies Limited is led by four co-founding directors uniting software
            design, production standards, innovation, finance, legal governance, public policy, and
            human capital development.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/services">
                Explore our services <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-inverse-foreground/35 bg-transparent text-inverse-foreground hover:bg-inverse-foreground/10 hover:text-inverse-foreground"
            >
              <Link to="/about">About Centerbolt</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Founding Directors Grid */}
      <section className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-2">Founding Directors</p>
            <h2 className="display text-3xl md:text-4xl">
              Diverse expertise, one accountable team
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm text-muted-foreground">
            Each founder oversees a core operational pillar while partnering closely with Kenyan
            schools, enterprises, and public institutions.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {FOUNDER_PROFILES.map((founder) => (
            <article
              key={founder.id}
              className="floating-card flex flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-muted">
                <img
                  src={founder.photo}
                  alt={`${founder.name} — ${founder.role}`}
                  loading="lazy"
                  className={`h-full w-full object-cover ${founder.photoPosition}`}
                />
                <span className="absolute top-4 left-4 rounded border border-border bg-background/90 px-2.5 py-1 font-mono text-xs font-semibold text-foreground backdrop-blur-sm">
                  FOUNDER / {founder.order}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="display text-2xl sm:text-3xl">{founder.name}</h3>
                    <p className="mt-1.5 text-sm font-semibold text-primary">{founder.role}</p>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px] uppercase">
                    Co-Founder
                  </Badge>
                </div>

                <div className="mt-4 space-y-1.5 rounded-md border border-border bg-muted/40 p-3.5 text-xs">
                  <p className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-muted-foreground">
                    <GraduationCap className="size-3.5 text-primary" /> Academic background
                  </p>
                  {founder.credentials.map((cred) => (
                    <p key={cred} className="font-medium text-foreground">
                      {cred}
                    </p>
                  ))}
                </div>

                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                  {founder.summary}
                </p>

                <div className="mt-auto pt-6">
                  <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Key leadership focus
                  </p>
                  <ul className="space-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
                    {founder.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Inclusive Leadership Values */}
      <section className="border-t border-border bg-muted/40">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <div className="mb-10 flex items-center gap-2">
            <Users className="size-5 text-primary" />
            <p className="eyebrow">How we lead</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {LEADERSHIP_VALUES.map((val) => (
              <div
                key={val.title}
                className="rounded-lg border border-border bg-card p-6 text-card-foreground"
              >
                <h3 className="font-display text-lg font-bold">{val.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProjectCTA />
    </>
  );
}
