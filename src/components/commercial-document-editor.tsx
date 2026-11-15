import { useMemo, useState } from "react";
import { Download, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { OFFICE, formatKES } from "@/lib/brand";
import {
  calculateCommercialTotals,
  createCommercialDocument,
  formatCommercialDate,
  type CommercialDocument,
  type CommercialLine,
} from "@/lib/commercial-documents";
import logo from "@/assets/centerbolt-logo-c.png";

type Kind = "quotation" | "invoice";

const fieldClass = "min-w-0 space-y-1.5";

function companyLogoData(): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 320 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) return reject(new Error("Could not prepare the logo"));
      context.drawImage(image, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => reject(new Error("Could not load the company logo"));
    image.src = logo;
  });
}

function cleanFilePart(value: string) {
  return value.trim().replace(/[^\w-]+/g, "_").slice(0, 60) || "document";
}

async function downloadCommercialPdf(kind: Kind, data: CommercialDocument) {
  const [{ jsPDF }, imageData] = await Promise.all([import("jspdf"), companyLogoData()]);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const width = 210;
  const margin = 15;
  const contentWidth = width - margin * 2;
  const right = width - margin;
  const colors = {
    ink: [25, 31, 44] as [number, number, number],
    muted: [92, 104, 121] as [number, number, number],
    orange: [226, 88, 34] as [number, number, number],
    pale: [246, 247, 249] as [number, number, number],
    line: [222, 226, 232] as [number, number, number],
  };
  const totals = calculateCommercialTotals(data.lines, data.vatRate, data.discount);
  const title = kind === "quotation" ? "OFFICIAL QUOTATION" : "TAX INVOICE";
  const badgeColor: [number, number, number] = kind === "quotation" ? [41, 97, 194] : [28, 128, 77];
  let y = 20;

  const pageHeader = () => {
    doc.addImage(imageData, "PNG", margin, 10, 20, 20);
    doc.setFont("helvetica", "bold").setFontSize(18).setTextColor(...colors.ink).text(OFFICE.name.toUpperCase(), margin + 25, 17);
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(...colors.muted);
    doc.text(OFFICE.address, margin + 25, 23);
    doc.text(`${OFFICE.poBox} · ${OFFICE.email} · ${OFFICE.phone}`, margin + 25, 28);
    doc.setDrawColor(...colors.line).setLineWidth(0.5).line(margin, 35, right, 35);
    doc.setFillColor(...badgeColor).roundedRect(right - 48, 10, 48, 8, 1, 1, "F");
    doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(255).text(title, right - 24, 15.4, { align: "center" });
    doc.setTextColor(...colors.ink).setFontSize(12).text(`#${data.number}`, right, 24, { align: "right" });
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(...colors.muted);
    doc.text(`${kind === "invoice" ? "Issue date" : "Date"}: ${formatCommercialDate(data.issueDate)}`, right, 30, { align: "right" });
  };
  const tableHeader = (top: number) => {
    doc.setFillColor(...colors.ink).rect(margin, top, contentWidth, 9, "F");
    doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(255);
    doc.text("#", margin + 4, top + 5.8);
    doc.text(kind === "quotation" ? "ITEM DESCRIPTION" : "ITEM & SERVICES RENDERED", margin + 12, top + 5.8);
    doc.text("QTY", 130, top + 5.8, { align: "right" });
    doc.text(kind === "quotation" ? "UNIT PRICE" : "RATE (KES)", 163, top + 5.8, { align: "right" });
    doc.text(kind === "quotation" ? "TOTAL (KES)" : "AMOUNT (KES)", right - 3, top + 5.8, { align: "right" });
  };

  pageHeader();
  y = 41;
  const summaryHeight = 37;
  doc.setFillColor(...colors.pale).setDrawColor(...colors.line).roundedRect(margin, y, contentWidth, summaryHeight, 2, 2, "FD");
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...colors.muted);
  doc.text(kind === "quotation" ? "PREPARED FOR:" : "BILLED TO:", margin + 5, y + 7);
  doc.text(kind === "quotation" ? "QUOTATION OVERVIEW:" : "PAYMENT INFO:", 110, y + 7);
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(...colors.ink);
  doc.setFont("helvetica", "bold").text(data.clientName || "Client name", margin + 5, y + 14);
  doc.setFont("helvetica", "normal");
  let clientY = y + 19;
  [data.clientAttention, data.clientAddress, data.clientEmail, ...(kind === "invoice" && data.clientPin ? [`PIN: ${data.clientPin}`] : [])]
    .filter(Boolean).forEach((line) => { doc.text(doc.splitTextToSize(line, 78), margin + 5, clientY); clientY += 4.2; });
  const overview: [string, string][] = kind === "quotation"
    ? [["Valid Until:", `${formatCommercialDate(data.validUntil)}`], ["Prepared By:", data.preparedBy], ["Project Ref:", data.projectRef]]
    : [["Payment Due:", formatCommercialDate(data.dueDate)], ["Status:", data.paymentStatus], ["PO Ref:", data.poRef]];
  overview.forEach(([label, value], index) => {
    const oy = y + 14 + index * 6;
    doc.setFont("helvetica", "bold").text(label, 110, oy);
    doc.setFont("helvetica", "normal").text(doc.splitTextToSize(value || "—", 73), 135, oy);
  });

  y += summaryHeight + 8;
  tableHeader(y);
  y += 9;
  doc.setFont("helvetica", "normal").setFontSize(8.5);
  data.lines.forEach((line, index) => {
    const descriptionLines = doc.splitTextToSize(line.description || "Item description", 95) as string[];
    const detailLines = line.details.trim() ? doc.splitTextToSize(line.details, 95) as string[] : [];
    const rowHeight = Math.max(13, 5 + descriptionLines.length * 4 + detailLines.length * 3.8);
    if (y + rowHeight > 268) {
      doc.addPage(); pageHeader(); y = 42; tableHeader(y); y += 9;
    }
    if (index % 2 === 1) doc.setFillColor(...colors.pale).rect(margin, y, contentWidth, rowHeight, "F");
    doc.setDrawColor(...colors.line).setLineWidth(0.2).line(margin, y + rowHeight, right, y + rowHeight);
    doc.setTextColor(...colors.ink);
    doc.text(String(index + 1), margin + 4, y + 5);
    doc.setFont("helvetica", "bold").text(descriptionLines, margin + 12, y + 5);
    doc.setFont("helvetica", "normal");
    detailLines.forEach((lineText, detailIndex) => {
      doc.setTextColor(...colors.muted).text(lineText, margin + 12, y + 5 + descriptionLines.length * 4 + detailIndex * 3.8);
    });
    doc.setTextColor(...colors.ink);
    const qtyText = String(line.quantity);
    doc.text(qtyText, 130, y + 5, { align: "right" });
    doc.text(formatKES(line.unitPrice), 163, y + 5, { align: "right" });
    doc.setFont("helvetica", "bold").text(formatKES(totals.lineTotals[index] ?? 0), right - 3, y + 5, { align: "right" });
    doc.setFont("helvetica", "normal");
    y += rowHeight;
  });

  y += 7;
  if (y > 250) { doc.addPage(); pageHeader(); y = 43; }
  const extraText = kind === "quotation" ? data.terms : data.paymentInstructions;
  const extraTitle = kind === "quotation" ? "TERMS & CONDITIONS:" : "PAYMENT INSTRUCTIONS:";
  const extraLines: string[] = [];
  extraText.split("\n").forEach((line) => {
    const wrapped = doc.splitTextToSize(line.trim() ? `• ${line}` : "", 90) as string[];
    extraLines.push(...wrapped);
  });
  const boxHeight = Math.max(29, 11 + extraLines.filter(Boolean).length * 4.2);
  doc.setFillColor(...colors.pale).roundedRect(margin, y, 95, boxHeight, 2, 2, "F");
  doc.setFillColor(...colors.orange).rect(margin, y, 1.2, boxHeight, "F");
  doc.setFont("helvetica", "bold").setFontSize(8.5).setTextColor(...colors.muted).text(extraTitle, margin + 5, y + 7);
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...colors.muted);
  let extraY = y + 13;
  extraLines.filter(Boolean).forEach((line) => {
    if (extraY < y + boxHeight - 3) { doc.text(line, margin + 5, extraY); extraY += 4.2; }
  });

  const totalsX = 120;
  const moneyRow = (label: string, value: number, rowY: number, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(bold ? 10 : 9).setTextColor(...colors.ink);
    doc.text(label, totalsX, rowY);
    doc.text(formatKES(value), right - 3, rowY, { align: "right" });
  };
  let totalY = y + 7;
  moneyRow("Subtotal:", totals.subtotal, totalY); totalY += 7;
  moneyRow(`VAT (${data.vatRate}%):`, totals.vat, totalY); totalY += 7;
  moneyRow("Discount:", -totals.discount, totalY); totalY += 3;
  doc.setDrawColor(...colors.ink).setLineWidth(0.8).line(totalsX, totalY, right, totalY); totalY += 7;
  moneyRow(kind === "invoice" ? "Amount Due:" : "Total:", totals.total, totalY, true);
  y += Math.max(boxHeight, totalY - y) + 9;

  if (kind === "quotation") {
    if (y > 258) { doc.addPage(); pageHeader(); y = 45; }
    const authHeight = 23;
    doc.setDrawColor(...colors.line).setLineDashPattern([1.5, 1.5], 0).roundedRect(margin, y, contentWidth, authHeight, 2, 2, "S");
    doc.setLineDashPattern([], 0);
    doc.setFont("helvetica", "bold").setFontSize(8.5).setTextColor(...colors.muted).text("ACCEPTANCE & AUTHORIZATION", margin + 5, y + 6);
    doc.setFont("helvetica", "normal").setFontSize(8).text("To accept this quotation, please sign below or confirm via formal purchase order.", margin + 5, y + 11);
    doc.setDrawColor(...colors.line).line(margin + 5, y + 14, right - 5, y + 14);
    doc.setFont("helvetica", "bold").text("Client Signature: __________________________", margin + 5, y + 20);
    doc.text("Date: ______________", right - 5, y + 20, { align: "right" });
  } else {
    if (y > 258) { doc.addPage(); pageHeader(); y = 45; }
    const remittanceHeight = 26;
    doc.setDrawColor(...colors.line).setLineDashPattern([1.5, 1.5], 0).roundedRect(margin, y, contentWidth, remittanceHeight, 2, 2, "S");
    doc.setLineDashPattern([], 0);
    doc.setFont("helvetica", "bold").setFontSize(8.5).setTextColor(...colors.muted).text("REMITTANCE DETAILS", margin + 5, y + 7);
    const columns = [margin + 5, margin + 66, margin + 128];
    const remittance: [string, string][] = [["Bank Name:", data.bankName], ["Account Name:", data.accountName], ["Paybill / Account No:", data.paybillAccount]];
    remittance.forEach(([label, value], index) => {
      const x = columns[index] ?? margin + 5;
      doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(...colors.ink).text(label, x, y + 14);
      doc.setFont("helvetica", "normal").setTextColor(...colors.muted).text(doc.splitTextToSize(value || "—", 56), x, y + 20);
    });
  }

  const filename = `${kind === "quotation" ? "Centerbolt-Quotation" : "Centerbolt-Invoice"}-${cleanFilePart(data.number)}.pdf`;
  doc.save(filename);
}

export function CommercialDocumentEditor({ kind }: { kind: Kind }) {
  const [document, setDocument] = useState(() => createCommercialDocument(kind));
  const [busy, setBusy] = useState(false);
  const totals = useMemo(() => calculateCommercialTotals(document.lines, document.vatRate, document.discount), [document]);
  const isQuote = kind === "quotation";
  const label = isQuote ? "Quotation" : "Invoice";

  const update = <K extends keyof CommercialDocument>(key: K, value: CommercialDocument[K]) => {
    setDocument((current) => ({ ...current, [key]: value }));
  };
  const updateLine = (id: string, key: keyof Omit<CommercialLine, "id">, value: string | number) => {
    setDocument((current) => ({
      ...current,
      lines: current.lines.map((line) => line.id === id ? { ...line, [key]: value } : line),
    }));
  };
  const addLine = () => setDocument((current) => ({
    ...current,
    lines: [...current.lines, { id: crypto.randomUUID(), description: "", details: "", quantity: 1, unitPrice: 0 }],
  }));
  const removeLine = (id: string) => setDocument((current) => ({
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

  const reset = () => setDocument(createCommercialDocument(kind));
  const input = (key: keyof CommercialDocument, title: string, type = "text", className = "") => (
    <div className={`${fieldClass} ${className}`}>
      <Label htmlFor={`${kind}-${key}`} className="text-xs">{title}</Label>
      <Input id={`${kind}-${key}`} type={type} value={String(document[key])} onChange={(event) => update(key, (type === "number" ? Number(event.target.value) : event.target.value) as CommercialDocument[typeof key])} />
    </div>
  );
  const area = (key: keyof CommercialDocument, title: string, rows = 3) => (
    <div className={fieldClass}>
      <Label htmlFor={`${kind}-${key}`} className="text-xs">{title}</Label>
      <Textarea id={`${kind}-${key}`} rows={rows} value={String(document[key])} onChange={(event) => update(key, event.target.value as CommercialDocument[typeof key])} />
    </div>
  );

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.95fr)]">
      <div className="min-w-0 space-y-7">
        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="eyebrow mb-2">Document details</legend>
          {input("number", `${label} number`)}{input("issueDate", isQuote ? "Date issued" : "Issue date", "date")}
          {isQuote ? input("validUntil", "Valid until", "date") : input("dueDate", "Payment due", "date")}
          {isQuote ? input("preparedBy", "Prepared by") : input("paymentStatus", "Payment status")}
          {isQuote ? input("projectRef", "Project reference") : input("poRef", "Purchase order reference")}
        </fieldset>

        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="eyebrow mb-2">{isQuote ? "Prepared for" : "Billed to"}</legend>
          {input("clientName", "Client / organisation")}{input("clientAttention", "Attention / department")}
          {input("clientEmail", "Client email", "email")}{input("clientPin", "Client PIN")}
          {area("clientAddress", "Address", 2)}
        </fieldset>

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div><p className="eyebrow">Line items</p><p className="text-xs text-muted-foreground">Amounts in Kenyan shillings</p></div>
            <Button type="button" variant="outline" size="sm" onClick={addLine}><Plus /> Add item</Button>
          </div>
          <div className="space-y-3">
            {document.lines.map((line, index) => (
              <div key={line.id} className="border border-border p-3 sm:p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-sm">Item {index + 1}</p>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Remove item ${index + 1}`} disabled={document.lines.length === 1} onClick={() => removeLine(line.id)}><Trash2 className="size-4" /></Button>
                </div>
                <Input aria-label={`Item ${index + 1} description`} placeholder="Service or product" value={line.description} onChange={(event) => updateLine(line.id, "description", event.target.value)} />
                <Textarea aria-label={`Item ${index + 1} details`} placeholder="Scope, milestone or service details" rows={2} value={line.details} onChange={(event) => updateLine(line.id, "details", event.target.value)} />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className={fieldClass}><Label className="text-xs" htmlFor={`${kind}-${line.id}-qty`}>Quantity</Label><Input id={`${kind}-${line.id}-qty`} type="number" min="0" step="any" value={line.quantity} onChange={(event) => updateLine(line.id, "quantity", Number(event.target.value))} /></div>
                  <div className={fieldClass}><Label className="text-xs" htmlFor={`${kind}-${line.id}-price`}>Unit price (KES)</Label><Input id={`${kind}-${line.id}-price`} type="number" min="0" step="any" value={line.unitPrice} onChange={(event) => updateLine(line.id, "unitPrice", Number(event.target.value))} /></div>
                  <div className="col-span-2 sm:col-span-1 flex flex-col justify-end pb-2"><span className="text-xs text-muted-foreground">Line total</span><span className="font-mono font-semibold">{formatKES(totals.lineTotals[index] ?? 0)}</span></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="eyebrow mb-2">Pricing & terms</legend>
          {input("vatRate", "VAT (%)", "number")}{input("discount", "Discount (KES)", "number")}
          {isQuote ? area("terms", "Terms & conditions", 5) : area("paymentInstructions", "Payment instructions", 4)}
        </fieldset>

        {!isQuote && <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="eyebrow mb-2">Remittance details</legend>
          {input("bankName", "Bank name")}{input("accountName", "Account name")}{input("paybillAccount", "Paybill / account number", "text", "sm:col-span-2")}
        </fieldset>}

        <div className="flex flex-wrap gap-2">
          <Button onClick={download} disabled={busy}><Download /> Download {label} PDF</Button>
          <Button variant="ghost" onClick={reset}><RotateCcw /> New {label.toLowerCase()}</Button>
        </div>
      </div>

      <div className="min-w-0 xl:sticky xl:top-24">
        <p className="eyebrow mb-2">Live preview · {label}</p>
        <div className="floating-card overflow-hidden border border-border bg-card text-card-foreground">
          <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-border p-4 sm:p-6">
            <div className="flex min-w-0 items-center gap-3">
              <img src={logo} alt="Centerbolt logo" className="size-12 shrink-0 object-contain" />
              <div className="min-w-0"><p className="font-display font-bold leading-tight">{OFFICE.name}</p><p className="mt-1 text-xs text-muted-foreground">{OFFICE.address}</p><p className="text-xs text-muted-foreground">{OFFICE.email} · {OFFICE.phone}</p></div>
            </div>
            <div className="text-right"><span className="inline-block border border-primary/30 px-2 py-1 text-[10px] font-bold text-primary">{isQuote ? "OFFICIAL QUOTATION" : "TAX INVOICE"}</span><p className="mt-2 break-all font-mono text-sm font-semibold">#{document.number || "—"}</p><p className="text-xs text-muted-foreground">{formatCommercialDate(document.issueDate)}</p></div>
          </div>

          <div className="grid gap-4 border-b border-border bg-muted/40 p-4 sm:grid-cols-2 sm:p-5">
            <div className="space-y-1"><p className="text-[10px] font-bold uppercase text-muted-foreground">{isQuote ? "Prepared for" : "Billed to"}</p><p className="font-semibold">{document.clientName || "Client / organisation"}</p>{document.clientAttention && <p className="text-sm">{document.clientAttention}</p>}{document.clientAddress && <p className="whitespace-pre-line text-sm">{document.clientAddress}</p>}{document.clientEmail && <p className="text-sm">{document.clientEmail}</p>}{!isQuote && document.clientPin && <p className="text-sm">PIN: {document.clientPin}</p>}</div>
            <div className="space-y-1"><p className="text-[10px] font-bold uppercase text-muted-foreground">{isQuote ? "Quotation overview" : "Payment info"}</p>{isQuote ? <><p className="text-sm"><strong>Valid until:</strong> {formatCommercialDate(document.validUntil)}</p><p className="text-sm"><strong>Prepared by:</strong> {document.preparedBy || "—"}</p><p className="text-sm"><strong>Project ref:</strong> {document.projectRef || "—"}</p></> : <><p className="text-sm"><strong>Payment due:</strong> {formatCommercialDate(document.dueDate)}</p><p className="text-sm"><strong>Status:</strong> <span className="text-primary">{document.paymentStatus}</span></p><p className="text-sm"><strong>PO ref:</strong> {document.poRef || "—"}</p></>}</div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[490px] text-left text-xs">
              <thead className="bg-inverse text-inverse-foreground"><tr><th className="p-3">#</th><th className="p-3">{isQuote ? "Item description" : "Item & services rendered"}</th><th className="p-3 text-right">Qty</th><th className="p-3 text-right">{isQuote ? "Unit price" : "Rate"}</th><th className="p-3 text-right">Amount (KES)</th></tr></thead>
              <tbody>{document.lines.map((line, index) => <tr key={line.id} className="border-b border-border even:bg-muted/40"><td className="p-3 align-top">{index + 1}</td><td className="p-3"><p className="font-semibold">{line.description || "Service or product"}</p>{line.details && <p className="mt-1 whitespace-pre-line text-muted-foreground">{line.details}</p>}</td><td className="p-3 text-right align-top">{line.quantity || 0}</td><td className="p-3 text-right align-top">{formatKES(line.unitPrice || 0)}</td><td className="p-3 text-right align-top font-semibold">{formatKES(totals.lineTotals[index] ?? 0)}</td></tr>)}</tbody>
            </table>
          </div>

          <div className="grid gap-5 p-4 sm:grid-cols-[1fr_auto] sm:p-5">
            <div className="border-l-2 border-primary pl-3"><p className="text-[10px] font-bold uppercase text-muted-foreground">{isQuote ? "Terms & conditions" : "Payment instructions"}</p><p className="mt-2 whitespace-pre-line text-xs text-muted-foreground">{isQuote ? document.terms : document.paymentInstructions}</p></div>
            <dl className="grid grid-cols-[auto_auto] gap-x-5 gap-y-2 text-right text-sm"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-mono">{formatKES(totals.subtotal)}</dd><dt className="text-muted-foreground">VAT ({document.vatRate}%)</dt><dd className="font-mono">{formatKES(totals.vat)}</dd><dt className="text-muted-foreground">Discount</dt><dd className="font-mono">− {formatKES(totals.discount)}</dd><dt className="border-t border-foreground pt-2 font-bold">{isQuote ? "Total" : "Amount due"}</dt><dd className="border-t border-foreground pt-2 font-mono font-bold text-primary">{formatKES(totals.total)}</dd></dl>
          </div>
          {isQuote ? <div className="m-4 border border-dashed border-border p-4 sm:m-5"><p className="text-xs font-bold uppercase text-muted-foreground">Acceptance & authorization</p><p className="mt-2 text-xs text-muted-foreground">To accept this quotation, please sign below or confirm via formal purchase order.</p><div className="mt-4 flex flex-wrap justify-between gap-4 border-t border-border pt-3 text-xs font-semibold"><span>Client signature: ___________________</span><span>Date: ______________</span></div></div> : <div className="m-4 border border-dashed border-border p-4 sm:m-5"><p className="text-xs font-bold uppercase text-muted-foreground">Remittance details</p><div className="mt-3 grid gap-3 text-xs sm:grid-cols-3"><p><strong>Bank name:</strong><br />{document.bankName || "—"}</p><p><strong>Account name:</strong><br />{document.accountName || "—"}</p><p><strong>Paybill / account no:</strong><br />{document.paybillAccount || "—"}</p></div></div>}
        </div>
      </div>
    </div>
  );
}