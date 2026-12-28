import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowUpRight, Download, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { LetterheadEditor } from "@/components/letterhead-editor";
import { CommercialPipeline, type CommercialStage } from "@/components/commercial-pipeline";
import { ServiceCatalogueManager } from "@/components/service-catalogue-manager";
import {
  createCommercialDocument,
  createEmptyClientProfile,
  createReceiptFromInvoice,
  type ClientProfile,
  type CommercialDocument,
  type ReceiptDocument,
} from "@/lib/commercial-documents";
import { clearProjectProfileDraft, loadProjectProfileDraft } from "@/lib/project-profile-draft";
import { STATUSES, categoryLabel, formatKES, type RequestStatus } from "@/lib/brand";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Admin — Centerbolt" },
      { name: "description", content: "Manage service requests, catalogue, and commercial documents." },
      { property: "og:title", content: "Admin — Centerbolt" },
      { property: "og:description", content: "Centerbolt internal admin console." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const qc = useQueryClient();
  const me = Route.useRouteContext().user.id;
  const [adminTab, setAdminTab] = useState("requests");
  const [filter, setFilter] = useState("");

  // Guided commercial pipeline state (Profile -> Quotation -> Invoice -> Receipt)
  const [commercialStage, setCommercialStage] = useState<CommercialStage>("profile");
  const [profile, setProfile] = useState<ClientProfile>(() => createEmptyClientProfile("school"));
  const [quotation, setQuotation] = useState<CommercialDocument>(() =>
    createCommercialDocument("quotation"),
  );
  const [invoice, setInvoice] = useState<CommercialDocument>(() =>
    createCommercialDocument("invoice"),
  );
  const [receipt, setReceipt] = useState<ReceiptDocument>(() =>
    createReceiptFromInvoice(createCommercialDocument("invoice"), 0, "M-Pesa PayBill", ""),
  );

  useEffect(() => {
    const draft = loadProjectProfileDraft();
    if (!draft) return;
    setProfile(draft);
    if (draft.acknowledged) {
      setCommercialStage("profile");
      setAdminTab("commercial");
      clearProjectProfileDraft();
      toast.success("Loaded submitted Project Profile into the Commercial Workflow");
    }
  }, []);

  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const [{ data: profiles, error }, { data: roles }] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("user_roles").select("user_id, role").eq("role", "admin"),
      ]);
      if (error) throw error;
      const admins = new Set((roles ?? []).map((r) => r.user_id));
      return (profiles ?? []).map((p) => ({ ...p, isAdmin: admins.has(p.id) }));
    },
  });
  const requests = useQuery({
    queryKey: ["admin-requests"],
    queryFn: async () => {
      const [{ data: reqs, error }, { data: profiles }] = await Promise.all([
        supabase.from("service_requests").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("id, full_name, company, phone"),
      ]);
      if (error) throw error;
      const byId = new Map((profiles ?? []).map((p) => [p.id, p]));
      return (reqs ?? []).map((r) => ({ ...r, profile: byId.get(r.user_id) }));
    },
  });
  const feedback = useQuery({
    queryKey: ["admin-feedback"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const setStatus = async (id: string, status: RequestStatus) => {
    const { error } = await supabase.from("service_requests").update({ status }).eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success("Status updated");
    qc.invalidateQueries({ queryKey: ["admin-requests"] });
  };
  const toggle = async (id: string, is_approved: boolean) => {
    const { error } = await supabase.from("feedback").update({ is_approved }).eq("id", id);
    if (error) return void toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-feedback"] });
  };
  const removeFeedback = async (id: string) => {
    if (!confirm("Delete this feedback permanently?")) return;
    const { error } = await supabase.from("feedback").delete().eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success("Feedback deleted");
    qc.invalidateQueries({ queryKey: ["admin-feedback"] });
  };
  const setAdmin = async (userId: string, on: boolean) => {
    const { error } = on
      ? await supabase.from("user_roles").insert({ user_id: userId, role: "admin" })
      : await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", "admin");
    if (error) return void toast.error(error.message);
    toast.success(on ? "Admin access granted" : "Admin access removed");
    qc.invalidateQueries({ queryKey: ["admin-users"] });
  };

  const openRequestInPipeline = (req: NonNullable<typeof requests.data>[number]) => {
    const companyName = req.profile?.company || req.profile?.full_name || req.title;
    const looksLikeSchool = /school|academy|college|high|primary|university|polytechnic/i.test(
      `${companyName} ${req.title} ${req.description}`,
    );
    const nextProfile = createEmptyClientProfile(looksLikeSchool ? "school" : "organisation");
    nextProfile.organisationName = companyName;
    nextProfile.contactName = req.profile?.full_name ?? "";
    nextProfile.phone = req.profile?.phone ?? "";
    nextProfile.projectTitle = req.title;
    nextProfile.projectDescription = req.description;
    nextProfile.systemNeeds = `${req.title} (${categoryLabel(req.category)} · Est. budget ${formatKES(req.budget_kes)})\n${req.description}`;
    nextProfile.selectedServices = [
      {
        name: req.title,
        description: `${categoryLabel(req.category)} — ${req.description}`,
        quantity: 1,
        unitPrice: req.budget_kes,
        vatRate: 16,
        discountAmount: 0,
      },
    ];
    setProfile(nextProfile);
    setCommercialStage("profile");
    setAdminTab("commercial");
    toast.success(`Loaded "${req.title}" into Profile Template`);
  };

  const rows = (requests.data ?? []).filter((r) =>
    (r.title + (r.profile?.company ?? "") + (r.profile?.full_name ?? ""))
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );
  const exportCsv = () => {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["Title", "Client", "Company", "Category", "Budget (KES)", "Status", "Created"];
    const body = rows.map((r) =>
      [
        r.title,
        r.profile?.full_name,
        r.profile?.company,
        categoryLabel(r.category),
        r.budget_kes,
        r.status,
        r.created_at,
      ]
        .map(esc)
        .join(","),
    );
    const url = URL.createObjectURL(
      new Blob([[head.join(","), ...body].join("\n")], { type: "text/csv" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `centerbolt-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const pipeline = (requests.data ?? [])
    .filter((r) => r.status !== "REJECTED")
    .reduce((s, r) => s + r.budget_kes, 0);
  const counts = STATUSES.map((s) => ({
    ...s,
    n: (requests.data ?? []).filter((r) => r.status === s.value).length,
  }));

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-14 space-y-10">
      <div>
        <p className="eyebrow">Internal</p>
        <h1 className="display text-5xl mt-2">Admin console</h1>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border rounded-lg overflow-hidden">
        <Stat label="Total requests" value={String(requests.data?.length ?? 0)} />
        <Stat label="Pending" value={String(counts[0]?.n ?? 0)} />
        <Stat label="In progress" value={String(counts[3]?.n ?? 0)} />
        <Stat label="Pipeline" value={formatKES(pipeline)} />
      </div>

      <Tabs value={adminTab} onValueChange={setAdminTab}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="requests">Service requests</TabsTrigger>
          <TabsTrigger value="commercial">Profile → Quote → Invoice → Receipt</TabsTrigger>
          <TabsTrigger value="catalogue">Catalogue of Services</TabsTrigger>
          <TabsTrigger value="letterhead">Letterhead</TabsTrigger>
          <TabsTrigger value="feedback">Feedback moderation</TabsTrigger>
          <TabsTrigger value="users">Clients &amp; access</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-4 mt-6">
          <div className="flex flex-wrap gap-3 justify-between">
            <Input
              placeholder="Filter by title, client or company…"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="max-w-sm"
            />
            <Button variant="outline" onClick={exportCsv}>
              <Download /> Export CSV
            </Button>
          </div>
          <div className="border border-border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Budget</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Update</TableHead>
                  <TableHead>Workflow</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium max-w-[220px]">
                      <div>{r.title}</div>
                      <div className="text-xs text-muted-foreground line-clamp-1">
                        {r.description}
                      </div>
                    </TableCell>
                    <TableCell>
                      {r.profile?.full_name ?? "—"}
                      <div className="text-xs text-muted-foreground">{r.profile?.company}</div>
                    </TableCell>
                    <TableCell className="text-sm">{categoryLabel(r.category)}</TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {formatKES(r.budget_kes)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={r.status} />
                    </TableCell>
                    <TableCell>
                      <Select
                        value={r.status}
                        onValueChange={(v) => setStatus(r.id, v as RequestStatus)}
                      >
                        <SelectTrigger className="w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((s) => (
                            <SelectItem key={s.value} value={s.value}>
                              {s.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openRequestInPipeline(r)}
                      >
                        Profile <ArrowUpRight className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!rows.length && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                      No requests.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="commercial" className="mt-6">
          <CommercialPipeline
            stage={commercialStage}
            onStageChange={setCommercialStage}
            profile={profile}
            onProfileChange={setProfile}
            quotation={quotation}
            onQuotationChange={setQuotation}
            invoice={invoice}
            onInvoiceChange={setInvoice}
            receipt={receipt}
            onReceiptChange={setReceipt}
          />
        </TabsContent>

        <TabsContent value="catalogue" className="mt-6">
          <ServiceCatalogueManager />
        </TabsContent>

        <TabsContent value="letterhead" className="mt-6">
          <LetterheadEditor />
        </TabsContent>

        <TabsContent value="feedback" className="mt-6">
          <div className="border border-border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Author</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Published</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {(feedback.data ?? []).map((f) => (
                  <TableRow key={f.id}>
                    <TableCell>
                      {f.author_name}
                      <div className="text-xs text-muted-foreground">{f.company}</div>
                    </TableCell>
                    <TableCell className="max-w-[420px] text-sm">{f.message}</TableCell>
                    <TableCell className="font-mono">{f.rating}/5</TableCell>
                    <TableCell>
                      <Switch
                        checked={f.is_approved}
                        onCheckedChange={(v) => toggle(f.id, v)}
                        aria-label="Publish feedback"
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete feedback"
                        onClick={() => removeFeedback(f.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <div className="border border-border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Requests</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Admin access</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(users.data ?? []).map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.full_name ?? "—"}</TableCell>
                    <TableCell>{u.company ?? "—"}</TableCell>
                    <TableCell className="font-mono text-xs">{u.phone ?? "—"}</TableCell>
                    <TableCell className="font-mono">
                      {(requests.data ?? []).filter((r) => r.user_id === u.id).length}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString("en-KE")}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={u.isAdmin}
                        disabled={u.id === me}
                        onCheckedChange={(v) => setAdmin(u.id, v)}
                        aria-label="Admin access"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-background p-6">
      <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <p className="display text-3xl mt-2">{value}</p>
    </div>
  );
}
