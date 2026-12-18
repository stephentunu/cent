import { ArrowRight, Building2, Check, GraduationCap, Plus, RotateCcw, Trash2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { formatKES } from "@/lib/brand";
import {
  calculateCatalogueDiscount,
  calculateCataloguePricing,
  clientProfileSchema,
  createEmptyClientProfile,
  ORGANISATION_SECTOR_PRESETS,
  PROFILE_SOLUTION_OPTIONS,
  SCHOOL_LEVEL_PRESETS,
  type ClientProfile,
  type ProfileNeedSelection,
} from "@/lib/commercial-documents";

export interface CatalogItemSummary {
  id: string;
  catalog_type: string;
  name: string;
  description: string;
  price_kes: number;
  price_max_kes?: number | null;
  billing_label: string;
  vat_rate: number;
  discount_type: string | null;
  discount_value: number;
}

interface ClientProfileTemplateProps {
  value: ClientProfile;
  onChange: (next: ClientProfile) => void;
  catalogItems: readonly CatalogItemSummary[];
  onGenerateQuotation: (profile: ClientProfile) => void;
  submitLabel?: string;
}

/**
 * Step 1: Reusable School / Client Profile Template.
 * Captures institution details, specific system or website needs, and
 * service/website design selections to deterministically drive the Quotation.
 */
export function ClientProfileTemplate({
  value,
  onChange,
  catalogItems,
  onGenerateQuotation,
  submitLabel = "Generate Quotation from Profile",
}: ClientProfileTemplateProps) {
  const isSchool = value.kind === "school";
  const presets = isSchool ? SCHOOL_LEVEL_PRESETS : ORGANISATION_SECTOR_PRESETS;

  const setKind = (kind: ClientProfile["kind"]) => {
    const template = createEmptyClientProfile(kind);
    onChange({
      ...value,
      kind,
      institutionLevel: template.institutionLevel,
      contactRole: template.contactRole,
      targetSolution: template.targetSolution,
    });
  };

  const toggleCatalogueItem = (item: CatalogItemSummary) => {
    const exists = value.selectedServices.some((s) => s.catalogItemId === item.id);
    if (exists) {
      onChange({
        ...value,
        selectedServices: value.selectedServices.filter((s) => s.catalogItemId !== item.id),
      });
      return;
    }

    const discountType =
      item.discount_type === "percentage" || item.discount_type === "fixed"
        ? item.discount_type
        : null;
    const discountAmount = calculateCatalogueDiscount(item.price_kes, {
      type: discountType,
      value: item.discount_value,
    });

    const addition: ProfileNeedSelection = {
      catalogItemId: item.id,
      name: item.name,
      description: `${item.description} (${item.billing_label})`,
      quantity: 1,
      unitPrice: item.price_kes,
      vatRate: item.vat_rate,
      discountAmount,
    };

    onChange({
      ...value,
      selectedServices: [...value.selectedServices, addition],
    });
  };

  const updateSelection = (
    index: number,
    patch: Partial<Pick<ProfileNeedSelection, "quantity" | "unitPrice">>,
  ) => {
    onChange({
      ...value,
      selectedServices: value.selectedServices.map((entry, idx) =>
        idx === index ? { ...entry, ...patch } : entry,
      ),
    });
  };

  const removeSelection = (index: number) => {
    onChange({
      ...value,
      selectedServices: value.selectedServices.filter((_, idx) => idx !== index),
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = clientProfileSchema.safeParse(value);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Complete the client profile details");
      return;
    }
    onGenerateQuotation(parsed.data);
  };

  const websitePackages = catalogItems.filter((item) => item.catalog_type === "website_design");
  const servicePackages = catalogItems.filter((item) => item.catalog_type !== "website_design");

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-8 xl:grid-cols-[1.25fr_0.85fr]">
      <div className="space-y-7 rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="eyebrow">Step 1 · Client Profile Template</p>
            <h3 className="font-display mt-1 text-2xl font-bold">
              School &amp; Client Needs Specification
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Define the client’s details and exact system or website requirements. This template
              determines the Quotation line items, VAT, and terms.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={isSchool ? "default" : "outline"}
              onClick={() => setKind("school")}
            >
              <GraduationCap className="size-4" /> School Template
            </Button>
            <Button
              type="button"
              size="sm"
              variant={!isSchool ? "default" : "outline"}
              onClick={() => setKind("organisation")}
            >
              <Building2 className="size-4" /> Other Client
            </Button>
          </div>
        </div>

        {/* Institution / Client Bio-Data */}
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="eyebrow mb-2">
            {isSchool ? "School details" : "Client / organisation details"}
          </legend>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="prof-org">
              {isSchool ? "School / institution name" : "Client / company name"}
            </Label>
            <Input
              id="prof-org"
              placeholder={
                isSchool ? "e.g. Rift Valley Academy / Alliance High" : "e.g. Riftline SACCO"
              }
              maxLength={120}
              value={value.organisationName}
              onChange={(e) => onChange({ ...value, organisationName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-level">{isSchool ? "School level" : "Industry / sector"}</Label>
            <Select
              value={value.institutionLevel}
              onValueChange={(val) => onChange({ ...value, institutionLevel: val })}
            >
              <SelectTrigger id="prof-level">
                <SelectValue placeholder="Choose level or sector" />
              </SelectTrigger>
              <SelectContent>
                {presets.map((preset) => (
                  <SelectItem key={preset} value={preset}>
                    {preset}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-solution">Primary system / website need</Label>
            <Select
              value={value.targetSolution}
              onValueChange={(val) =>
                onChange({ ...value, targetSolution: val as ClientProfile["targetSolution"] })
              }
            >
              <SelectTrigger id="prof-solution">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROFILE_SOLUTION_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-contact">Primary contact name</Label>
            <Input
              id="prof-contact"
              placeholder={isSchool ? "e.g. Mrs. Beatrice Wanjiru" : "Contact full name"}
              maxLength={120}
              value={value.contactName}
              onChange={(e) => onChange({ ...value, contactName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-role">Role / department</Label>
            <Input
              id="prof-role"
              placeholder={isSchool ? "Principal / Bursar / ICT Patron" : "Director / Procurement"}
              maxLength={100}
              value={value.contactRole}
              onChange={(e) => onChange({ ...value, contactRole: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-email">Official email</Label>
            <Input
              id="prof-email"
              type="email"
              placeholder="accounts@institution.ac.ke"
              maxLength={255}
              value={value.email}
              onChange={(e) => onChange({ ...value, email: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-phone">Telephone / mobile</Label>
            <Input
              id="prof-phone"
              placeholder="+254 712 345 678"
              maxLength={40}
              value={value.phone}
              onChange={(e) => onChange({ ...value, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-address">Physical location / campus</Label>
            <Input
              id="prof-address"
              placeholder="County, town, road"
              maxLength={300}
              value={value.address}
              onChange={(e) => onChange({ ...value, address: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-postal">Postal address</Label>
            <Input
              id="prof-postal"
              placeholder="P.O. Box 123-00100, Nairobi"
              maxLength={200}
              value={value.postalAddress}
              onChange={(e) => onChange({ ...value, postalAddress: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-pin">KRA PIN (optional)</Label>
            <Input
              id="prof-pin"
              placeholder="P051234567X"
              maxLength={30}
              value={value.pin}
              onChange={(e) => onChange({ ...value, pin: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-po">PO / tender / board ref</Label>
            <Input
              id="prof-po"
              placeholder="e.g. BOM/ICT/2026/04"
              maxLength={100}
              value={value.purchaseOrderRef}
              onChange={(e) => onChange({ ...value, purchaseOrderRef: e.target.value })}
            />
          </div>
        </fieldset>

        {/* System / Website Needs */}
        <fieldset className="space-y-4 border-t border-border pt-6">
          <legend className="eyebrow">System &amp; website requirements</legend>
          <div className="space-y-1.5">
            <Label htmlFor="prof-needs">
              Specify needs concerning the system or website required
            </Label>
            <Textarea
              id="prof-needs"
              rows={3}
              maxLength={2500}
              placeholder={
                isSchool
                  ? "e.g. Student admissions portal, fee billing & M-Pesa PayBill reconciliation, CBC/KCSE report cards, and responsive school website with parent announcements."
                  : "Describe modules, user roles, integrations (M-Pesa, KRA eTIMS), pages, and timeline targets."
              }
              value={value.systemNeeds}
              onChange={(e) => onChange({ ...value, systemNeeds: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-notes">Commercial / delivery notes (optional)</Label>
            <Textarea
              id="prof-notes"
              rows={2}
              maxLength={2000}
              placeholder="e.g. Term-time rollout preference, 50% deposit upon BOM approval, staff training included."
              value={value.notes}
              onChange={(e) => onChange({ ...value, notes: e.target.value })}
            />
          </div>
        </fieldset>

        {/* Catalogue Selector */}
        <fieldset className="space-y-4 border-t border-border pt-6">
          <div>
            <legend className="eyebrow">Select services &amp; website design packages</legend>
            <p className="mt-1 text-xs text-muted-foreground">
              Click any item from the Catalogue of Services or Website Design packages to add its
              scope, KES price, VAT, and discount to the quotation.
            </p>
          </div>

          {websitePackages.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Website Design Packages
              </p>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {websitePackages.map((item) => {
                  const selected = value.selectedServices.some(
                    (entry) => entry.catalogItemId === item.id,
                  );
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCatalogueItem(item)}
                      className={`flex cursor-pointer flex-col justify-between rounded-md border p-3 text-left transition-colors ${
                        selected
                          ? "border-primary bg-primary/10"
                          : "border-border bg-background hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold">{item.name}</span>
                        {selected ? (
                          <Check className="size-4 shrink-0 text-primary" />
                        ) : (
                          <Plus className="size-4 shrink-0 text-muted-foreground" />
                        )}
                      </div>
                      <p className="mt-2 font-mono text-xs text-primary">
                        {formatKES(item.price_kes)}
                        {item.price_max_kes && item.price_max_kes > item.price_kes
                          ? `–${formatKES(item.price_max_kes)}`
                          : ""}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {servicePackages.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Engineering &amp; IT Services
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {servicePackages.map((item) => {
                  const selected = value.selectedServices.some(
                    (entry) => entry.catalogItemId === item.id,
                  );
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCatalogueItem(item)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-md border p-3 text-left transition-colors ${
                        selected
                          ? "border-primary bg-primary/10"
                          : "border-border bg-background hover:border-primary/40"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{item.name}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          From {formatKES(item.price_kes)} · VAT {item.vat_rate}%
                        </p>
                      </div>
                      {selected ? (
                        <Check className="size-4 shrink-0 text-primary" />
                      ) : (
                        <Plus className="size-4 shrink-0 text-muted-foreground" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </fieldset>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" size="lg">
            {submitLabel} <ArrowRight />
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onChange(createEmptyClientProfile(value.kind))}
          >
            <RotateCcw /> Reset template
          </Button>
        </div>
      </div>

      {/* Right Column: Selected Scope & Profile Summary */}
      <aside className="space-y-5 xl:sticky xl:top-24">
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow">Profile-to-Quote Preview</p>
            <Badge variant="outline">{isSchool ? "School" : "Organisation"}</Badge>
          </div>
          <div className="space-y-1 text-sm">
            <p className="font-semibold">{value.organisationName || "Client / school name"}</p>
            <p className="text-xs text-muted-foreground">
              {value.institutionLevel} ·{" "}
              {PROFILE_SOLUTION_OPTIONS.find((o) => o.value === value.targetSolution)?.label}
            </p>
            {value.contactName && (
              <p className="text-xs text-muted-foreground">
                Attn: {value.contactName} {value.contactRole ? `(${value.contactRole})` : ""}
              </p>
            )}
          </div>

          <div className="border-t border-border pt-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Selected Services ({value.selectedServices.length})
            </p>
            {value.selectedServices.length > 0 ? (
              <div className="space-y-2.5">
                {value.selectedServices.map((item, idx) => {
                  const pricing = calculateCataloguePricing(item.unitPrice, item.vatRate, {
                    type: "fixed",
                    value: item.discountAmount,
                  });
                  return (
                    <div
                      key={`${item.catalogItemId ?? item.name}-${idx}`}
                      className="rounded-md border border-border bg-background/70 p-3 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold">{item.name}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-6"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeSelection(idx)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-[11px]" htmlFor={`sel-qty-${idx}`}>
                            Qty
                          </Label>
                          <Input
                            id={`sel-qty-${idx}`}
                            type="number"
                            min="1"
                            className="h-8 text-xs"
                            value={item.quantity}
                            onChange={(e) =>
                              updateSelection(idx, {
                                quantity: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label className="text-[11px]" htmlFor={`sel-price-${idx}`}>
                            Agreed KES
                          </Label>
                          <Input
                            id={`sel-price-${idx}`}
                            type="number"
                            min="0"
                            className="h-8 text-xs"
                            value={item.unitPrice}
                            onChange={(e) =>
                              updateSelection(idx, {
                                unitPrice: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                          />
                        </div>
                      </div>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        VAT {item.vatRate}% · Est. total{" "}
                        <span className="text-foreground font-semibold">
                          {formatKES(pricing.totalWithVat * item.quantity)}
                        </span>
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No catalogue packages picked yet. Select items on the left or generate a custom
                requirement quotation directly.
              </p>
            )}
          </div>
        </div>
      </aside>
    </form>
  );
}
