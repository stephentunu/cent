import { useMemo, useState } from "react";
import { ArrowRight, Download, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/centerbolt-logo-c.png";
import type { CatalogItemSummary } from "@/components/client-profile-template";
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
import { OFFICE, formatKES } from "@/lib/brand";
import {
  calculateCatalogueDiscount,
  calculateCommercialTotals,
  createCommercialDocument,
  formatCommercialDate,
  type CommercialDocument,
  type CommercialLine,
} from "@/lib/commercial-documents";
import { downloadCommercialPdf } from "@/lib/commercial-pdf";

type Kind = "quotation" | "invoice";

const fieldClass = "min-w-0 space-y-1.5";
const INPUT_LIMITS: Partial<Record<keyof CommercialDocument, number>> = {
  number: 18,
  clientName: 120,
  clientAttention: 120,
  clientAddress: 300,
  clientEmail: 255,
  clientPin: 30,
  preparedBy: 120,
  projectRef: 120,
  paymentStatus: 60,
  poRef: 100,
  bankName: 120,
  accountName: 160,
  paybillAccount: 100,
};

interface CommercialDocumentEditorProps {
  kind: Kind;
  value?: CommercialDocument;
  onChange?: (next: CommercialDocument) => void;
  catalogItems?: readonly CatalogItemSummary[];
  sourceBanner?: string;
  onAdvance?: (doc: CommercialDocument) => void;
  advanceLabel?: string;
}

export function CommercialDocumentEditor({
  kind,
  value,
  onChange,
  catalogItems = [],
  sourceBanner,
  onAdvance,
  advanceLabel,
}: CommercialDocumentEditorProps) {
  const [internalDoc, setInternalDoc] = useState(() => createCommercialDocument(kind));
  const [selectedCatalogId, setSelectedCatalogId] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const document = value ?? internalDoc;
  const setDocument = (updater: (current: CommercialDocument) => CommercialDocument) => {
    const next = updater(document);
    if (onChange) onChange(next);
    else setInternalDoc(next);
  };

  const totals = useMemo(
    () => calculateCommercialTotals(document.lines, document.vatRate, document.discount),
    [document],
  );
  const isQuote = kind === "quotation";
  const label = isQuote ? "Quotation" : "Invoice";

  const update = <K extends keyof CommercialDocument>(key: K, fieldValue: CommercialDocument[K]) => {
    setDocument((current) => ({ ...current, [key]: fieldValue }));
  };
  const updateLine = (id: string, key: keyof Omit<CommercialLine, "id">, fieldValue: string | number) => {
    setDocument((current) => ({
      ...current,
      lines: current.lines.map((line) => (line.id === id ? { ...line, [key]: fieldValue } : line)),
    }));
  };
  const addLine = () =>
    setDocument((current) => ({
      ...current,
      lines: [
        ...current.lines,
        { id: crypto.randomUUID(), description: "", details: "", quantity: 1, unitPrice: 0 },
      ],
    }));

  const addFromCatalogue = (itemId: string) => {
    const item = catalogItems.find((entry) => entry.id === itemId);
    if (!item) return;
    const discountType =
      item.discount_type === "percentage" || item.discount_type === "fixed"
        ? item.discount_type
        : null;
    const itemDiscount = calculateCatalogueDiscount(item.price_kes, {
      type: discountType,
      value: item.discount_value,
    });

    setDocument((current) => {
      const replaceEmptyFirst =
        current.lines.length === 1 &&
        !current.lines[0]?.description.trim() &&
        (current.lines[0]?.unitPrice ?? 0) === 0;
      const newLine: CommercialLine = {
        id: crypto.randomUUID(),
        description: item.name,
        details: `${item.description} (${item.billing_label})`,
        quantity: 1,
        unitPrice: item.price_kes,
      };
      return {
        ...current,
        vatRate: item.vat_rate,
        discount: current.discount + itemDiscount,
        lines: replaceEmptyFirst ? [newLine] : [...current.lines, newLine],
      };
    });
    setSelectedCatalogId("");
    toast.success(`Added "${item.name}" from catalogue`);
  };

  const removeLine = (id: string) =>
    setDocument((current) => ({
      ...current,
      lines: current.lines.length > 1 ? current.lines.filter((line) => line.id !== id) : current.lines,
    }));

  const download = async () => {
    setBusy(true);
    try {
      await downloadCommercialPdf(kind, document);
      toast.success(`${label} PDF downloaded`);
    } catch {
      toast.error(`Could not create the ${label.toLowerCase()} PDF`);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => setDocument(() => createCommercialDocument(kind));
  const input = (key: keyof CommercialDocument, title: string, type = "text", className = "") => (
    <div className={`${fieldClass} ${className}`}>
      <Label htmlFor={`${kind}-${key}`} className="text-xs">
        {title}
      </Label>
      <Input
        id={`${kind}-${key}`}
        type={type}
        maxLength={INPUT_LIMITS[key]}
        value={String(document[key])}
        onChange={(event) =>
          update(
            key,
            (type === "number"
              ? Number(event.target.value)
              : event.target.value) as CommercialDocument[typeof key],
          )
        }
      />
    </div>
  );
  const area = (key: keyof CommercialDocument, title: string, rows = 3) => (
    <div className={fieldClass}>
      <Label htmlFor={`${kind}-${key}`} className="text-xs">
        {title}
      </Label>
      <Textarea
        id={`${kind}-${key}`}
        rows={rows}
        maxLength={key === "clientAddress" ? 300 : 4000}
        value={String(document[key])}
        onChange={(event) => update(key, event.target.value as CommercialDocument[typeof key])}
      />
    </div>
  );

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.95fr)]">
      <div className="min-w-0 space-y-7">
        {sourceBanner && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 p-4 text-xs">
            <span className="text-muted-foreground">{sourceBanner}</span>
            <Badge variant="outline">{isQuote ? "Step 2 · Quotation" : "Step 3 · Invoice"}</Badge>
          </div>
        )}

        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="eyebrow mb-2">Document details</legend>
          {input("number", `${label} number`)}
          {input("issueDate", isQuote ? "Date issued" : "Issue date", "date")}
          {isQuote ? input("validUntil", "Valid until", "date") : input("dueDate", "Payment due", "date")}
          {isQuote ? input("preparedBy", "Prepared by") : input("paymentStatus", "Payment status")}
          {isQuote
            ? input("projectRef", "Project reference")
            : input("poRef", "Purchase order / Quote reference")}
          {!isQuote && input("quoteNumber", "Source quotation #")}
        </fieldset>

        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="eyebrow mb-2">{isQuote ? "Prepared for" : "Billed to"}</legend>
          {input("clientName", "Client / organisation")}
          {input("clientAttention", "Attention / department")}
          {input("clientEmail", "Client email", "email")}
          {input("clientPin", "Client PIN")}
          {area("clientAddress", "Address", 2)}
        </fieldset>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Line items</p>
              <p className="text-xs text-muted-foreground">Amounts in Kenyan shillings</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {catalogItems.length > 0 && (
                <Select value={selectedCatalogId} onValueChange={addFromCatalogue}>
                  <SelectTrigger className="h-8 w-[220px] text-xs" aria-label="Insert from catalogue">
                    <SelectValue placeholder="+ Add from catalogue…" />
                  </SelectTrigger>
                  <SelectContent>
                    {catalogItems.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name} ({formatKES(item.price_kes)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button type="button" variant="outline" size="sm" onClick={addLine}>
                <Plus /> Add blank item
              </Button>
            </div>
          </div>
          <div className="space-y-3">
            {document.lines.map((line, index) => (
              <div key={line.id} className="space-y-3 border border-border p-3 sm:p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">Item {index + 1}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove item ${index + 1}`}
                    disabled={document.lines.length === 1}
                    onClick={() => removeLine(line.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
                <Input
                  aria-label={`Item ${index + 1} description`}
                  placeholder="Service or product"
                  maxLength={180}
                  value={line.description}
                  onChange={(event) => updateLine(line.id, "description", event.target.value)}
                />
                <Textarea
                  aria-label={`Item ${index + 1} details`}
                  placeholder="Scope, milestone or service details"
                  rows={2}
                  maxLength={4000}
                  value={line.details}
                  onChange={(event) => updateLine(line.id, "details", event.target.value)}
                />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className={fieldClass}>
                    <Label className="text-xs" htmlFor={`${kind}-${line.id}-qty`}>
                      Quantity
                    </Label>
                    <Input
                      id={`${kind}-${line.id}-qty`}
                      type="number"
                      min="0"
                      step="any"
                      value={line.quantity}
                      onChange={(event) =>
                        updateLine(line.id, "quantity", Number(event.target.value))
                      }
                    />
                  </div>
                  <div className={fieldClass}>
                    <Label className="text-xs" htmlFor={`${kind}-${line.id}-price`}>
                      Unit price (KES)
                    </Label>
                    <Input
                      id={`${kind}-${line.id}-price`}
                      type="number"
                      min="0"
                      step="any"
                      value={line.unitPrice}
                      onChange={(event) =>
                        updateLine(line.id, "unitPrice", Number(event.target.value))
                      }
                    />
                  </div>
                  <div className="col-span-2 flex flex-col justify-end pb-2 sm:col-span-1">
                    <span className="text-xs text-muted-foreground">Line total</span>
                    <span className="font-mono font-semibold">
                      {formatKES(totals.lineTotals[index] ?? 0)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="eyebrow mb-2">Pricing &amp; terms</legend>
          {input("vatRate", "VAT (%)", "number")}
          {input("discount", "Discount (KES)", "number")}
          {isQuote
            ? area("terms", "Terms & conditions", 5)
            : area("paymentInstructions", "Payment instructions", 4)}
        </fieldset>

        {!isQuote && (
          <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <legend className="eyebrow mb-2">Remittance details</legend>
            {input("bankName", "Bank name")}
            {input("accountName", "Account name")}
            {input("paybillAccount", "Paybill / account number", "text", "sm:col-span-2")}
          </fieldset>
        )}

        <div className="flex flex-wrap gap-2">
          {onAdvance && (
            <Button type="button" onClick={() => onAdvance(document)}>
              {advanceLabel ?? (isQuote ? "Issue Invoice from Quotation" : "Issue Receipt from Invoice")}{" "}
              <ArrowRight />
            </Button>
          )}
          <Button type="button" variant={onAdvance ? "outline" : "default"} onClick={download} disabled={busy}>
            <Download /> Download {label} PDF
          </Button>
          <Button type="button" variant="ghost" onClick={reset}>
            <RotateCcw /> New {label.toLowerCase()}
          </Button>
        </div>
      </div>

      <div className="min-w-0 xl:sticky xl:top-24">
        <p className="eyebrow mb-2">Live preview · {label}</p>
        <div className="floating-card overflow-hidden border border-border bg-card text-card-foreground">
          <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-border p-4 sm:p-6">
            <div className="flex min-w-0 items-center gap-3">
              <img src={logo} alt="Centerbolt logo" className="size-12 shrink-0 object-contain" />
              <div className="min-w-0">
                <p className="font-display font-bold leading-tight">{OFFICE.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{OFFICE.address}</p>
                <p className="text-xs text-muted-foreground">
                  {OFFICE.email} · {OFFICE.phone}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-block border border-primary/30 px-2 py-1 text-[10px] font-bold text-primary">
                {isQuote ? "OFFICIAL QUOTATION" : "TAX INVOICE"}
              </span>
              <p className="mt-2 break-all font-mono text-sm font-semibold">
                #{document.number || "—"}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatCommercialDate(document.issueDate)}
              </p>
            </div>
          </div>

          <div className="grid gap-4 border-b border-border bg-muted/40 p-4 sm:grid-cols-2 sm:p-5">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase text-muted-foreground">
                {isQuote ? "Prepared for" : "Billed to"}
              </p>
              <p className="font-semibold">{document.clientName || "Client / organisation"}</p>
              {document.clientAttention && <p className="text-sm">{document.clientAttention}</p>}
              {document.clientAddress && (
                <p className="whitespace-pre-line text-sm">{document.clientAddress}</p>
              )}
              {document.clientEmail && <p className="text-sm">{document.clientEmail}</p>}
              {!isQuote && document.clientPin && <p className="text-sm">PIN: {document.clientPin}</p>}
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase text-muted-foreground">
                {isQuote ? "Quotation overview" : "Payment info"}
              </p>
              {isQuote ? (
                <>
                  <p className="text-sm">
                    <strong>Valid until:</strong> {formatCommercialDate(document.validUntil)}
                  </p>
                  <p className="text-sm">
                    <strong>Prepared by:</strong> {document.preparedBy || "—"}
                  </p>
                  <p className="text-sm">
                    <strong>Project ref:</strong> {document.projectRef || "—"}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm">
                    <strong>Payment due:</strong> {formatCommercialDate(document.dueDate)}
                  </p>
                  <p className="text-sm">
                    <strong>Status:</strong>{" "}
                    <span className="text-primary">{document.paymentStatus}</span>
                  </p>
                  <p className="text-sm">
                    <strong>PO ref:</strong> {document.poRef || "—"}
                  </p>
                  {document.quoteNumber && (
                    <p className="text-sm">
                      <strong>Quote ref:</strong> #{document.quoteNumber}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[490px] text-left text-xs">
              <thead className="bg-inverse text-inverse-foreground">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">
                    {isQuote ? "Item description" : "Item & services rendered"}
                  </th>
                  <th className="p-3 text-right">Qty</th>
                  <th className="p-3 text-right">{isQuote ? "Unit price" : "Rate"}</th>
                  <th className="p-3 text-right">Amount (KES)</th>
                </tr>
              </thead>
              <tbody>
                {document.lines.map((line, index) => (
                  <tr key={line.id} className="border-b border-border even:bg-muted/40">
                    <td className="p-3 align-top">{index + 1}</td>
                    <td className="p-3">
                      <p className="font-semibold">{line.description || "Service or product"}</p>
                      {line.details && (
                        <p className="mt-1 whitespace-pre-line text-muted-foreground">
                          {line.details}
                        </p>
                      )}
                    </td>
                    <td className="p-3 text-right align-top">{line.quantity || 0}</td>
                    <td className="p-3 text-right align-top">{formatKES(line.unitPrice || 0)}</td>
                    <td className="p-3 text-right align-top font-semibold">
                      {formatKES(totals.lineTotals[index] ?? 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-5 p-4 sm:grid-cols-[1fr_auto] sm:p-5">
            <div className="border-l-2 border-primary pl-3">
              <p className="text-[10px] font-bold uppercase text-muted-foreground">
                {isQuote ? "Terms & conditions" : "Payment instructions"}
              </p>
              <p className="mt-2 whitespace-pre-line text-xs text-muted-foreground">
                {isQuote ? document.terms : document.paymentInstructions}
              </p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-5 gap-y-2 text-right text-sm">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-mono">{formatKES(totals.subtotal)}</dd>
              <dt className="text-muted-foreground">VAT ({document.vatRate}%)</dt>
              <dd className="font-mono">{formatKES(totals.vat)}</dd>
              <dt className="text-muted-foreground">Discount</dt>
              <dd className="font-mono">− {formatKES(totals.discount)}</dd>
              <dt className="border-t border-foreground pt-2 font-bold">
                {isQuote ? "Total" : "Amount due"}
              </dt>
              <dd className="border-t border-foreground pt-2 font-mono font-bold text-primary">
                {formatKES(totals.total)}
              </dd>
            </dl>
          </div>
          {isQuote ? (
            <div className="m-4 border border-dashed border-border p-4 sm:m-5">
              <p className="text-xs font-bold uppercase text-muted-foreground">
                Acceptance &amp; authorization
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                To accept this quotation, please sign below or confirm via formal purchase order.
              </p>
              <div className="mt-4 flex flex-wrap justify-between gap-4 border-t border-border pt-3 text-xs font-semibold">
                <span>Client signature: ___________________</span>
                <span>Date: ______________</span>
              </div>
            </div>
          ) : (
            <div className="m-4 border border-dashed border-border p-4 sm:m-5">
              <p className="text-xs font-bold uppercase text-muted-foreground">
                Remittance details
              </p>
              <div className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
                <p>
                  <strong>Bank name:</strong>
                  <br />
                  {document.bankName || "—"}
                </p>
                <p>
                  <strong>Account name:</strong>
                  <br />
                  {document.accountName || "—"}
                </p>
                <p>
                  <strong>Paybill / account no:</strong>
                  <br />
                  {document.paybillAccount || "—"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
