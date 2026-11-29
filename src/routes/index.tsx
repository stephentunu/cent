import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Code2, Cloud, Database, ShieldCheck, Quote, Check, Layers, Smartphone, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TechTicker } from "@/components/site-chrome";
import { ServiceCard, ProjectCTA } from "@/components/public-presentation";
import { listApprovedFeedback, listPosts } from "@/lib/public.functions";
import skyline from "@/assets/nairobi-skyline.jpg";
import portal from "@/assets/portal-preview.jpg";

const feedbackQ = queryOptions({ queryKey: ["feedback", "public"], queryFn: () => listApprovedFeedback().catch(() => []) });
const postsQ = queryOptions({ queryKey: ["posts"], queryFn: () => listPosts().catch(() => []) });
export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Centerbolt Technologies Limited — Enterprise technology, engineered in Kenya" },
      { name: "description", content: "Nairobi engineering firm building enterprise software, M-Pesa integrations, managed cloud and data platforms for Kenyan businesses." },
      { property: "og:title", content: "Centerbolt Technologies Limited — Enterprise technology" },
      { property: "og:description", content: "Custom software, cloud and integrations. Engineered in Nairobi for Kenyan enterprises." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://centerbolt.co.ke/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://centerbolt.co.ke/" }],
  }),
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(feedbackQ), context.queryClient.ensureQueryData(postsQ)]); },
  errorComponent: () => <p className="p-12 text-center">Couldn't load this page. Please refresh.</p>,
  notFoundComponent: () => <p className="p-12 text-center">Not found.</p>, component: Home,
});
const SERVICES = [
  { icon: Code2, title: "Custom software", description: "Purpose-built platforms, enterprise applications and banking systems tailored to the way your business operates." },
  { icon: Cloud, title: "Cloud & infrastructure", description: "Resilient cloud environments, managed operations and infrastructure that grows with your organisation." },
  { icon: Database, title: "Data & intelligence", description: "Connect your data, automate reporting and turn operational insight into confident business decisions." },
];
const INDUSTRIES = [{ icon: Layers, name: "Banking & SACCOs" }, { icon: Smartphone, name: "Retail & commerce" }, { icon: Network, name: "Logistics & operations" }, { icon: ShieldCheck, name: "Public sector" }];
function Home() {
  const { data: feedback } = useSuspenseQuery(feedbackQ);
  const { data: posts } = useSuspenseQuery(postsQ);
  const quote = feedback[0];
  return <>
    <section className="relative bg-inverse text-inverse-foreground">
      <img src={skyline} alt="Architectural view of Nairobi's modern business district" width={1920} height={1024} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 hero-overlay" />
      <div className="relative mx-auto max-w-[1200px] px-6 py-16 md:py-20">
        <p className="mb-6 flex items-center gap-3 font-mono text-xs uppercase"><span className="h-px w-8 bg-primary" />Engineered in Kenya. Built for enterprise.</p>
        <h1 className="display max-w-[720px] text-4xl leading-[1.08] sm:text-5xl md:text-6xl animate-rise">Centerbolt<br />Technologies Limited<span className="text-primary">.</span></h1>
        <p className="mt-6 max-w-[490px] text-lg leading-relaxed text-inverse-foreground/85">Technology that moves your business forward. Software, cloud and integrations — built around your ambitions, delivered from Nairobi.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-12"><Link to="/dashboard">Discuss your project <ArrowRight /></Link></Button>
          <Button asChild variant="outline" size="lg" className="h-12 border-inverse-foreground/40 bg-transparent text-inverse-foreground hover:bg-inverse-foreground/10 hover:text-inverse-foreground"><Link to="/services">Our solutions</Link></Button>
        </div>
        <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs text-inverse-foreground/85"><span className="flex items-center gap-2"><Check className="size-4 text-primary" />Kenyan market expertise</span><span className="flex items-center gap-2"><Check className="size-4 text-primary" />Enterprise-focused delivery</span></div>
      </div>
    </section>
    <section className="relative mx-auto max-w-[1200px] px-6 pt-8 pb-14 md:-mt-8 md:pt-0">
      <div className="grid gap-5 md:grid-cols-3">{SERVICES.map((s,i) => <ServiceCard key={s.title} {...s} number={`0${i+1}`} />)}</div>
    </section>
    <section className="border-y border-border bg-muted/60"><div className="mx-auto max-w-[1200px] px-6 py-6"><p className="mb-4 text-center font-mono text-xs uppercase text-muted-foreground">Built on proven technology</p><TechTicker /></div></section>
    <section className="mx-auto grid max-w-[1200px] gap-10 px-6 py-20 md:grid-cols-[.9fr_1.1fr] md:gap-20 md:py-24">
      <div><p className="eyebrow mb-4">Local understanding. Enterprise ambition.</p><h2 className="display text-3xl leading-tight md:text-4xl">Your business is unique.<br />Your technology should be too.</h2><Button asChild variant="link" className="mt-6 p-0"><Link to="/about">Meet Centerbolt <ArrowRight /></Link></Button></div>
      <div><p className="text-lg leading-relaxed text-muted-foreground">We connect engineering expertise with the realities of doing business in Kenya. From M-Pesa and banking integrations to secure cloud platforms, our work is built around the systems you depend on.</p><div className="mt-7 grid gap-4 sm:grid-cols-2">{["Kenyan payments & compliance", "Clear, KES-denominated scope", "Connected enterprise systems", "Transparent project tracking"].map(t => <p key={t} className="flex items-center gap-3 text-sm font-medium"><Check className="size-4 shrink-0 text-primary" />{t}</p>)}</div></div>
    </section>
    <section className="bg-inverse text-inverse-foreground"><div className="mx-auto max-w-[1200px] px-6 py-16"><p className="eyebrow mb-4">Industry solutions</p><div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><h2 className="display max-w-[540px] text-3xl md:text-4xl">Built for the sectors<br />that keep Kenya moving.</h2><Button asChild variant="link" className="p-0 text-inverse-foreground"><Link to="/services">Explore our capabilities <ArrowRight /></Link></Button></div><div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">{INDUSTRIES.map(({ icon: Icon, name }) => <Link key={name} to="/services" className="group border-t border-inverse-foreground/20 pt-6"><Icon className="mb-4 size-7 text-primary" strokeWidth={1.5} /><span className="flex items-center justify-between gap-2 text-sm font-semibold">{name}<ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" /></span></Link>)}</div></div></section>
    <section className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-24">
      <div className="relative"><img src={portal} alt="Illustrative Centerbolt project portal preview" width={1200} height={800} loading="lazy" className="aspect-[3/2] w-full rounded-lg border border-border object-cover" /><div className="floating-card absolute -bottom-5 right-4 flex items-center gap-3 rounded-md border border-border bg-card px-5 py-4 text-card-foreground"><ShieldCheck className="size-7 text-primary" /><div><p className="text-sm font-semibold">A connected client experience</p><p className="mt-1 text-xs text-muted-foreground">Requests. Progress. Feedback.</p></div></div></div>
      <div><p className="eyebrow mb-4">Clarity at every stage</p><h2 className="display text-3xl leading-tight md:text-4xl">One relationship.<br />Every step, connected.</h2><p className="mt-5 leading-relaxed text-muted-foreground">Keep the conversation and your project in one place. Submit your requirements, follow request status and share feedback through your Centerbolt client account.</p><Button asChild variant="outline" className="mt-7"><Link to="/auth">Go to client portal <ArrowRight /></Link></Button></div>
    </section>
    {quote && <section className="border-y border-border bg-muted/60"><div className="mx-auto max-w-[900px] px-6 py-16 text-center"><Quote className="mx-auto mb-6 size-9 text-primary" /><blockquote className="font-display text-2xl font-semibold leading-relaxed md:text-3xl">“{quote.message}”</blockquote><p className="mt-7 text-sm font-semibold">{quote.author_name}</p>{quote.company && <p className="mt-1 text-sm text-muted-foreground">{quote.company}</p>}</div></section>}
    {posts.length > 0 && <section className="mx-auto max-w-[1200px] px-6 py-20"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow mb-3">Perspectives & insights</p><h2 className="display text-3xl md:text-4xl">From the engineering desk.</h2></div><Button asChild variant="link" className="p-0"><Link to="/blog">All insights <ArrowRight /></Link></Button></div><div className="mt-9 grid gap-6 md:grid-cols-3">{posts.slice(0,3).map((p,i) => <Link key={p.slug} to="/blog/$slug" params={{slug:p.slug}} className="floating-card group flex flex-col rounded-lg border border-border bg-card p-7"><div className="mb-6 flex items-center justify-between font-mono text-xs text-muted-foreground"><span>INSIGHT / 0{i+1}</span><ArrowRight className="size-5 text-primary" /></div><h3 className="font-display text-xl font-bold leading-snug group-hover:text-primary">{p.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.excerpt}</p><p className="mt-auto pt-6 font-mono text-xs text-muted-foreground">{new Date(p.published_at).toLocaleDateString("en-KE",{dateStyle:"medium"})}</p></Link>)}</div></section>}
    <ProjectCTA />
  </>;
}
