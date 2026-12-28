import { useState } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Download,
  FileCheck2,
  GraduationCap,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
  AUTH_FEATURES_OPTIONS,
  BRANDING_MATERIALS_OPTIONS,
  BUDGET_RANGE_OPTIONS,
  BUSINESS_EMAIL_OPTIONS,
  calculateCatalogueDiscount,
  calculateCataloguePricing,
  COMMUNICATION_CHANNELS,
  CONTENT_PROVIDER_OPTIONS,
  createEmptyClientProfile,
  DOMAIN_STATUS_OPTIONS,
  ECOMMERCE_FEATURES_OPTIONS,
  HARDWARE_INTEGRATION_OPTIONS,
  HOSTING_STATUS_OPTIONS,
  INDUSTRY_SECTORS,
  MAINTENANCE_SUPPORT_OPTIONS,
  PAYMENT_ACCEPTANCE_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
  PRIMARY_USERS_OPTIONS,
  PROJECT_STATUS_OPTIONS,
  SCHOOL_LEVEL_PRESETS,
  SOLUTION_TYPE_OPTIONS,
  strictProjectProfileSchema,
  SYSTEM_FEATURES_OPTIONS,
  TARGET_TIMELINE_OPTIONS,
  THIRD_PARTY_INTEGRATIONS_OPTIONS,
  TRAINING_REQUIREMENTS_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  WEBSITE_FEATURES_OPTIONS,
  type ClientProfile,
  type ProfileNeedSelection,
} from "@/lib/commercial-documents";
import { downloadProjectScopePdf } from "@/lib/commercial-pdf";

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

type MultiField =
  | "preferredChannels"
  | "solutionTypes"
  | "primaryUsers"
  | "authFeatures"
  | "websiteFeatures"
  | "systemFeatures"
  | "paymentMethods"
  | "ecommerceFeatures"
  | "hardwareIntegrations"
  | "thirdPartyIntegrations"
  | "brandingMaterials"
  | "preferredVisualStyles"
  | "staffTraining";

function SectionHeader({
  step,
  title,
  subtitle,
}: {
  step: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="border-b border-border pb-3">
      <p className="eyebrow">{step}</p>
      <h4 className="font-display mt-1 text-xl font-bold">{title}</h4>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function CheckboxGroup({
  idPrefix,
  options,
  selected,
  onToggle,
  columns = 2,
}: {
  idPrefix: string;
  options: readonly string[];
  selected: readonly string[];
  onToggle: (option: string, checked: boolean) => void;
  columns?: 1 | 2;
}) {
  return (
    <div className={`grid gap-2.5 ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
      {options.map((option, idx) => {
        const id = `${idPrefix}-${idx}`;
        const checked = selected.includes(option);
        return (
          <label
            key={option}
            htmlFor={id}
            className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-2.5 text-xs transition-colors ${
              checked
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            <Checkbox
              id={id}
              checked={checked}
              onCheckedChange={(state) => onToggle(option, state === true)}
              className="mt-0.5"
            />
            <span className="leading-snug">{option}</span>
          </label>
        );
      })}
    </div>
  );
}

function RadioChoiceGroup({
  idPrefix,
  options,
  value,
  onValueChange,
  columns = 1,
}: {
  idPrefix: string;
  options: readonly string[];
  value: string;
  onValueChange: (next: string) => void;
  columns?: 1 | 2;
}) {
  return (
    <RadioGroup
      value={value}
      onValueChange={onValueChange}
      className={columns === 2 ? "grid gap-2.5 sm:grid-cols-2" : "grid gap-2.5"}
    >
      {options.map((option, idx) => {
        const id = `${idPrefix}-${idx}`;
        const active = value === option;
        return (
          <label
            key={option}
            htmlFor={id}
            className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-2.5 text-xs transition-colors ${
              active
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            <RadioGroupItem id={id} value={option} className="mt-0.5" />
            <span className="leading-snug">{option}</span>
          </label>
        );
      })}
    </RadioGroup>
  );
}

/**
 * Step 1: Comprehensive 8-section Software & Application Project Request Form
 * (Profile Template for Schools and Other Organisations).
 * Captures full developer-ready project scope, supports PDF export, and drives
 * downstream Quotation -> Invoice -> Receipt generation.
 */
export function ClientProfileTemplate({
  value,
  onChange,
  catalogItems,
  onGenerateQuotation,
  submitLabel = "Generate Quotation from Profile",
}: ClientProfileTemplateProps) {
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const isSchool = value.kind === "school";

  const setKind = (kind: ClientProfile["kind"]) => {
    const defaults = createEmptyClientProfile(kind);
    onChange({
      ...value,
      kind,
      institutionLevel: defaults.institutionLevel,
      industrySector: kind === "school" ? "Education / School" : value.industrySector,
      contactRole: defaults.contactRole,
      targetSolution: defaults.targetSolution,
    });
  };

  const toggleMulti = (field: MultiField, item: string, checked: boolean) => {
    const current = value[field];
    let next: string[];
    if (field === "hardwareIntegrations" && item === "None" && checked) {
      next = ["None"];
    } else if (field === "hardwareIntegrations" && item !== "None" && checked) {
      next = Array.from(new Set([...current.filter((v) => v !== "None"), item]));
    } else if (field === "authFeatures" && item.startsWith("No login required") && checked) {
      next = [item];
    } else if (field === "authFeatures" && !item.startsWith("No login required") && checked) {
      next = Array.from(
        new Set([...current.filter((v) => !v.startsWith("No login required")), item]),
      );
    } else if (field === "staffTraining" && item === "No training needed" && checked) {
      next = ["No training needed"];
    } else if (field === "staffTraining" && item !== "No training needed" && checked) {
      next = Array.from(
        new Set([...current.filter((v) => v !== "No training needed"), item]),
      );
    } else {
      next = checked
        ? Array.from(new Set([...current, item]))
        : current.filter((entry) => entry !== item);
    }
    onChange({ ...value, [field]: next });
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

  const handleDocumentsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    const oversized = files.find((file) => file.size > 15 * 1024 * 1024);
    if (oversized) {
      toast.error(`${oversized.name} exceeds the 15 MB per-file limit`);
      return;
    }
    const nextNames = Array.from(
      new Set([...value.supportingDocuments, ...files.map((file) => file.name)]),
    );
    onChange({ ...value, supportingDocuments: nextNames });
  };

  const removeDocument = (docName: string) => {
    onChange({
      ...value,
      supportingDocuments: value.supportingDocuments.filter((doc) => doc !== docName),
    });
  };

  const validateForExportOrAdvance = (): ClientProfile | null => {
    const parsed = strictProjectProfileSchema.safeParse(value);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Complete all required profile sections");
      return null;
    }
    return parsed.data;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validated = validateForExportOrAdvance();
    if (!validated) return;
    onGenerateQuotation(validated);
  };

  const handleDownloadScopePdf = async () => {
    const validated = validateForExportOrAdvance();
    if (!validated) return;
    setDownloadingPdf(true);
    try {
      await downloadProjectScopePdf(validated);
      toast.success("Complete Project Scope PDF downloaded");
    } catch {
      toast.error("Could not generate the Project Scope PDF");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const websitePackages = catalogItems.filter((item) => item.catalog_type === "website_design");
  const servicePackages = catalogItems.filter((item) => item.catalog_type !== "website_design");

  const sectionCompleteness = [
    Boolean(value.contactName && value.organisationName && value.email && value.phone),
    Boolean(value.projectStatus && value.solutionTypes.length > 0),
    Boolean(value.projectTitle && value.projectDescription && value.mainProblem),
    Boolean(
      value.authFeatures.length > 0 ||
        value.websiteFeatures.length > 0 ||
        value.systemFeatures.length > 0 ||
        value.customWorkflows.trim(),
    ),
    Boolean(value.hasDomain && value.hasHosting && value.needsBusinessEmail),
    Boolean(value.preferredVisualStyles.length > 0 && value.contentProvider),
    Boolean(value.targetTimeline && value.budgetRange && value.maintenanceSupport),
    Boolean(value.acknowledged),
  ];

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-8 xl:grid-cols-[1.35fr_0.75fr]">
      <div className="space-y-8 rounded-lg border border-border bg-card p-6 sm:p-8">
        {/* Form Header & Template Switcher */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="eyebrow">Step 1 · Software &amp; Application Project Request Form</p>
            <h3 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
              Client Profile &amp; Full Project Scope Template
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Capture complete requirements across all 8 sections so Centerbolt developers have an
              exact technical scope and your Quotation inherits accurate deliverables.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={isSchool ? "default" : "outline"}
              onClick={() => setKind("school")}
            >
              <GraduationCap className="size-4" /> School Profile
            </Button>
            <Button
              type="button"
              size="sm"
              variant={!isSchool ? "default" : "outline"}
              onClick={() => setKind("organisation")}
            >
              <Building2 className="size-4" /> Business / Other Client
            </Button>
          </div>
        </div>

        {/* SECTION 1: Client & Organization Details */}
        <section className="space-y-4">
          <SectionHeader
            step="Section 1"
            title="Client & Organization Details"
            subtitle="Basic contact and background information"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pf-fullname">
                1. Full Name <span className="text-primary">*</span>
              </Label>
              <Input
                id="pf-fullname"
                placeholder="e.g. Grace Muthoni Njoroge"
                maxLength={120}
                value={value.contactName}
                onChange={(e) => onChange({ ...value, contactName: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-role">2. Role / Title in Organization</Label>
              <Input
                id="pf-role"
                placeholder={
                  isSchool ? "Principal, Bursar, ICT Patron" : "Owner, Director, Manager, IT Lead"
                }
                maxLength={100}
                value={value.contactRole}
                onChange={(e) => onChange({ ...value, contactRole: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="pf-org">
                3. Company / Organization / Institution Name <span className="text-primary">*</span>
              </Label>
              <Input
                id="pf-org"
                placeholder={
                  isSchool ? "e.g. Rift Valley Academy" : "e.g. Riftline SACCO / Apex Logistics"
                }
                maxLength={120}
                value={value.organisationName}
                onChange={(e) => onChange({ ...value, organisationName: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-sector">4. Industry / Sector</Label>
              <Select
                value={value.industrySector}
                onValueChange={(val) => onChange({ ...value, industrySector: val })}
              >
                <SelectTrigger id="pf-sector">
                  <SelectValue placeholder="Select industry / sector" />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRY_SECTORS.map((sector) => (
                    <SelectItem key={sector} value={sector}>
                      {sector}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {value.industrySector === "Other" ? (
              <div className="space-y-1.5">
                <Label htmlFor="pf-sector-other">Specify Industry / Sector</Label>
                <Input
                  id="pf-sector-other"
                  placeholder="Enter your industry or sector"
                  maxLength={120}
                  value={value.industryOther}
                  onChange={(e) => onChange({ ...value, industryOther: e.target.value })}
                />
              </div>
            ) : isSchool ? (
              <div className="space-y-1.5">
                <Label htmlFor="pf-school-level">Institution Level</Label>
                <Select
                  value={value.institutionLevel}
                  onValueChange={(val) => onChange({ ...value, institutionLevel: val })}
                >
                  <SelectTrigger id="pf-school-level">
                    <SelectValue placeholder="Select school level" />
                  </SelectTrigger>
                  <SelectContent>
                    {SCHOOL_LEVEL_PRESETS.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="pf-pin">KRA PIN / PO Ref (Optional)</Label>
                <Input
                  id="pf-pin"
                  placeholder="P051234567X or PO/Tender Ref"
                  maxLength={30}
                  value={value.pin}
                  onChange={(e) => onChange({ ...value, pin: e.target.value })}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="pf-email">
                5. Email Address <span className="text-primary">*</span>
              </Label>
              <Input
                id="pf-email"
                type="email"
                placeholder="name@organization.co.ke"
                maxLength={255}
                value={value.email}
                onChange={(e) => onChange({ ...value, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-phone">
                6. Phone Number / WhatsApp Number <span className="text-primary">*</span>
              </Label>
              <Input
                id="pf-phone"
                placeholder="+254 712 345 678"
                maxLength={40}
                value={value.phone}
                onChange={(e) => onChange({ ...value, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-location">7. Location (City, County / Country)</Label>
              <Input
                id="pf-location"
                placeholder="e.g. Westlands, Nairobi, Kenya"
                maxLength={300}
                value={value.address}
                onChange={(e) => onChange({ ...value, address: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-postal">Postal Address (Optional)</Label>
              <Input
                id="pf-postal"
                placeholder="P.O. Box 123-00100, Nairobi"
                maxLength={200}
                value={value.postalAddress}
                onChange={(e) => onChange({ ...value, postalAddress: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="pf-links">8. Current Website / Social Media Links (Optional)</Label>
              <Input
                id="pf-links"
                placeholder="https://... or social handles"
                maxLength={300}
                value={value.currentWebLinks}
                onChange={(e) => onChange({ ...value, currentWebLinks: e.target.value })}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>9. Preferred Communication Channel</Label>
              <CheckboxGroup
                idPrefix="pf-comm"
                options={COMMUNICATION_CHANNELS}
                selected={value.preferredChannels}
                onToggle={(opt, checked) => toggleMulti("preferredChannels", opt, checked)}
              />
            </div>
          </div>
        </section>

        {/* SECTION 2: Project Type & Platform */}
        <section className="space-y-4 border-t border-border pt-6">
          <SectionHeader
            step="Section 2"
            title="Project Type & Platform"
            subtitle="What are we building?"
          />
          <div className="space-y-2">
            <Label>
              10. Project Status <span className="text-primary">*</span>
            </Label>
            <RadioChoiceGroup
              idPrefix="pf-status"
              options={PROJECT_STATUS_OPTIONS}
              value={value.projectStatus}
              onValueChange={(val) => onChange({ ...value, projectStatus: val })}
              columns={2}
            />
          </div>

          <div className="space-y-2">
            <Label>
              11. What type of solution do you need? (Select all that apply){" "}
              <span className="text-primary">*</span>
            </Label>
            <CheckboxGroup
              idPrefix="pf-solution"
              options={SOLUTION_TYPE_OPTIONS}
              selected={value.solutionTypes}
              onToggle={(opt, checked) => toggleMulti("solutionTypes", opt, checked)}
            />
            {value.solutionTypes.includes("Other") && (
              <div className="pt-2">
                <Label htmlFor="pf-solution-other" className="text-xs">
                  Specify other solution type
                </Label>
                <Input
                  id="pf-solution-other"
                  placeholder="Describe the platform or solution you need"
                  maxLength={200}
                  value={value.solutionOther}
                  onChange={(e) => onChange({ ...value, solutionOther: e.target.value })}
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pf-existing-url">
              12. If redesigning or upgrading, share current URL, app name, or system link (Optional)
            </Label>
            <Input
              id="pf-existing-url"
              placeholder="https://existing-site.co.ke or app name"
              maxLength={300}
              value={value.existingSystemUrl}
              onChange={(e) => onChange({ ...value, existingSystemUrl: e.target.value })}
            />
          </div>
        </section>

        {/* SECTION 3: Project Overview & Goals */}
        <section className="space-y-4 border-t border-border pt-6">
          <SectionHeader
            step="Section 3"
            title="Project Overview & Goals"
            subtitle="Understanding the 'Why'"
          />
          <div className="space-y-1.5">
            <Label htmlFor="pf-title">
              13. Project Name / Working Title <span className="text-primary">*</span>
            </Label>
            <Input
              id="pf-title"
              placeholder="e.g. Rift Valley School Portal & Fee Management System"
              maxLength={160}
              value={value.projectTitle}
              onChange={(e) => onChange({ ...value, projectTitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pf-desc">
              14. Brief Description of the Project <span className="text-primary">*</span>
            </Label>
            <p className="text-xs text-muted-foreground">
              Explain what you want the software or website to do in your own words.
            </p>
            <Textarea
              id="pf-desc"
              rows={3}
              maxLength={4000}
              value={value.projectDescription}
              onChange={(e) =>
                onChange({
                  ...value,
                  projectDescription: e.target.value,
                  systemNeeds: e.target.value,
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pf-problem">
              15. What main problem are you trying to solve? <span className="text-primary">*</span>
            </Label>
            <p className="text-xs text-muted-foreground">
              e.g., Manual paperwork, slow billing, lost inventory, lack of online presence, staff
              attendance fraud, hard-to-track vehicles/orders.
            </p>
            <Textarea
              id="pf-problem"
              rows={3}
              maxLength={3000}
              value={value.mainProblem}
              onChange={(e) => onChange({ ...value, mainProblem: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>16. Who are the primary users of this system?</Label>
            <CheckboxGroup
              idPrefix="pf-users"
              options={PRIMARY_USERS_OPTIONS}
              selected={value.primaryUsers}
              onToggle={(opt, checked) => toggleMulti("primaryUsers", opt, checked)}
            />
            <Input
              aria-label="Other primary user roles"
              placeholder="Any other user types not listed above? (Optional)"
              maxLength={300}
              value={value.otherUsersNote}
              onChange={(e) => onChange({ ...value, otherUsersNote: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pf-goals">17. What are your top 3 goals for this software?</Label>
            <Textarea
              id="pf-goals"
              rows={3}
              maxLength={2500}
              placeholder="1. ...&#10;2. ...&#10;3. ..."
              value={value.topGoals}
              onChange={(e) => onChange({ ...value, topGoals: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pf-refs">18. Reference Examples / Inspiration (Optional)</Label>
            <p className="text-xs text-muted-foreground">
              Share 1–3 links or names of websites/apps you like and briefly explain what you like
              about them (design, speed, layout, features).
            </p>
            <Textarea
              id="pf-refs"
              rows={2}
              maxLength={2500}
              value={value.referenceExamples}
              onChange={(e) => onChange({ ...value, referenceExamples: e.target.value })}
            />
          </div>
        </section>

        {/* SECTION 4: Core Features & Functional Requirements */}
        <section className="space-y-6 border-t border-border pt-6">
          <SectionHeader
            step="Section 4"
            title="Core Features & Functional Requirements"
            subtitle="Check everything that applies to your project"
          />

          <div className="space-y-2">
            <Label className="text-sm font-semibold">A. User Access &amp; Security</Label>
            <CheckboxGroup
              idPrefix="pf-auth"
              options={AUTH_FEATURES_OPTIONS}
              selected={value.authFeatures}
              onToggle={(opt, checked) => toggleMulti("authFeatures", opt, checked)}
            />
          </div>

          <div className="space-y-4">
            <Label className="text-sm font-semibold">B. Content &amp; Business Features</Label>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Website / Informational Features
              </p>
              <CheckboxGroup
                idPrefix="pf-web"
                options={WEBSITE_FEATURES_OPTIONS}
                selected={value.websiteFeatures}
                onToggle={(opt, checked) => toggleMulti("websiteFeatures", opt, checked)}
              />
            </div>
            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-muted-foreground">
                System / Management Features
              </p>
              <CheckboxGroup
                idPrefix="pf-sys"
                options={SYSTEM_FEATURES_OPTIONS}
                selected={value.systemFeatures}
                onToggle={(opt, checked) => toggleMulti("systemFeatures", opt, checked)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <Label className="text-sm font-semibold">C. Payments &amp; E-Commerce (If Applicable)</Label>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Do you need to accept payments?
              </p>
              <RadioChoiceGroup
                idPrefix="pf-pay-accept"
                options={PAYMENT_ACCEPTANCE_OPTIONS}
                value={value.paymentAcceptance}
                onValueChange={(val) => onChange({ ...value, paymentAcceptance: val })}
              />
            </div>
            {value.paymentAcceptance !== "No payments needed" && (
              <>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Which payment methods should be supported?
                  </p>
                  <CheckboxGroup
                    idPrefix="pf-pay-methods"
                    options={PAYMENT_METHOD_OPTIONS}
                    selected={value.paymentMethods}
                    onToggle={(opt, checked) => toggleMulti("paymentMethods", opt, checked)}
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Additional E-Commerce Features
                  </p>
                  <CheckboxGroup
                    idPrefix="pf-ecom"
                    options={ECOMMERCE_FEATURES_OPTIONS}
                    selected={value.ecommerceFeatures}
                    onToggle={(opt, checked) => toggleMulti("ecommerceFeatures", opt, checked)}
                  />
                </div>
              </>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pf-custom-workflows">
              Specific Custom Features / Workflows (Anything not covered above)
            </Label>
            <p className="text-xs text-muted-foreground">
              Describe any unique rules, calculations, forms, or step-by-step workflows specific to
              your business or school that weren’t listed above.
            </p>
            <Textarea
              id="pf-custom-workflows"
              rows={3}
              maxLength={4000}
              value={value.customWorkflows}
              onChange={(e) => onChange({ ...value, customWorkflows: e.target.value })}
            />
          </div>
        </section>

        {/* SECTION 5: Hardware, Hosting & Technical Preferences */}
        <section className="space-y-5 border-t border-border pt-6">
          <SectionHeader
            step="Section 5"
            title="Hardware, Hosting & Technical Preferences"
            subtitle="Infrastructure and integrations"
          />

          <div className="space-y-2">
            <Label>26. Do you need any hardware integration?</Label>
            <CheckboxGroup
              idPrefix="pf-hw"
              options={HARDWARE_INTEGRATION_OPTIONS}
              selected={value.hardwareIntegrations}
              onToggle={(opt, checked) => toggleMulti("hardwareIntegrations", opt, checked)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>27. Do you already have a Domain Name?</Label>
              <RadioChoiceGroup
                idPrefix="pf-domain"
                options={DOMAIN_STATUS_OPTIONS}
                value={value.hasDomain}
                onValueChange={(val) => onChange({ ...value, hasDomain: val })}
              />
              {value.hasDomain.startsWith("Yes") && (
                <Input
                  placeholder="Enter domain (e.g. yourcompany.co.ke)"
                  maxLength={160}
                  value={value.domainName}
                  onChange={(e) => onChange({ ...value, domainName: e.target.value })}
                />
              )}
            </div>

            <div className="space-y-2">
              <Label>28. Do you already have Web Hosting / Servers / Cloud Accounts?</Label>
              <RadioChoiceGroup
                idPrefix="pf-hosting"
                options={HOSTING_STATUS_OPTIONS}
                value={value.hasHosting}
                onValueChange={(val) => onChange({ ...value, hasHosting: val })}
              />
              {value.hasHosting.startsWith("Yes") && (
                <Input
                  placeholder="Provider (cPanel, AWS, Vercel, VPS…)"
                  maxLength={240}
                  value={value.hostingDetails}
                  onChange={(e) => onChange({ ...value, hostingDetails: e.target.value })}
                />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>29. Do you need Business Email Accounts (e.g., info@yourcompany.com)?</Label>
            <RadioChoiceGroup
              idPrefix="pf-biz-email"
              options={BUSINESS_EMAIL_OPTIONS}
              value={value.needsBusinessEmail}
              onValueChange={(val) => onChange({ ...value, needsBusinessEmail: val })}
              columns={2}
            />
            {value.needsBusinessEmail.startsWith("Yes") && (
              <Input
                placeholder="Specify how many email accounts (e.g. 5 accounts)"
                maxLength={60}
                value={value.businessEmailCount}
                onChange={(e) => onChange({ ...value, businessEmailCount: e.target.value })}
              />
            )}
          </div>

          <div className="space-y-2">
            <Label>30. Third-Party Integrations Needed</Label>
            <CheckboxGroup
              idPrefix="pf-3p"
              options={THIRD_PARTY_INTEGRATIONS_OPTIONS}
              selected={value.thirdPartyIntegrations}
              onToggle={(opt, checked) => toggleMulti("thirdPartyIntegrations", opt, checked)}
            />
            {value.thirdPartyIntegrations.includes("Other") && (
              <Input
                placeholder="Specify any other third-party APIs or systems"
                maxLength={240}
                value={value.thirdPartyOther}
                onChange={(e) => onChange({ ...value, thirdPartyOther: e.target.value })}
              />
            )}
          </div>
        </section>

        {/* SECTION 6: Design, Branding & Content */}
        <section className="space-y-5 border-t border-border pt-6">
          <SectionHeader
            step="Section 6"
            title="Design, Branding & Content"
            subtitle="Look, feel, and copy responsibility"
          />

          <div className="space-y-2">
            <Label>31. Do you have existing branding materials?</Label>
            <CheckboxGroup
              idPrefix="pf-brand"
              options={BRANDING_MATERIALS_OPTIONS}
              selected={value.brandingMaterials}
              onToggle={(opt, checked) => toggleMulti("brandingMaterials", opt, checked)}
            />
          </div>

          <div className="space-y-2">
            <Label>32. Preferred Visual Style (Select all that fit)</Label>
            <CheckboxGroup
              idPrefix="pf-style"
              options={VISUAL_STYLE_OPTIONS}
              selected={value.preferredVisualStyles}
              onToggle={(opt, checked) => toggleMulti("preferredVisualStyles", opt, checked)}
            />
          </div>

          <div className="space-y-2">
            <Label>33. Who will provide the written text, images, and product/staff data?</Label>
            <RadioChoiceGroup
              idPrefix="pf-content"
              options={CONTENT_PROVIDER_OPTIONS}
              value={value.contentProvider}
              onValueChange={(val) => onChange({ ...value, contentProvider: val })}
            />
          </div>
        </section>

        {/* SECTION 7: Timeline, Budget & Support */}
        <section className="space-y-5 border-t border-border pt-6">
          <SectionHeader
            step="Section 7"
            title="Timeline, Budget & Support"
            subtitle="Setting realistic expectations"
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>34. Target launch date or timeline</Label>
              <RadioChoiceGroup
                idPrefix="pf-timeline"
                options={TARGET_TIMELINE_OPTIONS}
                value={value.targetTimeline}
                onValueChange={(val) => onChange({ ...value, targetTimeline: val })}
              />
              {value.targetTimeline === "Specific Event/Deadline Date" && (
                <Input
                  type="date"
                  aria-label="Specific launch deadline date"
                  value={value.specificDeadlineDate}
                  onChange={(e) => onChange({ ...value, specificDeadlineDate: e.target.value })}
                />
              )}
            </div>

            <div className="space-y-2">
              <Label>35. Estimated Budget Range (KES / USD)</Label>
              <RadioChoiceGroup
                idPrefix="pf-budget"
                options={BUDGET_RANGE_OPTIONS}
                value={value.budgetRange}
                onValueChange={(val) => onChange({ ...value, budgetRange: val })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>36. Ongoing Maintenance &amp; Support</Label>
            <RadioChoiceGroup
              idPrefix="pf-maint"
              options={MAINTENANCE_SUPPORT_OPTIONS}
              value={value.maintenanceSupport}
              onValueChange={(val) => onChange({ ...value, maintenanceSupport: val })}
            />
          </div>

          <div className="space-y-2">
            <Label>37. Staff Training Requirements</Label>
            <CheckboxGroup
              idPrefix="pf-train"
              options={TRAINING_REQUIREMENTS_OPTIONS}
              selected={value.staffTraining}
              onToggle={(opt, checked) => toggleMulti("staffTraining", opt, checked)}
            />
          </div>
        </section>

        {/* Catalogue Line Selector for Quotation Inheritance */}
        {(websitePackages.length > 0 || servicePackages.length > 0) && (
          <section className="space-y-4 border-t border-border pt-6">
            <div>
              <p className="eyebrow">Quotation Catalogue Link</p>
              <h4 className="font-display mt-1 text-lg font-bold">
                Attach Services &amp; Website Design Packages (Optional)
              </h4>
              <p className="text-xs text-muted-foreground">
                Pick any published items below to pre-populate line items, KES prices, VAT, and
                discounts in the resulting Quotation.
              </p>
            </div>

            {websitePackages.length > 0 && (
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
                        <span className="text-xs font-semibold">{item.name}</span>
                        {selected ? (
                          <Check className="size-3.5 shrink-0 text-primary" />
                        ) : (
                          <Plus className="size-3.5 shrink-0 text-muted-foreground" />
                        )}
                      </div>
                      <p className="mt-1.5 font-mono text-xs text-primary">
                        {formatKES(item.price_kes)}
                        {item.price_max_kes && item.price_max_kes > item.price_kes
                          ? `–${formatKES(item.price_max_kes)}`
                          : ""}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {servicePackages.length > 0 && (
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
                        <p className="truncate text-xs font-semibold">{item.name}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          From {formatKES(item.price_kes)} · VAT {item.vat_rate}%
                        </p>
                      </div>
                      {selected ? (
                        <Check className="size-3.5 shrink-0 text-primary" />
                      ) : (
                        <Plus className="size-3.5 shrink-0 text-muted-foreground" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* SECTION 8: Attachments & Confirmation */}
        <section className="space-y-4 border-t border-border pt-6">
          <SectionHeader
            step="Section 8"
            title="Attachments & Confirmation"
            subtitle="Supporting documents, open notes, and scope sign-off"
          />

          <div className="space-y-2">
            <Label htmlFor="pf-docs" className="flex items-center gap-2">
              <Upload className="size-4 text-primary" /> Upload Supporting Documents (Optional)
            </Label>
            <p className="text-xs text-muted-foreground">
              Attach sketches, existing Excel sheets, PDF forms, logos, or requirement documents.
            </p>
            <Input
              id="pf-docs"
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.svg,.zip"
              onChange={handleDocumentsChange}
            />
            {value.supportingDocuments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {value.supportingDocuments.map((docName) => (
                  <span
                    key={docName}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/60 px-2.5 py-1 font-mono text-xs"
                  >
                    <FileCheck2 className="size-3.5 text-primary" />
                    {docName}
                    <button
                      type="button"
                      aria-label={`Remove ${docName}`}
                      onClick={() => removeDocument(docName)}
                      className="ml-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pf-extra-notes">Anything else we should know? (Optional)</Label>
            <Textarea
              id="pf-extra-notes"
              rows={3}
              maxLength={3000}
              placeholder="Write any additional details, edge cases, constraints, or questions not covered above…"
              value={value.additionalNotes}
              onChange={(e) =>
                onChange({ ...value, additionalNotes: e.target.value, notes: e.target.value })
              }
            />
          </div>

          <label
            htmlFor="pf-ack"
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-muted/40 p-4 text-xs sm:text-sm"
          >
            <Checkbox
              id="pf-ack"
              checked={value.acknowledged}
              onCheckedChange={(state) => onChange({ ...value, acknowledged: state === true })}
              className="mt-0.5"
            />
            <span className="leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Acknowledgment (Required): </strong>I confirm
              that the information provided above is accurate to the best of my knowledge and serves
              as an initial scope for quotation and project planning.
            </span>
          </label>
        </section>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" size="lg">
            {submitLabel} <ArrowRight />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={downloadingPdf}
            onClick={handleDownloadScopePdf}
          >
            <Download className="size-4" /> Download Project Scope PDF
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onChange(createEmptyClientProfile(value.kind))}
          >
            <RotateCcw /> Reset form
          </Button>
        </div>
      </div>

      {/* Right Column: Developer Scope Readiness & Catalogue Line Preview */}
      <aside className="space-y-5 xl:sticky xl:top-24">
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow">Scope Completeness</p>
            <Badge variant="outline">{isSchool ? "School" : "Organisation"}</Badge>
          </div>
          <div className="space-y-1 text-sm">
            <p className="font-semibold">{value.projectTitle || "Project working title"}</p>
            <p className="text-xs text-muted-foreground">
              {value.organisationName || "Client / organisation"} · {value.industrySector}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {sectionCompleteness.map((done, index) => (
              <div
                key={index}
                className={`flex items-center justify-center gap-1 rounded border py-1 font-mono text-[10px] ${
                  done
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border bg-muted/40 text-muted-foreground"
                }`}
              >
                {done && <CheckCircle2 className="size-2.5" />}S{index + 1}
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Selected Catalogue Packages ({value.selectedServices.length})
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
                        VAT {item.vatRate}% · Est.{" "}
                        <span className="font-semibold text-foreground">
                          {formatKES(pricing.totalWithVat * item.quantity)}
                        </span>
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No catalogue packages attached yet. You can still download the complete Project
                Scope PDF or generate a custom Quotation.
              </p>
            )}
          </div>
        </div>
      </aside>
    </form>
  );
}
