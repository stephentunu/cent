import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { formatKES } from "@/lib/brand";
import {
  calculateCataloguePricing,
  catalogueEntrySchema,
  type CatalogueForm,
} from "@/lib/commercial-documents";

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
    if (!parsed.success) {
      return void toast.error(parsed.error.issues[0]?.message ?? "Check the service details");
    }
    const values = parsed.data;
    const maxPrice = values.price_max_kes ?? values.price_kes;
    if (maxPrice < values.price_kes) {
      return void toast.error("The top of the range cannot be lower than the bottom");
    }
    if (values.discount_type === "percentage" && values.discount_value > 100) {
      return void toast.error("Percentage discount cannot exceed 100%");
    }
    if (values.discount_type === "fixed" && values.discount_value > values.price_kes) {
      return void toast.error("Fixed KES discount cannot exceed the base price");
    }

    const payload = {
      catalog_type: values.catalog_type,
      name: values.name,
      description: values.description,
      price_kes: values.price_kes,
      price_max_kes: maxPrice,
      billing_label: values.billing_label,
      vat_rate: values.vat_rate,
      discount_type: values.discount_type,
      discount_value: values.discount_type ? values.discount_value : 0,
      is_public: values.is_public,
      is_active: values.is_active,
      sort_order: values.sort_order,
    };

    const result = editingId
      ? await supabase.from("service_catalog_items").update(payload).eq("id", editingId)
      : await supabase.from("service_catalog_items").insert(payload);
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
      discount_type:
        item.discount_type === "percentage" || item.discount_type === "fixed"
          ? item.discount_type
          : null,
      discount_value: item.discount_value,
      is_public: item.is_public,
      is_active: item.is_active,
      sort_order: item.sort_order,
    });
  };

  const updateVisibility = async (id: string, key: "is_public" | "is_active", value: boolean) => {
    const patch = key === "is_public" ? { is_public: value } : { is_active: value };
    const { error } = await supabase.from("service_catalog_items").update(patch).eq("id", id);
    if (error) return void toast.error(error.message);
    await queryClient.invalidateQueries({ queryKey: ["admin-service-catalogue"] });
    await queryClient.invalidateQueries({ queryKey: ["public-service-catalogue"] });
  };

  const removeEntry = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}" from the service catalogue?`)) return;
    const { error } = await supabase.from("service_catalog_items").delete().eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success("Catalogue entry removed");
    if (editingId === id) {
      setEditingId(null);
      setForm(EMPTY);
    }
    await queryClient.invalidateQueries({ queryKey: ["admin-service-catalogue"] });
    await queryClient.invalidateQueries({ queryKey: ["public-service-catalogue"] });
  };

  const previewPricing = calculateCataloguePricing(form.price_kes, form.vat_rate, {
    type: form.discount_type,
    value: form.discount_value,
  });

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="eyebrow">Services, Website Design &amp; Tax Rules</p>
        <h2 className="display text-2xl">Catalogue of Services</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Manage Centerbolt services and Website Design packages with descriptions, KES price
          ranges, applicable VAT rates, and optional discounts. Published entries appear on the
          public Services page and feed directly into Profile Templates and Quotations.
        </p>
      </header>

      <form onSubmit={save} className="space-y-5 border-y border-border py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="display text-xl">
            {editingId ? "Edit catalogue entry" : "Add catalogue entry"}
          </h3>
          {editingId && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY);
              }}
            >
              Cancel edit
            </Button>
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="catalog-type">Section</Label>
            <Select
              value={form.catalog_type}
              onValueChange={(value) =>
                setForm((current: CatalogueForm) => ({
                  ...current,
                  catalog_type: value as CatalogueForm["catalog_type"],
                }))
              }
            >
              <SelectTrigger id="catalog-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="service">Service</SelectItem>
                <SelectItem value="website_design">Website design</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="catalog-name">Service or package name</Label>
            <Input
              id="catalog-name"
              value={form.name}
              maxLength={140}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="catalog-low">From / Base price (KES)</Label>
            <Input
              id="catalog-low"
              type="number"
              min="0"
              max="1000000000"
              value={form.price_kes}
              onChange={(event) => setForm({ ...form, price_kes: Number(event.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="catalog-high">Up to (KES)</Label>
            <Input
              id="catalog-high"
              type="number"
              min="0"
              max="1000000000"
              value={form.price_max_kes}
              onChange={(event) => setForm({ ...form, price_max_kes: Number(event.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="catalog-billing">Billing unit</Label>
            <Input
              id="catalog-billing"
              value={form.billing_label}
              maxLength={80}
              onChange={(event) => setForm({ ...form, billing_label: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="catalog-vat">VAT applicable (%)</Label>
            <Input
              id="catalog-vat"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={form.vat_rate}
              onChange={(event) => setForm({ ...form, vat_rate: Number(event.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="catalog-discount-type">Discount applicable</Label>
            <Select
              value={form.discount_type ?? "none"}
              onValueChange={(value) =>
                setForm({
                  ...form,
                  discount_type: value === "none" ? null : (value as "percentage" | "fixed"),
                })
              }
            >
              <SelectTrigger id="catalog-discount-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No discount</SelectItem>
                <SelectItem value="percentage">Percentage (%)</SelectItem>
                <SelectItem value="fixed">Fixed KES amount</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="catalog-discount">Discount value</Label>
            <Input
              id="catalog-discount"
              type="number"
              min="0"
              max="1000000000"
              disabled={!form.discount_type}
              value={form.discount_value}
              onChange={(event) => setForm({ ...form, discount_value: Number(event.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="catalog-sort">Display order</Label>
            <Input
              id="catalog-sort"
              type="number"
              min="0"
              max="10000"
              value={form.sort_order}
              onChange={(event) => setForm({ ...form, sort_order: Number(event.target.value) })}
            />
          </div>
          <div className="flex items-end">
            <div className="w-full rounded-md border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
              <span className="font-mono text-muted-foreground">Starting-price calculation: </span>
              <span className="font-semibold">
                {formatKES(previewPricing.base)} − {formatKES(previewPricing.discount)} disc +{" "}
                {formatKES(previewPricing.vat)} VAT ({form.vat_rate}%) ={" "}
                <strong className="text-primary">{formatKES(previewPricing.totalWithVat)}</strong>
              </span>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="catalog-description">Description and deliverables</Label>
          <Textarea
            id="catalog-description"
            rows={3}
            maxLength={2000}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            Show on public Services page
            <Switch
              checked={form.is_public}
              onCheckedChange={(value) => setForm({ ...form, is_public: value })}
            />
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            Active in catalogue
            <Switch
              checked={form.is_active}
              onCheckedChange={(value) => setForm({ ...form, is_active: value })}
            />
          </label>
        </div>
        <Button type="submit">{editingId ? "Save changes" : "Add to catalogue"}</Button>
      </form>

      <div className="space-y-4">
        <h3 className="display text-xl">Current entries</h3>
        {items.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading catalogue…</p>
        ) : items.error ? (
          <p className="text-sm text-destructive">Could not load catalogue.</p>
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {(items.data ?? []).map((item) => {
              const pricing = calculateCataloguePricing(item.price_kes, item.vat_rate, {
                type:
                  item.discount_type === "percentage" || item.discount_type === "fixed"
                    ? item.discount_type
                    : null,
                value: item.discount_value,
              });
              const hasRange = item.price_max_kes && item.price_max_kes > item.price_kes;
              return (
                <div
                  key={item.id}
                  className="grid gap-3 py-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(210px,1fr)_auto] lg:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{item.name}</p>
                      <Badge variant={item.catalog_type === "website_design" ? "default" : "outline"}>
                        {item.catalog_type === "website_design" ? "Website Design" : "Service"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                    <p className="mt-2 font-mono text-xs text-muted-foreground">
                      VAT {item.vat_rate}% · {item.billing_label} · Order #{item.sort_order}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-mono text-sm font-semibold">
                      {hasRange
                        ? `${formatKES(item.price_kes)} – ${formatKES(item.price_max_kes!)}`
                        : formatKES(item.price_kes)}
                    </p>
                    {pricing.discount > 0 && (
                      <p className="text-xs text-primary">
                        Discount:{" "}
                        {item.discount_type === "percentage"
                          ? `${item.discount_value}% (${formatKES(pricing.discount)} off)`
                          : formatKES(pricing.discount)}
                      </p>
                    )}
                    <p className="font-mono text-[11px] text-muted-foreground">
                      Est. incl. VAT from {formatKES(pricing.totalWithVat)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs">
                      Public
                      <Switch
                        checked={item.is_public}
                        onCheckedChange={(value) => updateVisibility(item.id, "is_public", value)}
                      />
                    </label>
                    <label className="flex items-center gap-2 text-xs">
                      Active
                      <Switch
                        checked={item.is_active}
                        onCheckedChange={(value) => updateVisibility(item.id, "is_active", value)}
                      />
                    </label>
                    <Button type="button" variant="outline" size="sm" onClick={() => edit(item)}>
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => removeEntry(item.id, item.name)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
            {!items.data?.length && (
              <p className="py-8 text-sm text-muted-foreground">No catalogue entries yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
