import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, FileSpreadsheet, FileText, Receipt, UserCheck } from "lucide-react";
import { toast } from "sonner";
import {
  ClientProfileTemplate,
  type CatalogItemSummary,
} from "@/components/client-profile-template";
import { CommercialDocumentEditor } from "@/components/commercial-document-editor";
import { ReceiptEditor } from "@/components/receipt-editor";
import { supabase } from "@/integrations/supabase/client";
import {
  calculateCommercialTotals,
  commercialDocumentFromProfile,
  createInvoiceFromQuotation,
  createReceiptFromInvoice,
  type ClientProfile,
  type CommercialDocument,
  type ReceiptDocument,
} from "@/lib/commercial-documents";

export type CommercialStage = "profile" | "quotation" | "invoice" | "receipt";

interface CommercialPipelineProps {
  stage: CommercialStage;
  onStageChange: (stage: CommercialStage) => void;
  profile: ClientProfile;
  onProfileChange: (profile: ClientProfile) => void;
  quotation: CommercialDocument;
  onQuotationChange: (doc: CommercialDocument) => void;
  invoice: CommercialDocument;
  onInvoiceChange: (doc: CommercialDocument) => void;
  receipt: ReceiptDocument;
  onReceiptChange: (doc: ReceiptDocument) => void;
}

const STEPS: { id: CommercialStage; step: string; title: string; subtitle: string; icon: typeof UserCheck }[] = [
  {
    id: "profile",
    step: "01",
    title: "Profile Template",
    subtitle: "School / client needs",
    icon: UserCheck,
  },
  {
    id: "quotation",
    step: "02",
    title: "Quotation",
    subtitle: "Controlled by profile",
    icon: FileText,
  },
  {
    id: "invoice",
    step: "03",
    title: "Invoice",
    subtitle: "Controlled by quote",
    icon: FileSpreadsheet,
  },
  {
    id: "receipt",
    step: "04",
    title: "Receipt",
    subtitle: "Controlled by invoice",
    icon: Receipt,
  },
];

/**
 * Orchestrates the end-to-end commercial pipeline:
 * Profile Template -> Quotation -> Invoice -> Receipt
 * keeping each downstream document driven by the approved upstream stage.
 */
export function CommercialPipeline({
  stage,
  onStageChange,
  profile,
  onProfileChange,
  quotation,
  onQuotationChange,
  invoice,
  onInvoiceChange,
  receipt,
  onReceiptChange,
}: CommercialPipelineProps) {
  const catalogQuery = useQuery({
    queryKey: ["admin-service-catalogue-active"],
    queryFn: async (): Promise<CatalogItemSummary[]> => {
      const { data, error } = await supabase
        .from("service_catalog_items")
        .select(
          "id, catalog_type, name, description, price_kes, price_max_kes, billing_label, vat_rate, discount_type, discount_value",
        )
        .eq("is_active", true)
        .order("catalog_type", { ascending: true })
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const catalogItems = catalogQuery.data ?? [];

  const handleGenerateQuotation = (validatedProfile: ClientProfile) => {
    const generatedQuote = commercialDocumentFromProfile(validatedProfile);
    onProfileChange(validatedProfile);
    onQuotationChange(generatedQuote);
    onStageChange("quotation");
    toast.success(`Quotation #${generatedQuote.number} generated from ${validatedProfile.organisationName}'s profile`);
  };

  const handleGenerateInvoice = (sourceQuote: CommercialDocument) => {
    const generatedInvoice = createInvoiceFromQuotation(sourceQuote);
    onInvoiceChange(generatedInvoice);
    onStageChange("invoice");
    toast.success(`Invoice #${generatedInvoice.number} generated from Quotation #${sourceQuote.number}`);
  };

  const handleGenerateReceipt = (sourceInvoice: CommercialDocument) => {
    const total = calculateCommercialTotals(
      sourceInvoice.lines,
      sourceInvoice.vatRate,
      sourceInvoice.discount,
    ).total;
    const generatedReceipt = createReceiptFromInvoice(
      sourceInvoice,
      total,
      "M-Pesa PayBill",
      "",
    );
    onReceiptChange(generatedReceipt);
    onStageChange("receipt");
    toast.success(`Receipt #${generatedReceipt.number} prepared from Invoice #${sourceInvoice.number}`);
  };

  return (
    <div className="space-y-8">
      {/* 4-Stage Pipeline Stepper */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="grid gap-3 md:grid-cols-4">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            const active = stage === item.id;
            const completed =
              (item.id === "profile" && Boolean(profile.organisationName)) ||
              (item.id === "quotation" && Boolean(quotation.clientName)) ||
              (item.id === "invoice" && Boolean(invoice.quoteNumber || invoice.clientName)) ||
              (item.id === "receipt" && Boolean(receipt.invoiceNumber && receipt.amountReceived > 0));

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onStageChange(item.id)}
                className={`relative flex cursor-pointer items-center gap-3 rounded-md border p-3.5 text-left transition-colors ${
                  active
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-md ${
                    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-primary">{item.step}</span>
                    <span className="truncate text-sm font-semibold">{item.title}</span>
                    {completed && !active && <CheckCircle2 className="size-3.5 shrink-0 text-primary" />}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
                </div>
                {idx < STEPS.length - 1 && (
                  <ArrowRight className="hidden size-3.5 shrink-0 text-muted-foreground md:block" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {stage === "profile" && (
        <ClientProfileTemplate
          value={profile}
          onChange={onProfileChange}
          catalogItems={catalogItems}
          onGenerateQuotation={handleGenerateQuotation}
        />
      )}

      {stage === "quotation" && (
        <CommercialDocumentEditor
          kind="quotation"
          value={quotation}
          onChange={onQuotationChange}
          catalogItems={catalogItems}
          sourceBanner={
            profile.organisationName
              ? `Driven by ${profile.kind === "school" ? "School" : "Client"} Profile: ${profile.organisationName}`
              : "Tip: Start in Profile Template (Step 01) or pick services directly from the catalogue."
          }
          onAdvance={handleGenerateInvoice}
          advanceLabel="Issue Invoice from Quotation"
        />
      )}

      {stage === "invoice" && (
        <CommercialDocumentEditor
          kind="invoice"
          value={invoice}
          onChange={onInvoiceChange}
          catalogItems={catalogItems}
          sourceBanner={
            invoice.quoteNumber
              ? `Driven by Quotation #${invoice.quoteNumber} (${invoice.clientName || "Client"})`
              : "Tip: Issue an Invoice from your Quotation in Step 02 so PO, quote reference, and line items inherit automatically."
          }
          onAdvance={handleGenerateReceipt}
          advanceLabel="Issue Receipt from Invoice"
        />
      )}

      {stage === "receipt" && (
        <ReceiptEditor
          value={receipt}
          onChange={onReceiptChange}
          onResetFromInvoice={() => handleGenerateReceipt(invoice)}
        />
      )}
    </div>
  );
}
