import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FileText, Smartphone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ClientProfileTemplate } from "@/components/client-profile-template";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/status-badge";
import {
  CATEGORIES,
  MIN_BUDGET_KES,
  categoryLabel,
  feedbackSchema,
  formatKES,
  mpesaSchema,
  serviceRequestSchema,
} from "@/lib/brand";
import {
  calculateCommercialTotals,
  commercialDocumentFromProfile,
  createEmptyClientProfile,
  summarizeProjectProfileScope,
  type ClientProfile,
} from "@/lib/commercial-documents";
import { clearProjectProfileDraft, loadProjectProfileDraft } from "@/lib/project-profile-draft";
import { listPublicServiceCatalog } from "@/lib/public.functions";

export const Route = createFileRoute("/_authenticated/dashboard")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Client Dashboard — Centerbolt" },
      { name: "description", content: "Submit service requests and track their status." },
      { property: "og:title", content: "Client Dashboard — Centerbolt" },
      { property: "og:description", content: "Your Centerbolt client portal." },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: Dashboard,
});

function mapSolutionToCategory(solution: ClientProfile["targetSolution"]) {
  if (solution === "it_services") return "MANAGED_CLOUD";
  return "CUSTOM_SOFTWARE";
}

function Dashboard() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const [requestMode, setRequestMode] = useState<"profile" | "quick">("profile");
  const [profile, setProfile] = useState<ClientProfile>(() => ({
    ...createEmptyClientProfile("school"),
    email: user.email ?? "",
  }));

  const catalog = useQuery({
    queryKey: ["public-service-catalogue"],
    queryFn: () => listPublicServiceCatalog().catch(() => []),
  });

  const requests = useQuery({
    queryKey: ["my-requests", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_requests")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const [form, setForm] = useState({ title: "", category: "", budget_kes: "", description: "" });
  const create = useMutation({
    mutationFn: async () => {
      const p = serviceRequestSchema.safeParse(form);
      if (!p.success) throw new Error(p.error.issues[0]?.message ?? "Invalid input");
      const { error } = await supabase
        .from("service_requests")
        .insert({ ...p.data, user_id: user.id, status: "PENDING" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Request submitted — status: Pending");
      setForm({ title: "", category: "", budget_kes: "", description: "" });
      qc.invalidateQueries({ queryKey: ["my-requests"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const applyProfileToRequest = (validatedProfile: ClientProfile) => {
    const generatedQuote = commercialDocumentFromProfile(validatedProfile);
    const totals = calculateCommercialTotals(
      generatedQuote.lines,
      generatedQuote.vatRate,
      generatedQuote.discount,
    );
    const linesText = generatedQuote.lines
      .map((line) => `• ${line.description} x${line.quantity} (${formatKES(line.unitPrice)})`)
      .join("\n");
    const scopeSummary = summarizeProjectProfileScope(validatedProfile);
    const descriptionParts = [
      `Client Type: ${validatedProfile.kind === "school" ? "School" : "Organisation"} (${validatedProfile.industrySector || validatedProfile.institutionLevel || "General"})`,
      validatedProfile.contactName
        ? `Contact: ${validatedProfile.contactName} (${validatedProfile.contactRole || "Primary Contact"}) · ${validatedProfile.phone}`
        : "",
      scopeSummary,
      linesText ? `Selected Scope:\n${linesText}` : "",
      totals.total > 0 ? `Indicative Quote Estimate (incl. VAT): ${formatKES(totals.total)}` : "",
    ].filter(Boolean);

    setForm({
      title: (validatedProfile.projectTitle || `${validatedProfile.organisationName} — Software & Web Request`).slice(
        0,
        120,
      ),
      category: mapSolutionToCategory(validatedProfile.targetSolution),
      budget_kes: String(Math.max(MIN_BUDGET_KES, totals.total || MIN_BUDGET_KES)),
      description: descriptionParts.join("\n\n").slice(0, 4000),
    });
    setRequestMode("quick");
    clearProjectProfileDraft();
    toast.success("Project Profile applied to your quote request. Review and submit below.");
  };

  useEffect(() => {
    const draft = loadProjectProfileDraft();
    if (!draft) return;
    setProfile(draft);
    if (draft.acknowledged) {
      applyProfileToRequest(draft);
    }
  }, []);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-14 space-y-14">
      <div>
        <p className="eyebrow">Client portal</p>
        <h1 className="display text-5xl mt-2">Dashboard</h1>
        <p className="text-muted-foreground mt-2 font-mono text-sm">{user.email}</p>
      </div>

      <section className="space-y-6">
        <Tabs
          value={requestMode}
          onValueChange={(value) => setRequestMode(value as "profile" | "quick")}
        >
          <TabsList className="h-auto flex-wrap">
            <TabsTrigger value="profile">
              <FileText className="mr-2 size-4" /> Specify Needs via Profile Template
            </TabsTrigger>
            <TabsTrigger value="quick">Quick Quote Request</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-6">
            <ClientProfileTemplate
              value={profile}
              onChange={setProfile}
              catalogItems={catalog.data ?? []}
              onGenerateQuotation={applyProfileToRequest}
              submitLabel="Prepare Quote Request from Profile"
            />
          </TabsContent>

          <TabsContent value="quick" className="mt-6">
            <div className="grid lg:grid-cols-[1.2fr_1fr] gap-10">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  create.mutate();
                }}
                className="border border-border rounded-lg p-6 space-y-4 bg-card"
              >
                <h2 className="display text-2xl">Request a quote</h2>
                <div>
                  <Label htmlFor="t">Project title</Label>
                  <Input
                    id="t"
                    value={form.title}
                    maxLength={120}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Category</Label>
                    <Select
                      value={form.category}
                      onValueChange={(v) => setForm({ ...form, category: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a service" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="b">Budget (KES)</Label>
                    <Input
                      id="b"
                      inputMode="numeric"
                      placeholder="e.g. 850000"
                      value={form.budget_kes}
                      onChange={(e) =>
                        setForm({ ...form, budget_kes: e.target.value.replace(/[^\d]/g, "") })
                      }
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="d">Scope</Label>
                  <Textarea
                    id="d"
                    rows={6}
                    maxLength={4000}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <Button type="submit" disabled={create.isPending} className="uppercase tracking-wide">
                  Submit request
                </Button>
              </form>
              <div className="space-y-10">
                <MpesaCard />
                <FeedbackCard userId={user.id} />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {requestMode === "profile" && (
        <div className="grid md:grid-cols-2 gap-10">
          <MpesaCard />
          <FeedbackCard userId={user.id} />
        </div>
      )}

      <section>
        <h2 className="display text-3xl mb-6">Your requests</h2>
        {requests.isLoading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : requests.data?.length ? (
          <div className="divide-y divide-border border-y border-border">
            {requests.data.map((r) => (
              <div
                key={r.id}
                className="py-4 grid sm:grid-cols-[1fr_auto_auto] gap-2 sm:gap-6 items-center"
              >
                <div>
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {categoryLabel(r.category)} ·{" "}
                    {new Date(r.created_at).toLocaleDateString("en-KE")}
                  </p>
                </div>
                <span className="font-mono text-sm">{formatKES(r.budget_kes)}</span>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No requests yet — submit your first one above.</p>
        )}
      </section>
    </div>
  );
}

function MpesaCard() {
  const [f, setF] = useState({ phone: "", amount: "" });
  const pay = (e: React.FormEvent) => {
    e.preventDefault();
    const p = mpesaSchema.safeParse(f);
    if (!p.success) return void toast.error(p.error.issues[0]?.message ?? "Invalid input");
    toast.info(
      `STK Push ready: ${formatKES(p.data.amount)} to ${p.data.phone}. Live payments activate once Daraja credentials are connected.`,
    );
  };
  return (
    <form
      onSubmit={pay}
      className="border border-border rounded-lg p-6 space-y-4 bg-inverse text-inverse-foreground"
    >
      <div className="flex items-center gap-2">
        <Smartphone className="size-4 text-primary" />
        <h2 className="display text-xl">Pay via M-Pesa</h2>
      </div>
      <p className="text-xs opacity-60 font-mono">STK Push · Paybill 400200 · placeholder</p>
      <div className="grid grid-cols-2 gap-3">
        <Input
          placeholder="0712345678"
          value={f.phone}
          onChange={(e) => setF({ ...f, phone: e.target.value })}
          className="bg-transparent"
        />
        <Input
          placeholder="Amount (KES)"
          inputMode="numeric"
          value={f.amount}
          onChange={(e) => setF({ ...f, amount: e.target.value.replace(/[^\d]/g, "") })}
          className="bg-transparent"
        />
      </div>
      <Button type="submit" className="w-full">
        Send STK Push
      </Button>
    </form>
  );
}

function FeedbackCard({ userId }: { userId: string }) {
  const [f, setF] = useState({ author_name: "", company: "", message: "", rating: "5" });
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = feedbackSchema.safeParse(f);
    if (!p.success) return void toast.error(p.error.issues[0]?.message ?? "Invalid input");
    const { error } = await supabase
      .from("feedback")
      .insert({ ...p.data, company: p.data.company ?? null, user_id: userId });
    if (error) return void toast.error(error.message);
    toast.success("Thanks — your feedback will appear once moderated.");
    setF({ author_name: "", company: "", message: "", rating: "5" });
  };
  return (
    <form onSubmit={send} className="border border-border rounded-lg p-6 space-y-3 bg-card">
      <h2 className="display text-xl">Leave feedback</h2>
      <div className="grid grid-cols-2 gap-3">
        <Input
          placeholder="Your name"
          value={f.author_name}
          maxLength={100}
          onChange={(e) => setF({ ...f, author_name: e.target.value })}
        />
        <Input
          placeholder="Role, company"
          value={f.company}
          maxLength={120}
          onChange={(e) => setF({ ...f, company: e.target.value })}
        />
      </div>
      <Textarea
        placeholder="How did the engagement go?"
        rows={3}
        maxLength={1000}
        value={f.message}
        onChange={(e) => setF({ ...f, message: e.target.value })}
      />
      <Button type="submit" variant="outline">
        Submit feedback
      </Button>
    </form>
  );
}
