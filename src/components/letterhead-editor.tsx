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
  company: string; tagline: string; address: string; poBox: string; phone: string; email: string; website: string;
  reference: string; date: string; recipient: string; subject: string; body: string;
  signatory: string; title: string; footer: string;
};

const today = () => new Date().toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" });

export const DEFAULT_LETTERHEAD: Letterhead = {
  company: OFFICE.name.toUpperCase(),
  tagline: "Software · Cloud · Data · Security",
  address: OFFICE.address,
  poBox: OFFICE.poBox,
  phone: OFFICE.phone,
  email: OFFICE.email,
  website: "www.centerbolt.co.ke",
  reference: "CBT/ADM/001",
  date: "",
  recipient: "The Managing Director\nClient Company Ltd\nNairobi, Kenya",
  subject: "RE: ",
  body: "Dear Sir/Madam,\n\n",
  signatory: "",
  title: "For: Centerbolt Technologies Limited",
  footer: "Registered in Kenya · Directors: — · PIN: —",
};

async function toDataUrl(src: string) {
  const blob = await (await fetch(src)).blob();
  return new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(blob); });
}

const ORANGE: [number, number, number] = [226, 88, 34];
const DARK: [number, number, number] = [24, 27, 33];

async function downloadPdf(l: Letterhead) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 20;
  doc.addImage(await toDataUrl(logo), "PNG", M, 12, 22, 22);
  doc.setFont("helvetica", "bold").setFontSize(14).setTextColor(...DARK);
  const name = doc.splitTextToSize(l.company, 78) as string[];
  name.forEach((t, i) => doc.text(t, M + 27, 19 + i * 5.5));
  doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(110).text(l.tagline, M + 27, 20 + name.length * 5.5);
  doc.setFontSize(8).setTextColor(70);
  [l.address, l.poBox, `Tel: ${l.phone}`, `${l.email} · ${l.website}`].forEach((t, i) => doc.text(t, W - M, 15 + i * 4.3, { align: "right" }));
  doc.setFillColor(...ORANGE).rect(M, 38, W - 2 * M, 1.2, "F");
  doc.setFillColor(...DARK).rect(M, 39.6, W - 2 * M, 0.4, "F");

  let y = 50;
  doc.setFontSize(10).setTextColor(...DARK);
  doc.text(`Ref: ${l.reference}`, M, y);
  doc.text(l.date || today(), W - M, y, { align: "right" });
  y += 10;
  doc.splitTextToSize(l.recipient, 120).forEach((line: string) => { doc.text(line, M, y); y += 5; });
  y += 4;
  if (l.subject.trim()) {
    doc.setFont("helvetica", "bold");
    doc.splitTextToSize(l.subject, W - 2 * M).forEach((line: string) => { doc.text(line, M, y); y += 5; });
    doc.setFont("helvetica", "normal"); y += 3;
  }
  const lines = doc.splitTextToSize(l.body, W - 2 * M) as string[];
  const footer = () => {
    doc.setFillColor(...ORANGE).rect(0, 287, W, 10, "F");
    doc.setFontSize(7.5).setTextColor(255).text(l.footer, W / 2, 293, { align: "center" });
    doc.setFontSize(10).setTextColor(...DARK);
  };
  for (const line of lines) {
    if (y > 270) { footer(); doc.addPage(); y = 25; }
    doc.text(line, M, y); y += 5;
  }
  if (y > 250) { footer(); doc.addPage(); y = 25; }
  y += 8; doc.text("Yours faithfully,", M, y); y += 18;
  doc.setDrawColor(150).line(M, y, M + 60, y); y += 5;
  if (l.signatory) { doc.setFont("helvetica", "bold").text(l.signatory, M, y); y += 5; doc.setFont("helvetica", "normal"); }
  doc.text(l.title, M, y);
  footer();
  doc.save(`Centerbolt-Letterhead-${(l.reference || "letter").replace(/[^\w-]+/g, "_")}.pdf`);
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
    error ? toast.error(error.message) : toast.success("Letterhead saved");
  };
  const download = async () => {
    setBusy(true);
    try { await downloadPdf(l); } catch { toast.error("Could not generate PDF"); }
    setBusy(false);
  };

  const field = (k: keyof Letterhead, label: string, area = false) => (
    <div className={area ? "sm:col-span-2" : ""}>
      <Label htmlFor={`lh-${k}`} className="text-xs">{label}</Label>
      {area ? <Textarea id={`lh-${k}`} value={l[k]} onChange={f(k)} rows={k === "body" ? 10 : 3} /> : <Input id={`lh-${k}`} value={l[k]} onChange={f(k)} />}
    </div>
  );

  return (
    <div className="grid lg:grid-cols-[1fr_1.1fr] gap-8">
      <div className="space-y-6">
        <fieldset className="grid sm:grid-cols-2 gap-3">
          <legend className="eyebrow mb-2">Company header</legend>
          {field("company", "Company name")}{field("tagline", "Tagline")}
          {field("address", "Address")}{field("poBox", "P.O. Box")}
          {field("phone", "Phone")}{field("email", "Email")}
          {field("website", "Website")}{field("footer", "Footer line")}
        </fieldset>
        <fieldset className="grid sm:grid-cols-2 gap-3">
          <legend className="eyebrow mb-2">Letter content</legend>
          {field("reference", "Reference")}{field("date", "Date (blank = today)")}
          {field("recipient", "Recipient", true)}{field("subject", "Subject", true)}
          {field("body", "Body", true)}
          {field("signatory", "Signatory name")}{field("title", "Signatory title")}
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <Button onClick={download} disabled={busy}><Download /> Download PDF</Button>
          <Button variant="outline" onClick={save} disabled={busy}><Save /> Save as default</Button>
          <Button variant="ghost" onClick={() => setL(DEFAULT_LETTERHEAD)}><RotateCcw /> Reset</Button>
        </div>
      </div>

      <div className="lg:sticky lg:top-24 self-start">
        <p className="eyebrow mb-2">Live preview</p>
        <div className="aspect-[210/297] bg-card text-card-foreground border border-border rounded-md shadow-lg overflow-hidden flex flex-col text-[10px] leading-snug">
          <div className="px-[9%] pt-[5%]">
            <div className="flex justify-between gap-4">
              <div className="flex items-center gap-2">
                <img src={logo} alt="" className="size-12 object-contain" />
                <div><p className="font-display font-extrabold text-sm">{l.company}</p><p className="text-muted-foreground text-[8px]">{l.tagline}</p></div>
              </div>
              <div className="text-right text-[8px] text-muted-foreground"><p>{l.address}</p><p>{l.poBox}</p><p>Tel: {l.phone}</p><p>{l.email} · {l.website}</p></div>
            </div>
            <div className="mt-3 h-[3px] bg-primary" /><div className="h-px bg-foreground mt-px" />
          </div>
          <div className="px-[9%] pt-4 flex-1 overflow-hidden whitespace-pre-line">
            <div className="flex justify-between"><span>Ref: {l.reference}</span><span>{l.date || today()}</span></div>
            <p className="mt-3">{l.recipient}</p>
            {l.subject.trim() && <p className="mt-3 font-bold">{l.subject}</p>}
            <p className="mt-2">{l.body}</p>
            <p className="mt-4">Yours faithfully,</p>
            <div className="mt-6 w-32 border-t border-muted-foreground" />
            {l.signatory && <p className="font-bold">{l.signatory}</p>}<p>{l.title}</p>
          </div>
          <div className="bg-primary text-primary-foreground text-center text-[8px] py-1.5">{l.footer}</div>
        </div>
      </div>
    </div>
  );
}
