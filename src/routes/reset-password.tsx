import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authSchema } from "@/lib/brand";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Set a new password — Centerbolt" },
      { name: "description", content: "Choose a new password for your Centerbolt client account." },
      { property: "og:title", content: "Reset password — Centerbolt" },
      { property: "og:description", content: "Reset your Centerbolt client portal password." },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: Reset,
});

function Reset() {
  const [pw, setPw] = useState("");
  const navigate = useNavigate();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = authSchema.shape.password.safeParse(pw);
    if (!r.success) return void toast.error(r.error.issues[0]?.message ?? "Invalid input");
    const { error } = await supabase.auth.updateUser({ password: r.data });
    if (error) return void toast.error(error.message);
    toast.success("Password updated");
    navigate({ to: "/dashboard" });
  };
  return (
    <form onSubmit={submit} className="max-w-sm mx-auto py-24 px-6 space-y-4">
      <h1 className="display text-3xl">New password</h1>
      <div><Label htmlFor="p">Password</Label><Input id="p" type="password" value={pw} onChange={(e) => setPw(e.target.value)} maxLength={72} /></div>
      <Button type="submit" className="w-full">Update password</Button>
    </form>
  );
}
