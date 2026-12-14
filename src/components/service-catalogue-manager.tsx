import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { formatKES } from "@/lib/brand";
import { catalogueEntrySchema, type CatalogueForm } from "@/lib/commercial-documents";

const EMPTY: CatalogueForm = {
  catalog_type: "service",
  name: "",
  description: "",
  price_kes: 0,
  price_max_kes: 0,
  billing_label: "per project",
  vat_rate: 16,
  discount_type: null,
  discount_value: 0,
  is_public: true,
  is_active: true,
  sort_order: 100,
};

export function ServiceCatalogueManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CatalogueForm>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const items = useQuery({
    queryKey: ["admin-service-catalogue"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_catalog_items")
        .select("*")
        .order("catalog_type", { ascending: true })
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = catalogueEntrySchema.safeParse(form);
    if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message ?? "Check the service details");
    const values = parsed.data;
    if (values.price_max_kes < values.price_kes) return void toast.error("The top of the range cannot be lower than the bottom");
    const result = editingId
      ? await supabase.from("service_catalog_items").update(values).eq("id", editingId)
      : await supabase.from("service_catalog_items").insert(values);
    if (result.error) return void toast.error(result.error.message);
    toast.success(editingId ? "Catalogue entry updated" : "Catalogue entry added");
    setForm(EMPTY);
    setEditingId(null);
    await queryClient.invalidateQueries({ queryKey: ["admin-service-catalogue"] });
    await queryClient.invalidateQueries({ queryKey: ["public-service-catalogue"] });
  };

  const edit = (item: NonNullable<typeof items.data>[number]) => {
    setEditingId(item.id);
    setForm({
      catalog_type: item.catalog_type === "website_design" ? "website_design" : "service",
      name: item.name,
      description: item.description,
      price_kes: item.price_kes,
      price_max_kes: item.price_max_kes ?? item.price_kes,
      billing_label: item.billing_label,
      vat_rate: item.vat_rate,
      discount_type: item.discount_type === "percentage" || item.discount_type === "fixed" ? item.discount_type : null,
      discount_value: item.discount_value,
      is_public: item.is_public,
      is_active: item.is_active,
      sort_order: item.sort_order,
    });
  };

  const updateVisibility = async (id: string, key: "is_public" | "is_active", value: boolean) => {
    const { error } = await supabase.from("service_catalog_items").update({ [key]: value }).eq("id", id);
    if (error) return void toast.error(error.message);
    await queryClient.invalidateQueries({ queryKey: ["admin-service-catalogue"] });
    await queryClient.invalidateQueries({ queryKey: ["public-service-catalogue"] });
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="eyebrow">Planning references</p>
        <h2 className="display text-2xl">Service catalogue</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          These Kenyan market comparisons are indicative, not Centerbolt offers. Adjust each band and tax setting before publishing;
          final scope, tax treatment, third-party charges, and discounts must be confirmed in the client’s written quote.
        </p>
      </header>

      <form onSubmit={save} className="space-y-5 border-y border-border py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="display text-xl">{editingId ? "Edit catalogue entry" : "Add catalogue entry"}</h3>
          {editingId && <Button type="button" variant="ghost" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Cancel edit</Button>}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="catalog-type">Section</Label>
            <Select value={form.catalog_type} onValueChange={(value) => setForm((current) => ({ ...current, catalog_type: value as CatalogueForm["catalog_type"] }))}>
              <SelectTrigger id="catalog-type"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="service">Service</SelectItem>
                <SelectItem value="website_design">Website design</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label htmlFor="catalog-name">Service or package name</Label><Input id="catalog-name" value={form.name} maxLength={140} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="catalog-low">From (KES)</Label><Input id="catalog-low" type="number" min="0" max="1000000000" value={form.price_kes} onChange={(event) => setForm({ ...form, price_kes: Number(event.target.value) })} /></div>
          <div className="space-y-2"><Label htmlFor="catalog-high">Up to (KES)</Label><Input id="catalog-high" type="number" min="0" max="1000000000" value={form.price_max_kes} onChange={(event) => setForm({ ...form, price_max_kes: Number(event.target.value) })} /></div>
          <div className="space-y-2"><Label htmlFor="catalog-billing">Billing unit</Label><Input id="catalog-billing" value={form.billing_label} maxLength={80} onChange={(event) => setForm({ ...form, billing_label: event.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="catalog-vat">VAT assumption (%)</Label><Input id="catalog-vat" type="number" min="0" max="100" step="0.01" value={form.vat_rate} onChange={(event) => setForm({ ...form, vat_rate: Number(event.target.value) })} /></div>
          <div className="space-y-2"><Label htmlFor="catalog-discount-type">Optional discount type</Label>
            <Select value={form.discount_type ?? "none"} onValueChange={(value) => setForm({ ...form, discount_type: value === "none" ? null : value as "percentage" | "fixed" })}>
              <SelectTrigger id="catalog-discount-type"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="none">No catalogue discount</SelectItem><SelectItem value="percentage">Percentage</SelectItem><SelectItem value="fixed">KES amount</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label htmlFor="catalog-discount">Discount value</Label><Input id="catalog-discount" type="number" min="0" max="1000000000" value={form.discount_value} onChange={(event) => setForm({ ...form, discount_value: Number(event.target.value) })} /></div>
        </div>
        <div className="space-y-2"><Label htmlFor="catalog-description">Description and what affects scope</Label><Textarea id="catalog-description" rows={3} maxLength={2000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></div>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <label className="flex items-center gap-3 text-sm">Show on public Services page<Switch checked={form.is_public} onCheckedChange={(value) => setForm({ ...form, is_public: value })} /></label>
          <label className="flex items-center gap-3 text-sm">Active in catalogue<Switch checked={form.is_active} onCheckedChange={(value) => setForm({ ...form, is_active: value })} /></label>
        </div>
        <Button type="submit">{editingId ? "Save changes" : "Add to catalogue"}</Button>
        <p className="text-xs leading-relaxed text-muted-foreground">VAT is an editable planning assumption; confirm Centerbolt’s registration and the tax treatment of each supply before issuing a tax invoice. No catalogue discount is applied unless configured.</p>
      </form>

      <div className="space-y-4">
        <h3 className="display text-xl">Current entries</h3>
        {items.isLoading ? <p className="text-sm text-muted-foreground">Loading catalogue…</p> : items.error ? <p className="text-sm text-destructive">Could not load catalogue.</p> : (
          <div className="divide-y divide-border border-y border-border">
            {(items.data ?? []).map((item) => (
              <div key={item.id} className="grid gap-3 py-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(180px,1fr)_auto] lg:items-center">
                <div><p className="font-semibold">{item.name}</p><p className="mt-1 text-sm text-muted-foreground">{item.description}</p><p className="mt-2 font-mono text-xs text-muted-foreground">{item.catalog_type === "website_design" ? "WEBSITE DESIGN" : "SERVICE"} · VAT setting {item.vat_rate}% · {item.billing_label}</p></div>
                <div><p className="font-mono text-sm">{formatKES(item.price_kes)}–{formatKES(item.price_max_kes ?? item.price_kes)}</p>{item.discount_type && item.discount_value > 0 && <p className="mt-1 text-xs text-muted-foreground">Optional discount: {item.discount_value}{item.discount_type === "percentage" ? "%" : " KES"}</p>}</div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-xs">Public<Switch checked={item.is_public} onCheckedChange={(value) => updateVisibility(item.id, "is_public", value)} /></label>
                  <label className="flex items-center gap-2 text-xs">Active<Switch checked={item.is_active} onCheckedChange={(value) => updateVisibility(item.id, "is_active", value)} /></label>
                  <Button type="button" variant="outline" size="sm" onClick={() => edit(item)}>Edit</Button>
                </div>
              </div>
            ))}
            {!items.data?.length && <p className="py-8 text-sm text-muted-foreground">No catalogue entries yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}