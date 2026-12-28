import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { OFFICE } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import companyLogo from "@/assets/centerbolt-logo-c.png";

const NAV = [
  { to: "/founders", label: "Founders Profiles" },
  { to: "/project-profile", label: "Project Profile" },
  { to: "/services", label: "Services" },
  { to: "/careers-training", label: "Careers & Training" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Insights" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <Link to="/" aria-label="Centerbolt home" className="flex shrink-0 items-center gap-2.5">
      <img src={companyLogo} alt="" width={1024} height={1024} className="size-11 shrink-0 object-contain sm:size-12" />
      <span className="flex flex-col">
        <span className="font-display text-lg font-extrabold leading-tight sm:text-xl">CENTER<span className="text-primary">BOLT</span></span>
        <span className="mt-1 text-[9px] font-semibold uppercase leading-tight text-muted-foreground sm:text-[10px]">Technologies Limited</span>
      </span>
    </Link>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const d = localStorage.getItem("cb-theme") === "dark";
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
  }, []);
  const toggle = () => {
    const d = !dark;
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
    localStorage.setItem("cb-theme", d ? "dark" : "light");
  };
  return (
    <Button variant="ghost" size="icon" onClick={toggle} title="Toggle colour theme" aria-label="Toggle colour theme">
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}

export function SiteHeader() {
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="max-w-[1260px] mx-auto px-6 h-20 flex items-center justify-between gap-4">
        <Logo />
        <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-medium whitespace-nowrap">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="hover:text-primary transition-colors" activeProps={{ className: "text-primary" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Button asChild><Link to={isAdmin ? "/admin" : "/dashboard"}>
                {isAdmin ? "Admin" : "Dashboard"}
              </Link></Button>
              <Button variant="ghost" onClick={signOut}>Sign out</Button>
            </div>
          ) : (
            <Button asChild className="hidden sm:inline-flex"><Link to="/auth">Sign in <ArrowRight /></Link></Button>
          )}
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} aria-controls="mobile-nav">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>
      {open && (
        <div id="mobile-nav" className="lg:hidden border-t border-border px-6 py-4 flex flex-col gap-3 text-sm font-medium">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)}>{n.label}</Link>
          ))}
          {user ? (
            <>
              <Link to={isAdmin ? "/admin" : "/dashboard"} onClick={() => setOpen(false)}>{isAdmin ? "Admin" : "Dashboard"}</Link>
              <Button variant="ghost" className="justify-start" onClick={signOut}>Sign out</Button>
            </>
          ) : (
            <Link to="/auth" onClick={() => setOpen(false)}>Sign in</Link>
          )}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-background border-t border-border">
      <div className="max-w-[1200px] mx-auto px-6 py-16 grid md:grid-cols-[1.4fr_1fr_1fr] gap-10">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-muted-foreground max-w-[34ch]">{OFFICE.address}.</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{OFFICE.email} · {OFFICE.phone}</p>
        </div>
        <div>
          <p className="font-mono text-xs uppercase text-muted-foreground mb-3">Engage</p>
          <Link to="/project-profile" className="block text-sm font-semibold hover:text-primary">Project Profile</Link>
          <Link to="/dashboard" className="block text-sm hover:text-primary mt-2">Request Quote</Link>
          <Link to="/auth" className="block text-sm hover:text-primary mt-2">Sign in</Link>
          <Link to="/blog" className="block text-sm hover:text-primary mt-2">Insights</Link>
        </div>
        <div>
          <p className="font-mono text-xs uppercase text-muted-foreground mb-3">Pricing</p>
          <p className="text-sm text-muted-foreground">Retainers from KES 450,000 / mo. All Kenyan engagements quoted in KES, VAT inclusive.</p>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center font-mono text-xs text-muted-foreground">
        © {new Date().getFullYear()} {OFFICE.name} · Registered in Kenya
      </div>
    </footer>
  );
}

export function TechTicker() {
  const items = ["Core Banking", "Kubernetes", "M-Pesa Daraja", "TypeScript", "PostgreSQL", "ISO 27001", "Azure", "AWS Cape Town", "Kenya DPA 2019", "Terraform"];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden text-foreground">
      <div className="flex w-max whitespace-nowrap font-display font-semibold text-base sm:text-xl py-2 sm:py-3 animate-ticker">
        {row.map((t, i) => (
          <span key={i} className="px-4 sm:px-6">{t} <span className="pl-4 sm:pl-6 text-primary">/</span></span>
        ))}
      </div>
    </div>
  );
}
