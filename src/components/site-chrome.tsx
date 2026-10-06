import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { OFFICE } from "@/lib/brand";

const NAV = [
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Insights" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="display text-2xl">
      CENTER<span className="text-primary">BOLT</span>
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
    <button onClick={toggle} aria-label="Toggle colour theme" className="p-2 rounded-md hover:text-primary transition-colors">
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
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
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-sm border-b border-border">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Logo />
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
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
              <Link to={isAdmin ? "/admin" : "/dashboard"} className="bg-inverse text-inverse-foreground px-4 py-2 text-sm font-semibold rounded-md hover:bg-primary transition-colors">
                {isAdmin ? "Admin" : "Dashboard"}
              </Link>
              <button onClick={signOut} className="text-sm px-2 hover:text-primary">Sign out</button>
            </div>
          ) : (
            <Link to="/auth" className="hidden sm:inline-block bg-inverse text-inverse-foreground px-4 py-2 text-sm font-semibold rounded-md hover:bg-primary transition-colors">
              Client Login
            </Link>
          )}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-border px-6 py-4 flex flex-col gap-3 text-sm font-medium">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)}>{n.label}</Link>
          ))}
          {user ? (
            <>
              <Link to={isAdmin ? "/admin" : "/dashboard"} onClick={() => setOpen(false)}>{isAdmin ? "Admin" : "Dashboard"}</Link>
              <button className="text-left" onClick={signOut}>Sign out</button>
            </>
          ) : (
            <Link to="/auth" onClick={() => setOpen(false)}>Client Login</Link>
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
          <p className="display text-2xl">CENTER<span className="text-primary">BOLT</span></p>
          <p className="mt-3 text-sm text-muted-foreground max-w-[34ch]">{OFFICE.address}.</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{OFFICE.email} · {OFFICE.phone}</p>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Engage</p>
          <Link to="/dashboard" className="block text-sm font-semibold hover:text-primary">Request Quote</Link>
          <Link to="/auth" className="block text-sm hover:text-primary mt-2">Client Login</Link>
          <Link to="/blog" className="block text-sm hover:text-primary mt-2">Insights</Link>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Pricing</p>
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
    <div className="border-t border-inverse-foreground/10 bg-primary text-primary-foreground overflow-hidden">
      <div className="flex w-max whitespace-nowrap display text-sm sm:text-lg py-2 sm:py-3 animate-ticker">
        {row.map((t, i) => (
          <span key={i} className="px-4 sm:px-6">{t} <span className="pl-4 sm:pl-6">·</span></span>
        ))}
      </div>
    </div>
  );
}
