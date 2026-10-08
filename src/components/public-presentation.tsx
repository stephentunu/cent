import { Link } from "@tanstack/react-router";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ServiceCard({ icon: Icon, title, description, number }: { icon: LucideIcon; title: string; description: string; number: string }) {
  return (
    <Link to="/services" className="group floating-card relative flex h-full flex-col rounded-lg border border-border bg-card p-7 text-card-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div className="mb-6 flex items-center justify-between">
        <Icon className="size-8 text-primary" strokeWidth={1.5} />
        <span className="font-mono text-xs text-muted-foreground">{number}</span>
      </div>
      <h3 className="font-display text-xl font-extrabold">{title}</h3>
      <p className="mt-3 mb-7 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <span className="mt-auto flex items-center gap-2 text-sm font-semibold">Explore solution <ArrowRight className="size-4 text-primary transition-transform group-hover:translate-x-1" /></span>
    </Link>
  );
}

export function ProjectCTA() {
  return (
    <section className="border-t border-border bg-secondary">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-7 px-6 py-14 md:flex-row md:items-center">
        <div><p className="eyebrow mb-3">Your next chapter</p><h2 className="display text-3xl md:text-4xl">Let’s build what’s next.</h2><p className="mt-3 text-muted-foreground">Bring your challenge. We’ll bring the engineering.</p></div>
        <Button asChild size="lg" className="h-12 shrink-0"><Link to="/dashboard">Start a conversation <ArrowRight /></Link></Button>
      </div>
    </section>
  );
}