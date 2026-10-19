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

export type ReceiptItem = {
  id: string;
  qty: number;
  description: string;
  rate: number;
};

export type Receipt = {
  company: string;
  tagline: string;
  address: string;
  phone: string;
  pin: string;
  receiptNo: string;
  date: string;
  customerName: string;
  customerPhone: string;
  items: ReceiptItem[];
  paymentMethod: string;
  etimsControlNo: string;
  amountInWords: string;
  terms: string;
  issuedBy: string;
  authorizedSignatory: string;
};

export const DEFAULT_RECEIPT: Receipt = {
  company: "VISION TECH COMPUTERS",
  tagline: "Dealers in: All Computer Services, Wholesale & Retail of Computers, Laptops, Desktops, TFT's, Accessories, Computer Repair & Maintenance",
  address: "P.O. Box 56-90100, Machakos, Kenya",
  phone: "0740 588 034",
  pin: "P05XXXXXXXN",
  receiptNo: "VTC-2026-0894",
  date: "18/10/2026",
  customerName: "John Kamau",
  customerPhone: "0712 345 678",
  items: [
    {
      id: "1",
      qty: 1,
      description: "HP ProBook 450 G8 Refurbished Laptop (Core i5, 8GB RAM, 256GB SSD)",
      rate: 32000,
    },
    {
      id: "2",
      qty: 1,
      description: "Wireless Optical Mouse (Logitech)",
      rate: 800,
    },
    {
      id: "3",
      qty: 1,
      description: "Laptop Carrying Bag",
      rate: 1200,
    },
  ],
  paymentMethod: "M-Pesa (Code: QKH7821XYZ)",
  etimsControlNo: "KRASRN000XXXXXX",
  amountInWords: "Thirty-Four Thousand Kenya Shillings Only",
  terms: "1. Goods once sold are not returnable without prior authorization.\n2. Software issues or user damage are not covered under the hardware warranty.\n3. Warranty period: 6 Months on selected hardware.",
  issuedBy: "Admin",
  authorizedSignatory: "Authorized Signature",
};

export const CENTERBOLT_RECEIPT_PRESET: Partial<Receipt> = {
  company: "CENTERBOLT TECHNOLOGIES LIMITED",
  tagline: "Enterprise Software, Cloud Infrastructure, IT Maintenance & Hardware Solutions",
  address: OFFICE.address + " | " + OFFICE.poBox,
  phone: OFFICE.phone,
  pin: "P051982736Z",
};

const formatMoney = (n: number) =>
  new Intl.NumberFormat("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

async function downloadReceiptPdf(r: Receipt) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 18, CW = W - 2 * M;
  const total = r.items.reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0), 0);

  // Logo
  try {
    const logoData = await toDataUrl(logo);
    doc.addImage(logoData, "PNG", M, 12, 18, 18);
  } catch (err) {
    void err;
  }

  // Company Header
  const headerX = M + 22;
  doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(20, 20, 20);
  doc.text(r.company, headerX, 17);

  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(80, 80, 80);
  const tagLines = doc.splitTextToSize(r.tagline, CW - 22) as string[];
  doc.text(tagLines.slice(0, 2), headerX, 22);

  const contactText = [r.address, r.phone && `Tel: ${r.phone}`, r.pin && `KRA PIN: ${r.pin}`].filter(Boolean).join(" | ");
  doc.setFontSize(8).setTextColor(50, 50, 50).text(contactText, headerX, 29);

  // Header dividing lines
  doc.setDrawColor(200, 200, 200).setLineWidth(0.4).line(M, 34, W - M, 34);

  // Document Title Banner
  doc.setFillColor(30, 41, 59);
  doc.roundedRect(M, 37, CW, 8, 1.5, 1.5, "F");
  doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(255, 255, 255);
  doc.text("CASH SALE / OFFICIAL RECEIPT", W / 2, 42.5, { align: "center" });

  // Receipt & Customer Info Box
  let y = 50;
  doc.setDrawColor(220, 225, 230).setFillColor(248, 250, 252);
  doc.roundedRect(M, y, CW, 20, 1.5, 1.5, "FD");

  doc.setFontSize(9).setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold").text("Receipt No:", M + 4, y + 6);
  doc.setFont("helvetica", "normal").text(r.receiptNo, M + 26, y + 6);

  doc.setFont("helvetica", "bold").text("Date:", W / 2 + 10, y + 6);
  doc.setFont("helvetica", "normal").text(r.date, W / 2 + 22, y + 6);

  doc.setFont("helvetica", "bold").text("M/S (Customer):", M + 4, y + 14);
  doc.setFont("helvetica", "normal").text(r.customerName, M + 34, y + 14);

  doc.setFont("helvetica", "bold").text("Phone / PIN:", W / 2 + 10, y + 14);
  doc.setFont("helvetica", "normal").text(r.customerPhone, W / 2 + 33, y + 14);

  // Items Table Header
  y = 75;
  const colQty = M + 14;
  const colDesc = M + 16;
  const colRate = W - M - 36;
  const colAmount = W - M - 4;

  doc.setFillColor(241, 245, 249);
  doc.rect(M, y, CW, 8, "F");
  doc.setDrawColor(203, 213, 225).setLineWidth(0.3).rect(M, y, CW, 8);

  doc.setFont("helvetica", "bold").setFontSize(8.5).setTextColor(15, 23, 42);
  doc.text("Qty", M + 4, y + 5.5);
  doc.text("Particulars / Description", colDesc, y + 5.5);
  doc.text("Rate (KES)", colRate, y + 5.5, { align: "right" });
  doc.text("Amount (KES)", colAmount, y + 5.5, { align: "right" });

  y += 8;
  doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(30, 41, 59);

  r.items.forEach((item, idx) => {
    const itemTotal = (Number(item.qty) || 0) * (Number(item.rate) || 0);
    const descLines = doc.splitTextToSize(item.description, CW - 65) as string[];
    const rowH = Math.max(7, descLines.length * 4.5 + 3);

    if (y + rowH > 240) {
      doc.addPage();
      y = 20;
    }

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(M, y, CW, rowH, "F");
    }
    doc.setDrawColor(226, 232, 240).line(M, y + rowH, W - M, y + rowH);

    doc.text(String(item.qty), M + 6, y + 5);
    doc.text(descLines, colDesc, y + 5);
    doc.text(formatMoney(Number(item.rate) || 0), colRate, y + 5, { align: "right" });
    doc.setFont("helvetica", "bold").text(formatMoney(itemTotal), colAmount, y + 5, { align: "right" });
    doc.setFont("helvetica", "normal");

    y += rowH;
  });

  // Total summary row
  y += 2;
  doc.setFillColor(241, 245, 249);
  doc.rect(W - M - 75, y, 75, 9, "F");
  doc.setDrawColor(203, 213, 225).rect(W - M - 75, y, 75, 9);
  doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(15, 23, 42);
  doc.text("TOTAL (KES):", W - M - 40, y + 6);
  doc.text(formatMoney(total), colAmount, y + 6, { align: "right" });

  y += 14;
  // Total in Words & Payment Method Box
  doc.setDrawColor(226, 232, 240).setFillColor(250, 250, 250);
  doc.roundedRect(M, y, CW, 22, 1.5, 1.5, "FD");

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold").setTextColor(30, 41, 59).text("Total Amount in Words:", M + 4, y + 5.5);
  doc.setFont("helvetica", "italic").setTextColor(50, 50, 50)
    .text(r.amountInWords || numberToWordsKES(total), M + 42, y + 5.5);

  doc.setFont("helvetica", "bold").setTextColor(30, 41, 59).text("Payment Method:", M + 4, y + 11.5);
  doc.setFont("helvetica", "normal").setTextColor(50, 50, 50).text(r.paymentMethod, M + 32, y + 11.5);

  doc.setFont("helvetica", "bold").setTextColor(30, 41, 59).text("KRA eTIMS QR / Control Unit:", M + 4, y + 17.5);
  doc.setFont("helvetica", "normal").setTextColor(50, 50, 50).text(r.etimsControlNo, M + 50, y + 17.5);

  y += 26;
  // Terms & Conditions
  doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(70, 70, 70).text("Terms & Conditions:", M, y);
  y += 4;
  doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(100, 100, 100);
  for (const term of r.terms.split("\n")) {
    if (!term.trim()) continue;
    doc.text(term, M, y);
    y += 4;
  }

  y += 4;
  // Sign-off / Stamp Row
  const signY = Math.max(y, 245);
  doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(50, 50, 50);
  doc.text(`Issued By: ${r.issuedBy}`, M, signY + 6);
  doc.text("Authorized Signature: _______________________", M, signY + 16);

  // Official Stamp Box
  doc.setDrawColor(203, 213, 225).setLineDashPattern([1.5, 1.5], 0);
  doc.rect(W - M - 48, signY - 2, 48, 24);
  doc.setLineDashPattern([], 0);
  doc.setFontSize(7.5).setTextColor(140, 140, 140);
  doc.text("OFFICIAL STAMP", W - M - 24, signY + 11, { align: "center" });

  doc.save(`Receipt-${(r.receiptNo || "VTC").replace(/[^\w-]+/g, "_")}.pdf`);
}

export function ReceiptEditor() {
  const [r, setR] = useState<Receipt>(() => {
    try {
      const saved = localStorage.getItem("centerbolt_receipt");
      if (saved) return JSON.parse(saved);
    } catch (err) {
      void err;
    }
    return DEFAULT_RECEIPT;
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from("letterhead_settings")
      .select("data")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        const payload = data?.data as { receipt?: Receipt } | undefined;
        if (payload?.receipt) {
          setR(payload.receipt);
        }
      });
  }, []);

  const total = r.items.reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0), 0);

  const f = (k: keyof Receipt) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const val = e.target.value;
    setR((prev) => {
      const next = { ...prev, [k]: val };
      if (k === "items") {
        next.amountInWords = numberToWordsKES(total);
      }
      return next;
    });
  };

  const updateItem = (id: string, key: keyof ReceiptItem, val: string | number) => {
    setR((prev) => {
      const updated = prev.items.map((it) => (it.id === id ? { ...it, [key]: val } : it));
      const newTotal = updated.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
      return {
        ...prev,
        items: updated,
        amountInWords: numberToWordsKES(newTotal),
      };
    });
  };

  const addItem = () => {
    setR((prev) => {
      const newItem: ReceiptItem = {
        id: String(Date.now()),
        qty: 1,
        description: "New Item / Service",
        rate: 1000,
      };
      const updated = [...prev.items, newItem];
      const newTotal = updated.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
      return {
        ...prev,
        items: updated,
        amountInWords: numberToWordsKES(newTotal),
      };
    });
  };

  const removeItem = (id: string) => {
    setR((prev) => {
      const updated = prev.items.filter((it) => it.id !== id);
      const newTotal = updated.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
      return {
        ...prev,
        items: updated,
        amountInWords: numberToWordsKES(newTotal),
      };
    });
  };

  const save = async () => {
    setBusy(true);
    try {
      localStorage.setItem("centerbolt_receipt", JSON.stringify(r));
      // Optionally sync to letterhead_settings payload
      const { data } = await supabase.from("letterhead_settings").select("data").eq("id", 1).maybeSingle();
      const existing = (data?.data ?? {}) as Record<string, unknown>;
      await supabase.from("letterhead_settings").upsert({
        id: 1,
        data: { ...existing, receipt: r },
        updated_at: new Date().toISOString(),
      });
      toast.success("Receipt settings saved as default");
    } catch {
      toast.success("Receipt saved locally");
    }
    setBusy(false);
  };

  const download = async () => {
    setBusy(true);
    try {
      await downloadReceiptPdf(r);
      toast.success("Receipt PDF downloaded");
    } catch (err) {
      console.error(err);
      toast.error("Could not generate PDF");
    }
    setBusy(false);
  };

  const applyCenterbolt = () => {
    setR((prev) => ({
      ...prev,
      ...CENTERBOLT_RECEIPT_PRESET,
      receiptNo: `CBT-REC-${new Date().getFullYear()}-0101`,
      issuedBy: "Centerbolt Accounts",
    }));
    toast.info("Applied Centerbolt branding");
  };

  return (
    <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8">
      {/* Editor Controls */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Receipt Configuration</p>
          <Button variant="outline" size="sm" onClick={applyCenterbolt}>
            <Building2 className="size-4" /> Use Centerbolt Info
          </Button>
        </div>

        <fieldset className="grid sm:grid-cols-2 gap-3 p-4 rounded-lg border border-border bg-card/40">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Vendor & Header
          </legend>
          <div className="sm:col-span-2">
            <Label className="text-xs">Company Name</Label>
            <Input value={r.company} onChange={f("company")} />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs">Tagline / Business Description</Label>
            <Textarea value={r.tagline} onChange={f("tagline")} rows={2} />
          </div>
          <div>
            <Label className="text-xs">Address / P.O. Box</Label>
            <Input value={r.address} onChange={f("address")} />
          </div>
          <div>
            <Label className="text-xs">Phone</Label>
            <Input value={r.phone} onChange={f("phone")} />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs">KRA PIN</Label>
            <Input value={r.pin} onChange={f("pin")} />
          </div>
        </fieldset>

        <fieldset className="grid sm:grid-cols-2 gap-3 p-4 rounded-lg border border-border bg-card/40">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Receipt & Customer Information
          </legend>
          <div>
            <Label className="text-xs">Receipt Number</Label>
            <Input value={r.receiptNo} onChange={f("receiptNo")} />
          </div>
          <div>
            <Label className="text-xs">Date</Label>
            <Input value={r.date} onChange={f("date")} />
          </div>
          <div>
            <Label className="text-xs">Customer Name (M/S)</Label>
            <Input value={r.customerName} onChange={f("customerName")} />
          </div>
          <div>
            <Label className="text-xs">Customer Phone / PIN</Label>
            <Input value={r.customerPhone} onChange={f("customerPhone")} />
          </div>
        </fieldset>

        {/* Particulars / Items */}
        <fieldset className="space-y-3 p-4 rounded-lg border border-border bg-card/40">
          <div className="flex items-center justify-between">
            <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
              Particulars / Line Items
            </legend>
            <Button size="sm" variant="secondary" onClick={addItem}>
              <Plus className="size-3.5" /> Add Row
            </Button>
          </div>

          <div className="space-y-2">
            {r.items.map((item, idx) => (
              <div key={item.id} className="grid grid-cols-[55px_1fr_100px_36px] gap-2 items-center bg-background p-2 rounded border border-border/60">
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
                  <Label className="text-[10px] text-muted-foreground">Description</Label>
                  <Input
                    className="h-8 text-xs"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, "description", e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-[10px] text-muted-foreground">Rate (KES)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    className="h-8 text-xs font-mono"
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, "rate", parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div className="pt-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-destructive hover:text-destructive"
                    disabled={r.items.length <= 1}
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-2 font-mono text-sm border-t border-border">
            <span className="text-muted-foreground">Calculated Total:</span>
            <span className="font-bold text-base text-primary">KES {formatMoney(total)}</span>
          </div>
        </fieldset>

        <fieldset className="grid sm:grid-cols-2 gap-3 p-4 rounded-lg border border-border bg-card/40">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Payment, E-TIMS & Verification
          </legend>
          <div className="sm:col-span-2">
            <Label className="text-xs">Amount in Words</Label>
            <Input value={r.amountInWords} onChange={f("amountInWords")} />
          </div>
          <div>
            <Label className="text-xs">Payment Method</Label>
            <Input value={r.paymentMethod} onChange={f("paymentMethod")} />
          </div>
          <div>
            <Label className="text-xs">KRA eTIMS QR / Control Unit No</Label>
            <Input value={r.etimsControlNo} onChange={f("etimsControlNo")} />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs">Terms & Conditions</Label>
            <Textarea value={r.terms} onChange={f("terms")} rows={3} />
          </div>
          <div>
            <Label className="text-xs">Issued By</Label>
            <Input value={r.issuedBy} onChange={f("issuedBy")} />
          </div>
          <div>
            <Label className="text-xs">Authorized Signatory</Label>
            <Input value={r.authorizedSignatory} onChange={f("authorizedSignatory")} />
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-2 pt-2">
          <Button onClick={download} disabled={busy}>
            <Download className="size-4" /> Download Receipt PDF
          </Button>
          <Button variant="outline" onClick={save} disabled={busy}>
            <Save className="size-4" /> Save as default
          </Button>
          <Button variant="ghost" onClick={() => setR(DEFAULT_RECEIPT)}>
            <RotateCcw className="size-4" /> Reset
          </Button>
        </div>
      </div>

      {/* Live Preview Paper Card */}
      <div className="lg:sticky lg:top-24 self-start space-y-2">
        <p className="eyebrow">Official Receipt Preview</p>
        <div className="aspect-[210/297] bg-card text-card-foreground border border-border rounded-lg shadow-xl overflow-y-auto p-6 sm:p-8 text-[11px] leading-tight space-y-4 font-sans select-none">
          {/* Header */}
          <div className="flex items-start gap-3 border-b pb-3 border-border">
            <img src={logo} alt="Logo" className="size-11 object-contain shrink-0" />
            <div className="flex-1 min-w-0">
              <h2 className="font-extrabold text-sm sm:text-base tracking-tight uppercase text-foreground leading-snug">
                {r.company}
              </h2>
              <p className="text-[9px] text-muted-foreground mt-0.5 line-clamp-2">{r.tagline}</p>
              <p className="text-[9px] text-muted-foreground mt-1">
                {[r.address, r.phone && `Tel: ${r.phone}`, r.pin && `KRA PIN: ${r.pin}`].filter(Boolean).join(" | ")}
              </p>
            </div>
          </div>

          {/* Document Title Banner */}
          <div className="bg-primary/10 text-primary border border-primary/20 rounded py-1 px-3 text-center font-bold tracking-wider text-xs uppercase">
            CASH SALE / OFFICIAL RECEIPT
          </div>

          {/* Meta Details Box */}
          <div className="grid grid-cols-2 gap-2 bg-muted/40 p-2.5 rounded border border-border text-[10px]">
            <div>
              <span className="font-semibold text-foreground">Receipt No: </span>
              <span className="font-mono">{r.receiptNo}</span>
            </div>
            <div className="text-right">
              <span className="font-semibold text-foreground">Date: </span>
              <span>{r.date}</span>
            </div>
            <div>
              <span className="font-semibold text-foreground">M/S: </span>
              <span>{r.customerName}</span>
            </div>
            <div className="text-right">
              <span className="font-semibold text-foreground">Phone/PIN: </span>
              <span>{r.customerPhone}</span>
            </div>
          </div>

          {/* Table */}
          <div className="border border-border rounded overflow-hidden">
            <table className="w-full text-left border-collapse text-[10px]">
              <thead className="bg-muted font-bold text-foreground border-b border-border">
                <tr>
                  <th className="p-1.5 w-10 text-center">Qty</th>
                  <th className="p-1.5">Particulars / Description</th>
                  <th className="p-1.5 text-right w-24">Rate (KES)</th>
                  <th className="p-1.5 text-right w-24">Amount (KES)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {r.items.map((item, idx) => {
                  const itemAmount = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                  return (
                    <tr key={item.id} className={idx % 2 === 1 ? "bg-muted/20" : ""}>
                      <td className="p-1.5 text-center font-mono">{item.qty}</td>
                      <td className="p-1.5 font-medium">{item.description}</td>
                      <td className="p-1.5 text-right font-mono">{formatMoney(Number(item.rate) || 0)}</td>
                      <td className="p-1.5 text-right font-mono font-bold">{formatMoney(itemAmount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Total row */}
          <div className="flex justify-end">
            <div className="bg-muted p-2 rounded border border-border min-w-[200px] flex justify-between font-mono">
              <span className="font-bold text-foreground">TOTAL AMOUNT:</span>
              <span className="font-bold text-primary">KES {formatMoney(total)}</span>
            </div>
          </div>

          {/* Amount in Words & Payment Method */}
          <div className="bg-muted/30 p-2.5 rounded border border-border/80 space-y-1 text-[9.5px]">
            <div>
              <span className="font-semibold text-foreground">Total Amount in Words: </span>
              <span className="italic">{r.amountInWords || numberToWordsKES(total)}</span>
            </div>
            <div>
              <span className="font-semibold text-foreground">Payment Method: </span>
              <span>{r.paymentMethod}</span>
            </div>
            <div>
              <span className="font-semibold text-foreground">KRA eTIMS QR / Control Unit: </span>
              <span className="font-mono text-[9px]">{r.etimsControlNo}</span>
            </div>
          </div>

          {/* Terms */}
          <div>
            <p className="font-bold text-[9px] text-foreground uppercase tracking-wider">Terms & Conditions:</p>
            <div className="text-[8.5px] text-muted-foreground whitespace-pre-line mt-0.5 leading-relaxed">
              {r.terms}
            </div>
          </div>

          {/* Signatures */}
          <div className="pt-2 flex justify-between items-end border-t border-border/80">
            <div className="space-y-3">
              <p className="text-[9px]">
                <span className="font-semibold">Issued By: </span> {r.issuedBy}
              </p>
              <div>
                <p className="text-[9px] font-semibold text-muted-foreground">Authorized Signature:</p>
                <div className="w-36 border-b border-foreground mt-3" />
              </div>
            </div>
            <div className="size-20 border border-dashed border-border rounded flex items-center justify-center text-center text-[8px] text-muted-foreground p-1">
              [ Official Stamp Here ]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
