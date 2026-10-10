import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download, RotateCcw, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { OFFICE } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import logo from "@/assets/centerbolt-logo-c.png";

export type Letterhead = {
  company: string; poBox: string; email: string; phone: string;
  reference: string; date: string; recipient: string; salutation: string;
  subject: string; body: string; closing: string; signatory: string; title: string;
};

const today = () => new Date().toLocaleDateString("en-GB");

export const DEFAULT_LETTERHEAD: Letterhead = {
  company: "CENTERBOLT TECHNOLOGIES LIMITED",
  poBox: OFFICE.poBox.toUpperCase(),
  email: OFFICE.email,
  phone: OFFICE.phone,
  reference: "CBTL/ADM-1/2026",
  date: "",
  recipient: "THE MANAGER\nCOMPANY NAME\nBRANCH\nNAIROBI",
  salutation: "Dear Sir,",
  subject: "SUBJECT OF THE LETTER",
  body: "The above subject matter refers:\n\nWrite the body of the letter here.\n\nThank you.",
  closing: "Yours faithfully,",
  signatory: "Full Name",
  title: "Designation",
};

async function toDataUrl(src: string) {
  const blob = await (await fetch(src)).blob();
  return new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(blob); });
}

async function downloadPdf(l: Letterhead) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 22, CW = W - 2 * M, cx = W / 2;
  const underline = (text: string, x: number, y: number) => doc.line(x, y + 0.8, x + doc.getTextWidth(text), y + 0.8);

  doc.addImage(await toDataUrl(logo), "PNG", cx - 13, 10, 26, 26);
  doc.setFont("times", "bold").setFontSize(20).setTextColor(0).text(l.company, cx, 45, { align: "center" });
  doc.setFontSize(14).text(l.poBox, cx, 52, { align: "center" });
  doc.setFont("times", "bolditalic").setFontSize(9.5).setTextColor(0, 112, 192)
    .text([l.email && `Email. ${l.email}`, l.phone && `Tel. ${l.phone}`].filter(Boolean).join("   |   "), cx, 57, { align: "center" });
  doc.setTextColor(0).setDrawColor(0).setLineWidth(0.6).line(M, 61, W - M, 61);
  doc.setLineWidth(0.25).line(M, 62.2, W - M, 62.2);

  let y = 67;
  doc.setFont("times", "normal").setFontSize(12);
  doc.text(`Our Ref: ${l.reference}`, M, y);
  doc.text(`Date:  ${l.date || today()}`, W - M, y, { align: "right" });
  y += 11;
  const rec = l.recipient.split("\n");
  rec.forEach((line, i) => {
    if (i === rec.length - 1) { doc.setFont("times", "bold"); doc.text(line, M, y); underline(line, M, y); doc.setFont("times", "normal"); }
    else doc.text(line, M, y);
    y += 5.5;
  });
  y += 5; doc.text(l.salutation, M, y); y += 10;
  if (l.subject.trim()) {
    doc.setFont("times", "bold").text("RE: ", M, y);
    const off = M + doc.getTextWidth("RE: ");
    const sub = doc.splitTextToSize(l.subject.toUpperCase(), CW - (off - M)) as string[];
    sub.forEach((s) => { doc.text(s, off, y); underline(s, off, y); y += 5.5; });
    doc.setFont("times", "normal"); y += 4.5;
  }
  for (const para of l.body.split("\n")) {
    if (!para.trim()) { y += 4; continue; }
    const lines = doc.splitTextToSize(para, CW) as string[];
    lines.forEach((line, i) => {
      if (y > 275) { doc.addPage(); y = 25; }
      doc.text(line, M, y, i < lines.length - 1 ? { align: "justify", maxWidth: CW } : undefined);
      y += 6.5;
    });
  }
  if (y > 250) { doc.addPage(); y = 25; }
  y += 6; doc.text(l.closing, M, y); y += 13;
  doc.text(l.signatory, M, y); y += 5.5;
  doc.setFont("times", "bold").text(l.title, M, y); underline(l.title, M, y);
  doc.save(`Centerbolt-Letter-${(l.reference || "letter").replace(/[^\w-]+/g, "_")}.pdf`);
}

export function LetterheadEditor() {
  const [l, setL] = useState<Letterhead>(DEFAULT_LETTERHEAD);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from("letterhead_settings").select("data").eq("id", 1).maybeSingle().then(({ data }) => {
      if (data?.data) setL({ ...DEFAULT_LETTERHEAD, ...(data.data as Partial<Letterhead>) });
    });
  }, []);

  const f = (k: keyof Letterhead) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setL({ ...l, [k]: e.target.value });
  const save = async () => {
    setBusy(true);
    const { error } = await supabase.from("letterhead_settings").upsert({ id: 1, data: l, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("Letterhead saved");
  };
  const download = async () => {
    setBusy(true);
    try { await downloadPdf(l); } catch { toast.error("Could not generate PDF"); }
    setBusy(false);
  };

  const field = (k: keyof Letterhead, label: string, area = false) => (
    <div className={area ? "sm:col-span-2" : ""}>
      <Label htmlFor={`lh-${k}`} className="text-xs">{label}</Label>
      {area ? <Textarea id={`lh-${k}`} value={l[k]} onChange={f(k)} rows={k === "body" ? 9 : 4} /> : <Input id={`lh-${k}`} value={l[k]} onChange={f(k)} />}
    </div>
  );
  const rec = l.recipient.split("\n");

  return (
    <div className="grid lg:grid-cols-[1fr_1.1fr] gap-8">
      <div className="space-y-6">
        <fieldset className="grid sm:grid-cols-2 gap-3">
          <legend className="eyebrow mb-2">Company header</legend>
          {field("company", "Company name")}{field("poBox", "P.O. Box")}
          {field("email", "Email")}{field("phone", "Phone")}
        </fieldset>
        <fieldset className="grid sm:grid-cols-2 gap-3">
          <legend className="eyebrow mb-2">Letter content</legend>
          {field("reference", "Our Ref")}{field("date", "Date (blank = today)")}
          {field("recipient", "Recipient (one line each)", true)}
          {field("salutation", "Salutation")}{field("subject", "Subject (RE:)")}
          {field("body", "Body", true)}
          {field("closing", "Closing")}{field("signatory", "Signatory name")}
          {field("title", "Signatory designation")}
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <Button onClick={download} disabled={busy}><Download /> Download PDF</Button>
          <Button variant="outline" onClick={save} disabled={busy}><Save /> Save as default</Button>
          <Button variant="ghost" onClick={() => setL(DEFAULT_LETTERHEAD)}><RotateCcw /> Reset</Button>
        </div>
      </div>

      <div className="lg:sticky lg:top-24 self-start">
        <p className="eyebrow mb-2">Live preview</p>
        <div className="aspect-[210/297] bg-card text-card-foreground border border-border rounded-md shadow-lg overflow-hidden px-[10%] pt-[4%] text-[10px] leading-snug" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
          <div className="text-center">
            <img src={logo} alt="" className="size-14 mx-auto object-contain" />
            <p className="font-bold text-base mt-1">{l.company}</p>
            <p className="font-bold text-xs">{l.poBox}</p>
            <p className="italic font-bold text-[8px] text-primary">{[l.email && `Email. ${l.email}`, l.phone && `Tel. ${l.phone}`].filter(Boolean).join("   |   ")}</p>
          </div>
          <div className="mt-1.5 border-t-2 border-foreground" /><div className="mt-px border-t border-foreground" />
          <div className="flex justify-between mt-1"><span>Our Ref: {l.reference}</span><span>Date: {l.date || today()}</span></div>
          <div className="mt-3">{rec.map((r, i) => <p key={i} className={i === rec.length - 1 ? "font-bold underline" : ""}>{r}</p>)}</div>
          <p className="mt-2">{l.salutation}</p>
          {l.subject.trim() && <p className="mt-2 font-bold">RE: <span className="underline">{l.subject.toUpperCase()}</span></p>}
          <div className="mt-2 text-justify whitespace-pre-line">{l.body}</div>
          <p className="mt-3">{l.closing}</p>
          <p className="mt-4">{l.signatory}</p>
          <p className="font-bold underline">{l.title}</p>
        </div>
      </div>
    </div>
  );
}
