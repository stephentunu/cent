import { useState } from "react";
import { CheckCircle2, Download, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/centerbolt-logo-c.png";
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
  calculateReceiptBalance,
  formatCommercialDate,
  RECEIPT_PAYMENT_METHODS,
  receiptSchema,
  type ReceiptDocument,
} from "@/lib/commercial-documents";
import { downloadReceiptPdf } from "@/lib/commercial-pdf";

interface ReceiptEditorProps {
  value: ReceiptDocument;
  onChange: (next: ReceiptDocument) => void;
  onResetFromInvoice?: () => void;
}

/**
 * Step 4: Payment Receipt Editor & Branded Preview.
 * Controlled by the issued Invoice (client details, invoice number, and total due).
 */
export function ReceiptEditor({ value, onChange, onResetFromInvoice }: ReceiptEditorProps) {
  const [busy, setBusy] = useState(false);
  const balanceInfo = calculateReceiptBalance(value.invoiceTotal, value.amountReceived);

  const update = <K extends keyof ReceiptDocument>(key: K, fieldVal: ReceiptDocument[K]) => {
    onChange({ ...value, [key]: fieldVal });
  };

  const download = async () => {
    const parsed = receiptSchema.safeParse({
      clientName: value.clientName,
      clientAttention: value.clientAttention,
      clientEmail: value.clientEmail,
      clientAddress: value.clientAddress,
      number: value.number,
      issueDate: value.issueDate,
      invoiceNumber: value.invoiceNumber,
      paymentMethod: value.paymentMethod,
      paymentReference: value.paymentReference,
      amountReceived: value.amountReceived,
      invoiceTotal: value.invoiceTotal,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check the receipt fields before downloading");
      return;
    }

    setBusy(true);
    try {
      await downloadReceiptPdf(value);
      toast.success("Receipt PDF downloaded");
    } catch {
      toast.error("Could not create the receipt PDF");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.95fr)]">
      <div className="min-w-0 space-y-6">
        <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Step 4 · Controlled by Invoice #{value.invoiceNumber || "—"}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Client details and total billed ({formatKES(value.invoiceTotal)}) are inherited
                directly from the issued Invoice.
              </p>
            </div>
            <Badge variant={balanceInfo.fullyPaid ? "default" : "secondary"}>
              {balanceInfo.fullyPaid ? "Paid in full" : "Partial payment"}
            </Badge>
          </div>
        </div>

        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="eyebrow mb-2">Receipt details</legend>
          <div className="space-y-1.5">
            <Label htmlFor="rc-number" className="text-xs">
              Receipt number
            </Label>
            <Input
              id="rc-number"
              maxLength={24}
              value={value.number}
              onChange={(e) => update("number", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rc-date" className="text-xs">
              Receipt date
            </Label>
            <Input
              id="rc-date"
              type="date"
              value={value.issueDate}
              onChange={(e) => update("issueDate", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rc-inv" className="text-xs">
              Linked invoice number
            </Label>
            <Input
              id="rc-inv"
              maxLength={24}
              value={value.invoiceNumber}
              onChange={(e) => update("invoiceNumber", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rc-method" className="text-xs">
              Payment method
            </Label>
            <Select
              value={value.paymentMethod}
              onValueChange={(val) => update("paymentMethod", val)}
            >
              <SelectTrigger id="rc-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RECEIPT_PAYMENT_METHODS.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rc-ref" className="text-xs">
              Payment / M-Pesa reference
            </Label>
            <Input
              id="rc-ref"
              placeholder="e.g. UBK7H4M2P1"
              maxLength={120}
              value={value.paymentReference}
              onChange={(e) => update("paymentReference", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rc-amount" className="text-xs">
              Amount received (KES)
            </Label>
            <Input
              id="rc-amount"
              type="number"
              min="0"
              max={value.invoiceTotal}
              value={value.amountReceived}
              onChange={(e) => update("amountReceived", Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => update("amountReceived", value.invoiceTotal)}
          >
            Set Full Payment ({formatKES(value.invoiceTotal)})
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => update("amountReceived", Math.round(value.invoiceTotal * 0.5))}
          >
            Set 50% Deposit ({formatKES(Math.round(value.invoiceTotal * 0.5))})
          </Button>
        </div>

        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="eyebrow mb-2">Received from (inherited)</legend>
          <div className="space-y-1.5">
            <Label htmlFor="rc-client" className="text-xs">
              Client / school name
            </Label>
            <Input
              id="rc-client"
              maxLength={120}
              value={value.clientName}
              onChange={(e) => update("clientName", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rc-attn" className="text-xs">
              Attention
            </Label>
            <Input
              id="rc-attn"
              maxLength={120}
              value={value.clientAttention}
              onChange={(e) => update("clientAttention", e.target.value)}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="rc-notes" className="text-xs">
              Receipt confirmation notes
            </Label>
            <Textarea
              id="rc-notes"
              rows={2}
              maxLength={500}
              value={value.notes ?? ""}
              onChange={(e) => update("notes", e.target.value)}
            />
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={download} disabled={busy}>
            <Download /> Download Receipt PDF
          </Button>
          {onResetFromInvoice && (
            <Button type="button" variant="ghost" onClick={onResetFromInvoice}>
              <RotateCcw /> Sync from Invoice
            </Button>
          )}
        </div>
      </div>

      {/* Live Branded Receipt Preview */}
      <div className="min-w-0 xl:sticky xl:top-24">
        <p className="eyebrow mb-2">Live preview · Official Receipt</p>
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
                OFFICIAL RECEIPT
              </span>
              <p className="mt-2 break-all font-mono text-sm font-semibold">
                #{value.number || "—"}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatCommercialDate(value.issueDate)}
              </p>
            </div>
          </div>

          <div className="grid gap-4 border-b border-border bg-muted/40 p-4 sm:grid-cols-2 sm:p-5">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase text-muted-foreground">Received from</p>
              <p className="font-semibold">{value.clientName || "Client / organisation"}</p>
              {value.clientAttention && <p className="text-sm">{value.clientAttention}</p>}
              {value.clientAddress && (
                <p className="whitespace-pre-line text-sm">{value.clientAddress}</p>
              )}
              {value.clientEmail && <p className="text-sm">{value.clientEmail}</p>}
            </div>
            <div className="space-y-1 text-sm">
              <p className="text-[10px] font-bold uppercase text-muted-foreground">
                Payment reference
              </p>
              <p>
                <strong>Invoice:</strong> #{value.invoiceNumber || "—"}
              </p>
              {value.quoteNumber && (
                <p>
                  <strong>Quotation:</strong> #{value.quoteNumber}
                </p>
              )}
              <p>
                <strong>Method:</strong> {value.paymentMethod}
              </p>
              <p>
                <strong>Ref:</strong> {value.paymentReference || "—"}
              </p>
            </div>
          </div>

          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Invoice total</span>
              <span className="font-mono">{formatKES(value.invoiceTotal)}</span>
            </div>
            <div className="flex items-center justify-between text-base font-bold">
              <span>Amount received</span>
              <span className="font-mono text-primary">{formatKES(balanceInfo.received)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
              <span className="text-muted-foreground">Remaining balance</span>
              <span className="font-mono font-semibold">{formatKES(balanceInfo.balance)}</span>
            </div>
            <div className="flex items-center gap-2 rounded-md border border-border bg-muted/40 p-3 text-xs">
              <CheckCircle2
                className={`size-4 shrink-0 ${balanceInfo.fullyPaid ? "text-primary" : "text-muted-foreground"}`}
              />
              <span>
                {value.notes ||
                  (balanceInfo.fullyPaid
                    ? "Settled in full with thanks."
                    : `Partial payment confirmed. Balance: ${formatKES(balanceInfo.balance)}.`)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
