import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authSchema } from "@/lib/brand";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Sign in — Centerbolt Technologies" },
      { name: "description", content: "Sign in or create a Centerbolt client account to request quotes and track projects." },
      { property: "og:title", content: "Sign in — Centerbolt" },
      { property: "og:description", content: "Secure access to the Centerbolt client portal." },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: AuthPage,
});

const signupExtra = z.object({ full_name: z.string().trim().min(2).max(100), company: z.string().trim().max(120) });

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [form, setForm] = useState({ email: "", password: "", full_name: "", company: "" });
  const [busy, setBusy] = useState(false);

  const goHome = async (userId: string) => {
    const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    navigate({ to: data ? "/admin" : "/dashboard" });
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => data.user && goHome(data.user.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "forgot") {
        const em = z.string().email().safeParse(form.email);
        if (!em.success) return void toast.error("Enter a valid email");
        const { error } = await supabase.auth.resetPasswordForEmail(em.data, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        return void toast.success("Check your inbox for a reset link");
      }
      const parsed = authSchema.safeParse(form);
      if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message ?? "Invalid input");
      if (mode === "up") {
        const extra = signupExtra.safeParse(form);
        if (!extra.success) return void toast.error("Enter your full name");
        const { error } = await supabase.auth.signUp({
          ...parsed.data,
          options: { emailRedirectTo: `${window.location.origin}/dashboard`, data: extra.data },
        });
        if (error) throw error;
        toast.success("Account created — confirm via the email we just sent you.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
        if (error) throw error;
        await goHome(data.user.id);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` });
    if (r.error) return void toast.error("Google sign-in failed");
    if (r.redirected) return;
    const { data } = await supabase.auth.getUser();
    if (data.user) await goHome(data.user.id);
  };

  return (
    <section className="min-h-[80vh] grid md:grid-cols-2">
      <div className="bg-inverse text-inverse-foreground relative overflow-hidden hidden md:block">
        <div className="absolute inset-0 blueprint-grid" />
        <div className="relative p-16">
          <p className="eyebrow mb-6">Client & admin portal</p>
          <h1 className="display text-6xl leading-[0.9]">One login. Every deliverable.</h1>
          <p className="mt-6 opacity-60 max-w-[40ch]">Request quotes, track status from Pending to Completed, and settle invoices via M-Pesa.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-8">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <h2 className="display text-3xl">{mode === "up" ? "Create account" : mode === "forgot" ? "Reset password" : "Sign in"}</h2>
          {mode === "in" && <p className="text-sm text-muted-foreground -mt-2">Clients and Centerbolt administrators sign in here. New clients can register below.</p>}
          {mode === "up" && (
            <>
              <div><Label htmlFor="n">Full name</Label><Input id="n" value={form.full_name} onChange={set("full_name")} maxLength={100} /></div>
              <div><Label htmlFor="c">Company</Label><Input id="c" value={form.company} onChange={set("company")} maxLength={120} /></div>
            </>
          )}
          <div><Label htmlFor="e">Work email</Label><Input id="e" type="email" value={form.email} onChange={set("email")} maxLength={255} /></div>
          {mode !== "forgot" && (
            <div><Label htmlFor="p">Password</Label><Input id="p" type="password" value={form.password} onChange={set("password")} maxLength={72} /></div>
          )}
          <Button type="submit" disabled={busy} className="w-full uppercase tracking-wide">
            {mode === "up" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}
          </Button>
          {mode !== "forgot" && (
            <Button type="button" variant="outline" className="w-full" onClick={google}>Continue with Google</Button>
          )}
          <div className="flex justify-between text-sm text-muted-foreground">
            <button type="button" onClick={() => setMode(mode === "up" ? "in" : "up")} className="hover:text-primary">
              {mode === "up" ? "Have an account? Sign in" : "New client? Register"}
            </button>
            {mode === "in" && <button type="button" onClick={() => setMode("forgot")} className="hover:text-primary">Forgot password</button>}
            {mode === "forgot" && <button type="button" onClick={() => setMode("in")} className="hover:text-primary">Back</button>}
          </div>
        </form>
      </div>
    </section>
  );
}
