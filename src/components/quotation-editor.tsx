import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download, Plus, RotateCcw, Save, Trash2, Building2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { OFFICE } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import logo from "@/assets/centerbolt-logo-c.png";
import { numberToWordsKES, toDataUrl } from "@/lib/document-utils";

export type QuotationItem = {
  id: string;
  description: string;
  serialModel: string;
  qty: number;
  unitPrice: number;
};

export type Quotation = {
  company: string;
  address: string;
  poBox: string;
  phone: string;
  email: string;
  pin: string;
  documentTitle: string;
  quotationNumber: string;
  date: string;
  validUntil: string;
  clientName: string;
  attn: string;
  clientAddress: string;
  clientPhone: string;
  items: QuotationItem[];
  vatRate: number;
  discount: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branch: string;
  paybillBusinessNo: string;
  paybillAccount: string;
  terms: string;
  signatory: string;
  title: string;
};

export const DEFAULT_QUOTATION: Quotation = {
  company: "TECHSOURCE COMPUTERS LTD",
  address: "Plot 45, Moi Avenue, Nairobi, Kenya",
  poBox: "P.O. Box 45000 - 00100, Nairobi",
  phone: "+254 712 345 678",
  email: "info@techsource.co.ke",
  pin: "P051234567X",
  documentTitle: "PRICE QUOTATION",
  quotationNumber: "QT-2026-0894",
  date: "October 17, 2026",
  validUntil: "October 31, 2026",
  clientName: "Apex Logistics Ltd",
  attn: "Jane Doe",
  clientAddress: "Westlands, ACK Garden House, Nairobi",
  clientPhone: "+254 733 987 654",
  items: [
    {
      id: "1",
      description: "HP ProBook 450 G9 (Core i5, 16GB RAM, 512GB SSD)",
      serialModel: "SN: 5CD23418XX",
      qty: 2,
      unitPrice: 85000,
    },
    {
      id: "2",
      description: "Logitech Wireless Mouse M185",
      serialModel: "SN: N/A",
      qty: 2,
      unitPrice: 1500,
    },
    {
      id: "3",
      description: "OS Setup & Antivirus Installation Service",
      serialModel: "Model: Win 11 Pro",
      qty: 2,
      unitPrice: 2500,
    },
    {
      id: "4",
      description: "Hardware Diagnostic & Repair (Dell Inspiron 3511)",
      serialModel: "SN: DL890124",
      qty: 1,
      unitPrice: 4000,
    },
  ],
  vatRate: 16,
  discount: 0,
  bankName: "Equity Bank Kenya",
  accountName: "Techsource Computers Ltd",
  accountNumber: "0123456789012",
  branch: "Kenyatta Avenue, Nairobi",
  paybillBusinessNo: "522522",
  paybillAccount: "1234565",
  terms: "1. Quotation is valid for 14 days from date of issue.\n2. Payment terms: 50% deposit on order, balance upon delivery and commissioning.\n3. Delivery timeframe: 1 to 2 business days.\n4. Standard 1-year warranty on laptops and manufacturer warranty on peripherals.",
  signatory: "Sales Representative",
  title: "Commercial & Business Solutions",
};

export const CENTERBOLT_QUOTATION_PRESET: Partial<Quotation> = {
  company: "CENTERBOLT TECHNOLOGIES LIMITED",
  address: OFFICE.address,
  poBox: OFFICE.poBox,
  phone: OFFICE.phone,
  email: OFFICE.email,
  pin: "P051982736Z",
  bankName: "NCBA Bank Kenya",
  accountName: "Centerbolt Technologies Limited",
  accountNumber: "740192837401",
  branch: "Upper Hill, Nairobi",
  paybillBusinessNo: "522522",
  paybillAccount: "740192",
};

const formatMoney = (n: number) =>
  new Intl.NumberFormat("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

async function downloadQuotationPdf(q: Quotation) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 16, CW = W - 2 * M;

  const subtotal = q.items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0), 0);
  const vatAmount = (subtotal * (Number(q.vatRate) || 0)) / 100;
  const total = subtotal + vatAmount - (Number(q.discount) || 0);

  // Top Accent Bar
  doc.setFillColor(14, 116, 144);
  doc.rect(0, 0, W, 5, "F");

  // Logo & Company Info
  try {
    const logoData = await toDataUrl(logo);
    doc.addImage(logoData, "PNG", M, 12, 16, 16);
  } catch (err) {
    void err;
  }

  const compX = M + 20;
  doc.setFont("helvetica", "bold").setFontSize(15).setTextColor(15, 23, 42);
  doc.text(q.company, compX, 17);

  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(80, 80, 80);
  doc.text([q.address, q.poBox].filter(Boolean).join(" | "), compX, 22);
  doc.text([q.phone && `Tel: ${q.phone}`, q.email && `Email: ${q.email}`, q.pin && `PIN: ${q.pin}`].filter(Boolean).join(" | "), compX, 26.5);

  // Right side: Document Title & Numbers
  doc.setFont("helvetica", "bold").setFontSize(18).setTextColor(14, 116, 144);
  doc.text(q.documentTitle || "PRICE QUOTATION", W - M, 18, { align: "right" });

  doc.setFontSize(8.5).setTextColor(70, 70, 70);
  doc.setFont("helvetica", "bold").text("QUOTE #:", W - M - 38, 24);
  doc.setFont("helvetica", "normal").text(q.quotationNumber, W - M, 24, { align: "right" });

  doc.setFont("helvetica", "bold").text("DATE:", W - M - 38, 28.5);
  doc.setFont("helvetica", "normal").text(q.date, W - M, 28.5, { align: "right" });

  doc.setFont("helvetica", "bold").text("VALID UNTIL:", W - M - 38, 33);
  doc.setFont("helvetica", "normal").text(q.validUntil, W - M, 33, { align: "right" });

  // Divider
  doc.setDrawColor(226, 232, 240).setLineWidth(0.4).line(M, 38, W - M, 38);

  // PREPARED FOR Box
  let y = 43;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(M, y, CW / 2 - 2, 24, 1.5, 1.5, "F");
  doc.setDrawColor(226, 232, 240).roundedRect(M, y, CW / 2 - 2, 24, 1.5, 1.5, "D");

  doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(14, 116, 144).text("PREPARED FOR:", M + 4, y + 5);
  doc.setFont("helvetica", "bold").setFontSize(9.5).setTextColor(15, 23, 42).text(q.clientName, M + 4, y + 10);
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(71, 85, 105);
  if (q.attn) doc.text(`Attn: ${q.attn}`, M + 4, y + 14.5);
  if (q.clientAddress) doc.text(q.clientAddress, M + 4, y + 18.5);
  if (q.clientPhone) doc.text(`Phone: ${q.clientPhone}`, M + 4, y + 22.5);

  // Table Section Header
  y = 72;
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(15, 23, 42);
  doc.text("Computer & Service Details (Estimate)", M, y - 2);

  // Table Header
  const colDesc = M + 4;
  const colModel = M + 75;
  const colQty = M + 115;
  const colUnit = W - M - 32;
  const colTotal = W - M - 4;

  doc.setFillColor(14, 116, 144);
  doc.rect(M, y, CW, 7.5, "F");

  doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(255, 255, 255);
  doc.text("Item / Description", colDesc, y + 5);
  doc.text("Serial / Model #", colModel, y + 5);
  doc.text("Qty", colQty, y + 5, { align: "center" });
  doc.text("Unit Price (KES)", colUnit, y + 5, { align: "right" });
  doc.text("Total (KES)", colTotal, y + 5, { align: "right" });

  y += 7.5;
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(30, 41, 59);

  q.items.forEach((item, idx) => {
    const itemTotal = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
    const descLines = doc.splitTextToSize(item.description, 68) as string[];
    const rowH = Math.max(7, descLines.length * 4.2 + 3);

    if (y + rowH > 240) {
      doc.addPage();
      y = 20;
    }

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(M, y, CW, rowH, "F");
    }
    doc.setDrawColor(226, 232, 240).line(M, y + rowH, W - M, y + rowH);

    doc.text(descLines, colDesc, y + 4.5);
    doc.text(item.serialModel || "—", colModel, y + 4.5);
    doc.text(String(item.qty), colQty, y + 4.5, { align: "center" });
    doc.text(formatMoney(Number(item.unitPrice) || 0), colUnit, y + 4.5, { align: "right" });
    doc.setFont("helvetica", "bold").text(formatMoney(itemTotal), colTotal, y + 4.5, { align: "right" });
    doc.setFont("helvetica", "normal");

    y += rowH;
  });

  // Summary Totals Box
  y += 3;
  const totW = 75;
  const totX = W - M - totW;

  const row = (label: string, val: string, bold = false, fill = false) => {
    if (fill) {
      doc.setFillColor(14, 116, 144);
      doc.rect(totX, y, totW, 8, "F");
      doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(255, 255, 255);
    } else {
      doc.setFillColor(248, 250, 252);
      doc.rect(totX, y, totW, 6, "F");
      doc.setFont(bold ? "helvetica" : "helvetica", bold ? "bold" : "normal").setFontSize(8).setTextColor(15, 23, 42);
    }
    doc.setDrawColor(226, 232, 240).rect(totX, y, totW, fill ? 8 : 6);
    doc.text(label, totX + 3, y + (fill ? 5.5 : 4.5));
    doc.text(val, W - M - 3, y + (fill ? 5.5 : 4.5), { align: "right" });
    y += fill ? 8 : 6;
  };

  row("Subtotal:", `KES ${formatMoney(subtotal)}`);
  if (q.vatRate > 0) {
    row(`VAT (${q.vatRate}%):`, `KES ${formatMoney(vatAmount)}`);
  }
  if (q.discount > 0) {
    row("Discount:", `- KES ${formatMoney(q.discount)}`);
  }
  row("TOTAL AMOUNT DUE:", `KES ${formatMoney(total)}`, true, true);

  // Amount In Words
  y += 4;
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(70, 70, 70);
  doc.text(`Total Amount in Words: ${numberToWordsKES(total)}`, M, y);

  // Payment & Bank Details
  y += 6;
  doc.setDrawColor(226, 232, 240).setFillColor(250, 250, 250);
  doc.roundedRect(M, y, CW, 25, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold").setFontSize(8.5).setTextColor(15, 23, 42);
  doc.text("Payment Information", M + 4, y + 5.5);

  doc.setFontSize(8).setFont("helvetica", "normal").setTextColor(51, 65, 85);
  doc.text(`Bank Name: ${q.bankName}`, M + 4, y + 11);
  doc.text(`Account Name: ${q.accountName}`, M + 4, y + 16);
  doc.text(`Account Number: ${q.accountNumber}`, M + 4, y + 21);

  doc.text(`Branch: ${q.branch}`, W / 2 + 5, y + 11);
  doc.setFont("helvetica", "bold").text(`M-Pesa Paybill:`, W / 2 + 5, y + 16);
  doc.setFont("helvetica", "normal").text(`Business No: ${q.paybillBusinessNo} | Account: ${q.paybillAccount}`, W / 2 + 5, y + 21);

  // Terms & Conditions
  y += 29;
  if (q.terms) {
    doc.setFont("helvetica", "bold").setFontSize(7.5).setTextColor(100, 116, 139).text("Terms & Conditions:", M, y);
    y += 3.5;
    doc.setFont("helvetica", "normal").setFontSize(7).setTextColor(100, 100, 100);
    for (const line of q.terms.split("\n")) {
      if (!line.trim()) continue;
      doc.text(line, M, y);
      y += 3.5;
    }
  }

  // Signatures
  const footY = Math.max(y + 3, 256);
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(71, 85, 105);
  doc.text("Prepared By: _______________________", M, footY + 8);
  doc.text(`${q.signatory} (${q.title})`, M, footY + 14);

  // Client Acceptance
  doc.text("Client Acceptance & Signature: _______________________", W / 2 + 5, footY + 8);
  doc.text("Date: ________________________", W / 2 + 5, footY + 14);

  doc.save(`Quotation-${(q.quotationNumber || "QT").replace(/[^\w-]+/g, "_")}.pdf`);
}

export function QuotationEditor() {
  const [q, setQ] = useState<Quotation>(() => {
    try {
      const saved = localStorage.getItem("centerbolt_quotation");
      if (saved) return JSON.parse(saved);
    } catch (err) {
      void err;
    }
    return DEFAULT_QUOTATION;
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from("letterhead_settings")
      .select("data")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        const payload = data?.data as { quotation?: Quotation } | undefined;
        if (payload?.quotation) {
          setQ(payload.quotation);
        }
      });
  }, []);

  const subtotal = q.items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0), 0);
  const vatAmount = (subtotal * (Number(q.vatRate) || 0)) / 100;
  const total = subtotal + vatAmount - (Number(q.discount) || 0);

  const f = (k: keyof Quotation) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setQ({ ...q, [k]: e.target.value });
  };

  const updateItem = (id: string, key: keyof QuotationItem, val: string | number) => {
    setQ((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, [key]: val } : it)),
    }));
  };

  const addItem = () => {
    setQ((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: String(Date.now()),
          description: "Hardware Item or Service",
          serialModel: "SN: N/A",
          qty: 1,
          unitPrice: 5000,
        },
      ],
    }));
  };

  const removeItem = (id: string) => {
    setQ((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id),
    }));
  };

  const save = async () => {
    setBusy(true);
    try {
      localStorage.setItem("centerbolt_quotation", JSON.stringify(q));
      const { data } = await supabase.from("letterhead_settings").select("data").eq("id", 1).maybeSingle();
      const existing = (data?.data ?? {}) as Record<string, unknown>;
      await supabase.from("letterhead_settings").upsert({
        id: 1,
        data: { ...existing, quotation: q },
        updated_at: new Date().toISOString(),
      });
      toast.success("Quotation settings saved as default");
    } catch {
      toast.success("Quotation saved locally");
    }
    setBusy(false);
  };

  const download = async () => {
    setBusy(true);
    try {
      await downloadQuotationPdf(q);
      toast.success("Quotation PDF downloaded");
    } catch (err) {
      console.error(err);
      toast.error("Could not generate PDF");
    }
    setBusy(false);
  };

  const applyCenterbolt = () => {
    setQ((prev) => ({
      ...prev,
      ...CENTERBOLT_QUOTATION_PRESET,
      quotationNumber: `CBT-QT-${new Date().getFullYear()}-0301`,
    }));
    toast.info("Applied Centerbolt branding");
  };

  return (
    <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8">
      {/* Form Controls */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Quotation Configuration</p>
          <Button variant="outline" size="sm" onClick={applyCenterbolt}>
            <Building2 className="size-4" /> Use Centerbolt Info
          </Button>
        </div>

        <fieldset className="grid sm:grid-cols-2 gap-3 p-4 rounded-lg border border-border bg-card/40">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Company Header
          </legend>
          <div className="sm:col-span-2">
            <Label className="text-xs">Company Name</Label>
            <Input value={q.company} onChange={f("company")} />
          </div>
          <div>
            <Label className="text-xs">Physical Address</Label>
            <Input value={q.address} onChange={f("address")} />
          </div>
          <div>
            <Label className="text-xs">P.O. Box</Label>
            <Input value={q.poBox} onChange={f("poBox")} />
          </div>
          <div>
            <Label className="text-xs">Tel</Label>
            <Input value={q.phone} onChange={f("phone")} />
          </div>
          <div>
            <Label className="text-xs">Email</Label>
            <Input value={q.email} onChange={f("email")} />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs">KRA PIN</Label>
            <Input value={q.pin} onChange={f("pin")} />
          </div>
        </fieldset>

        <fieldset className="grid sm:grid-cols-2 gap-3 p-4 rounded-lg border border-border bg-card/40">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Quotation Details & Client
          </legend>
          <div>
            <Label className="text-xs">Quote Number</Label>
            <Input value={q.quotationNumber} onChange={f("quotationNumber")} />
          </div>
          <div>
            <Label className="text-xs">Document Title</Label>
            <Input value={q.documentTitle} onChange={f("documentTitle")} />
          </div>
          <div>
            <Label className="text-xs">Quotation Date</Label>
            <Input value={q.date} onChange={f("date")} />
          </div>
          <div>
            <Label className="text-xs">Valid Until</Label>
            <Input value={q.validUntil} onChange={f("validUntil")} />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs">Client Name</Label>
            <Input value={q.clientName} onChange={f("clientName")} />
          </div>
          <div>
            <Label className="text-xs">Attn</Label>
            <Input value={q.attn} onChange={f("attn")} />
          </div>
          <div>
            <Label className="text-xs">Client Phone</Label>
            <Input value={q.clientPhone} onChange={f("clientPhone")} />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs">Client Address</Label>
            <Input value={q.clientAddress} onChange={f("clientAddress")} />
          </div>
        </fieldset>

        {/* Line Items */}
        <fieldset className="space-y-3 p-4 rounded-lg border border-border bg-card/40">
          <div className="flex items-center justify-between">
            <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
              Computer & Service Details (Estimate)
            </legend>
            <Button size="sm" variant="secondary" onClick={addItem}>
              <Plus className="size-3.5" /> Add Item
            </Button>
          </div>

          <div className="space-y-2">
            {q.items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_120px_50px_90px_32px] gap-2 items-center bg-background p-2 rounded border border-border/60"
              >
                <div>
                  <Label className="text-[10px] text-muted-foreground">Item / Description</Label>
                  <Input
                    className="h-8 text-xs"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, "description", e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-[10px] text-muted-foreground">Serial / Model #</Label>
                  <Input
                    className="h-8 text-xs"
                    value={item.serialModel}
                    onChange={(e) => updateItem(item.id, "serialModel", e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-[10px] text-muted-foreground">Qty</Label>
                  <Input
                    type="number"
                    min="1"
                    className="h-8 text-xs font-mono"
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, "qty", parseInt(e.target.value) || 1)}
                  />
                </div>
                <div>
                  <Label className="text-[10px] text-muted-foreground">Unit Price</Label>
                  <Input
                    type="number"
                    step="0.01"
                    className="h-8 text-xs font-mono"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div className="pt-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 text-destructive hover:text-destructive"
                    disabled={q.items.length <= 1}
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-3 pt-3 border-t border-border">
            <div>
              <Label className="text-xs">VAT Rate (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={q.vatRate}
                onChange={(e) => setQ({ ...q, vatRate: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label className="text-xs">Discount (KES)</Label>
              <Input
                type="number"
                min="0"
                value={q.discount}
                onChange={(e) => setQ({ ...q, discount: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div className="flex flex-col justify-end text-right font-mono">
              <span className="text-xs text-muted-foreground">Total Estimate:</span>
              <span className="font-bold text-lg text-primary">KES {formatMoney(total)}</span>
            </div>
          </div>
        </fieldset>

        <fieldset className="grid sm:grid-cols-2 gap-3 p-4 rounded-lg border border-border bg-card/40">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Payment & Validity Information
          </legend>
          <div>
            <Label className="text-xs">Bank Name</Label>
            <Input value={q.bankName} onChange={f("bankName")} />
          </div>
          <div>
            <Label className="text-xs">Account Name</Label>
            <Input value={q.accountName} onChange={f("accountName")} />
          </div>
          <div>
            <Label className="text-xs">Account Number</Label>
            <Input value={q.accountNumber} onChange={f("accountNumber")} />
          </div>
          <div>
            <Label className="text-xs">Branch</Label>
            <Input value={q.branch} onChange={f("branch")} />
          </div>
          <div>
            <Label className="text-xs">M-Pesa Paybill Business No</Label>
            <Input value={q.paybillBusinessNo} onChange={f("paybillBusinessNo")} />
          </div>
          <div>
            <Label className="text-xs">Paybill Account</Label>
            <Input value={q.paybillAccount} onChange={f("paybillAccount")} />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs">Terms & Conditions</Label>
            <Textarea value={q.terms} onChange={f("terms")} rows={3} />
          </div>
          <div>
            <Label className="text-xs">Signatory Name</Label>
            <Input value={q.signatory} onChange={f("signatory")} />
          </div>
          <div>
            <Label className="text-xs">Signatory Title</Label>
            <Input value={q.title} onChange={f("title")} />
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-2 pt-2">
          <Button onClick={download} disabled={busy}>
            <Download className="size-4" /> Download Quotation PDF
          </Button>
          <Button variant="outline" onClick={save} disabled={busy}>
            <Save className="size-4" /> Save as default
          </Button>
          <Button variant="ghost" onClick={() => setQ(DEFAULT_QUOTATION)}>
            <RotateCcw className="size-4" /> Reset
          </Button>
        </div>
      </div>

      {/* Live Preview Paper Card */}
      <div className="lg:sticky lg:top-24 self-start space-y-2">
        <p className="eyebrow">Price Quotation Preview</p>
        <div className="aspect-[210/297] bg-card text-card-foreground border border-border rounded-lg shadow-xl overflow-y-auto p-6 sm:p-8 text-[11px] leading-tight space-y-4 font-sans select-none">
          {/* Top Bar / Header */}
          <div className="flex justify-between items-start border-b pb-4 border-border">
            <div className="flex items-start gap-3">
              <img src={logo} alt="Logo" className="size-11 object-contain shrink-0" />
              <div>
                <h2 className="font-extrabold text-sm sm:text-base tracking-tight uppercase text-foreground">
                  {q.company}
                </h2>
                <p className="text-[9px] text-muted-foreground mt-0.5">{q.address}</p>
                <p className="text-[9px] text-muted-foreground">{q.poBox}</p>
                <p className="text-[9px] text-muted-foreground">
                  {[q.phone && `Tel: ${q.phone}`, q.email && `Email: ${q.email}`, q.pin && `PIN: ${q.pin}`]
                    .filter(Boolean)
                    .join(" | ")}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block bg-primary/20 text-primary border border-primary/30 font-black px-2.5 py-0.5 rounded text-[11px] tracking-wider uppercase">
                {q.documentTitle}
              </span>
              <p className="text-[10px] font-mono mt-1.5 font-bold">#{q.quotationNumber}</p>
              <p className="text-[9px] text-muted-foreground mt-0.5">Date: {q.date}</p>
              <p className="text-[9px] text-muted-foreground">Valid Until: {q.validUntil}</p>
            </div>
          </div>

          {/* Prepared For */}
          <div className="bg-muted/40 p-2.5 rounded border border-border/80 text-[10px] space-y-0.5 max-w-[280px]">
            <p className="font-bold text-[9px] text-muted-foreground uppercase tracking-wider">PREPARED FOR:</p>
            <p className="font-bold text-foreground">{q.clientName}</p>
            {q.attn && <p className="text-muted-foreground">Attn: {q.attn}</p>}
            {q.clientAddress && <p className="text-muted-foreground">{q.clientAddress}</p>}
            {q.clientPhone && <p className="text-muted-foreground">Phone: {q.clientPhone}</p>}
          </div>

          {/* Items Table */}
          <div className="border border-border rounded overflow-hidden">
            <table className="w-full text-left border-collapse text-[10px]">
              <thead className="bg-muted font-bold text-foreground border-b border-border">
                <tr>
                  <th className="p-1.5">Item / Description</th>
                  <th className="p-1.5 w-24">Serial / Model #</th>
                  <th className="p-1.5 text-center w-10">Qty</th>
                  <th className="p-1.5 text-right w-20">Unit Price</th>
                  <th className="p-1.5 text-right w-20">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {q.items.map((item, idx) => {
                  const itemTotal = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                  return (
                    <tr key={item.id} className={idx % 2 === 1 ? "bg-muted/20" : ""}>
                      <td className="p-1.5 font-medium">{item.description}</td>
                      <td className="p-1.5 text-[9px] text-muted-foreground">{item.serialModel || "—"}</td>
                      <td className="p-1.5 text-center font-mono">{item.qty}</td>
                      <td className="p-1.5 text-right font-mono">{formatMoney(Number(item.unitPrice) || 0)}</td>
                      <td className="p-1.5 text-right font-mono font-bold">{formatMoney(itemTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Breakdown */}
          <div className="flex justify-end">
            <div className="w-56 space-y-1 font-mono text-[10px]">
              <div className="flex justify-between py-0.5 text-muted-foreground">
                <span>Subtotal:</span>
                <span>KES {formatMoney(subtotal)}</span>
              </div>
              {q.vatRate > 0 && (
                <div className="flex justify-between py-0.5 text-muted-foreground">
                  <span>VAT ({q.vatRate}%):</span>
                  <span>KES {formatMoney(vatAmount)}</span>
                </div>
              )}
              {q.discount > 0 && (
                <div className="flex justify-between py-0.5 text-muted-foreground">
                  <span>Discount:</span>
                  <span>- KES {formatMoney(q.discount)}</span>
                </div>
              )}
              <div className="flex justify-between p-1.5 rounded bg-muted font-bold text-foreground border border-border">
                <span>TOTAL ESTIMATE:</span>
                <span className="text-primary">KES {formatMoney(total)}</span>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-muted/30 p-2.5 rounded border border-border/80 text-[9.5px] space-y-1">
            <p className="font-bold text-foreground text-[10px]">Payment & Deposit Information</p>
            <div className="grid grid-cols-2 gap-2 text-muted-foreground">
              <div>
                <p>Bank: <span className="font-medium text-foreground">{q.bankName}</span></p>
                <p>Account Name: <span className="font-medium text-foreground">{q.accountName}</span></p>
                <p>Account No: <span className="font-mono text-foreground">{q.accountNumber}</span></p>
              </div>
              <div>
                <p>Branch: <span className="text-foreground">{q.branch}</span></p>
                <p>
                  M-Pesa Paybill:{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {q.paybillBusinessNo} | Acc: {q.paybillAccount}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Terms & Conditions */}
          {q.terms && (
            <div>
              <p className="font-bold text-[9px] text-foreground uppercase tracking-wider">Quotation Terms:</p>
              <div className="text-[8.5px] text-muted-foreground whitespace-pre-line mt-0.5 leading-relaxed">
                {q.terms}
              </div>
            </div>
          )}

          {/* Signatures */}
          <div className="pt-2 flex justify-between items-end border-t border-border/80">
            <div className="space-y-2">
              <p className="text-[9px] font-semibold text-muted-foreground">Prepared By:</p>
              <div className="w-32 border-b border-foreground mt-3" />
              <p className="text-[9px] font-medium text-foreground">{q.signatory} ({q.title})</p>
            </div>
            <div className="space-y-2 text-right">
              <p className="text-[9px] font-semibold text-muted-foreground">Client Acceptance Signature:</p>
              <div className="w-40 border-b border-foreground mt-3 ml-auto" />
              <p className="text-[8px] text-muted-foreground">Sign & stamp to confirm order</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
