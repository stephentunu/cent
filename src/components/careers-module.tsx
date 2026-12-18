import { useRef, useState } from "react";
import {
  ArrowDown,
  Briefcase,
  Check,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { SubjectPaperSelector } from "@/components/subject-paper-selector";
import {
  APPLICATION_PROCEDURE_STEPS,
  AVAILABILITY_DAYS,
  CURRICULUM_OPTIONS,
  EDUCATION_LEVELS,
  formatSelectedSubjects,
  GENDERS,
  INTERNET_OPTIONS,
  KENYAN_COUNTIES,
  STUDY_TIME_SLOTS,
  TUTOR_REQUIREMENTS,
  TUTOR_SUBJECTS,
  tutorApplicationSchema,
  YES_NO_OPTIONS,
} from "@/lib/careers-training";

type SubmittedApplication = {
  reference: string;
  fullName: string;
  schoolName: string;
  county: string;
  subCounty: string;
  preferredCurriculum: string;
  yearsTeaching: number;
  yearsExaminer: number;
  subjectsSummary: string[];
  availabilitySummary: string;
  documents: string[];
  submittedAt: string;
};

const INITIAL_FORM = {
  fullName: "",
  gender: "",
  schoolName: "",
  county: "",
  subCounty: "",
  email: "",
  phone: "",
  highestEducation: "",
  preferredCurriculum: "",
  subjectPapers: {} as Record<string, string[]>,
  yearsTeaching: "",
  yearsExaminer: "0",
  audiovisualSetup: "",
  internetReliability: "",
  onMarkingCapability: "",
  availabilityDays: [] as string[],
  availabilitySlots: [] as string[],
  additionalQualifications: "",
  supportingDocuments: [] as string[],
  dataProtectionConsent: false,
};

/**
 * Module 2: Careers — presents the Online Tutor opening, qualification criteria,
 * 4-step application procedure, and the 14-field tutor application workflow.
 */
export function CareersModule() {
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [applications, setApplications] = useState<SubmittedApplication[]>([]);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleSelection = (
    field: "availabilityDays" | "availabilitySlots",
    item: string,
    checked: boolean,
  ) => {
    const current = form[field];
    const next = checked
      ? Array.from(new Set([...current, item]))
      : current.filter((value) => value !== item);
    setForm({ ...form, [field]: next });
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
      new Set([...form.supportingDocuments, ...files.map((file) => file.name)]),
    );
    setForm({ ...form, supportingDocuments: nextNames });
  };

  const removeDocument = (name: string) => {
    setForm({
      ...form,
      supportingDocuments: form.supportingDocuments.filter((doc) => doc !== name),
    });
  };

  const submitApplication = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = tutorApplicationSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check all required application fields");
      return;
    }

    const ref = `CB-TUT-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const slotNames = parsed.data.availabilitySlots.map(
      (slotId) => STUDY_TIME_SLOTS.find((s) => s.id === slotId)?.label ?? slotId,
    );

    const record: SubmittedApplication = {
      reference: ref,
      fullName: parsed.data.fullName,
      schoolName: parsed.data.schoolName,
      county: parsed.data.county,
      subCounty: parsed.data.subCounty,
      preferredCurriculum: parsed.data.preferredCurriculum,
      yearsTeaching: parsed.data.yearsTeaching,
      yearsExaminer: parsed.data.yearsExaminer,
      subjectsSummary: formatSelectedSubjects(parsed.data.subjectPapers),
      availabilitySummary: `${parsed.data.availabilityDays.join(", ")} · ${slotNames.join(", ")}`,
      documents: parsed.data.supportingDocuments,
      submittedAt: new Date().toLocaleDateString("en-KE", { dateStyle: "medium" }),
    };

    setApplications((current) => [record, ...current]);
    setForm(INITIAL_FORM);
    toast.success(`Application submitted (${ref}). Our academic team will review your profile.`);
  };

  return (
    <div className="space-y-12">
      {/* 1. Open Position */}
      <section className="rounded-lg border border-border bg-inverse p-6 text-inverse-foreground sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-3">
            <p className="eyebrow">Module 2 · Careers · Open Position</p>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="display text-3xl md:text-4xl">Online Tutor</h2>
              <Badge className="font-mono text-xs uppercase">Remote · Kenya</Badge>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-inverse-foreground/80">
              Centerbolt invites TSC-registered Kenyan educators experienced in CBE and IGCSE
              curricula to deliver structured live online tuition, paper drills, and guided
              assignment marking.
            </p>
          </div>
          <Button type="button" size="lg" className="shrink-0" onClick={scrollToForm}>
            <Briefcase className="size-4" /> Apply Now <ArrowDown className="size-4" />
          </Button>
        </div>
      </section>

      {/* 2. Requirements & Qualifications + 3. Application Procedure */}
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <p className="eyebrow">2. Requirements &amp; Qualifications</p>
          <h3 className="font-display mt-2 text-2xl font-bold">Eligibility criteria</h3>
          <ul className="mt-5 space-y-3.5 text-sm">
            {TUTOR_REQUIREMENTS.map((req) => (
              <li key={req} className="flex items-start gap-3">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="leading-relaxed text-muted-foreground">{req}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <p className="eyebrow">3. Application Procedure</p>
          <h3 className="font-display mt-2 text-2xl font-bold">Four-step process</h3>
          <ol className="mt-5 space-y-4">
            {APPLICATION_PROCEDURE_STEPS.map((item) => (
              <li key={item.step} className="flex items-start gap-4">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10 font-mono text-xs font-bold text-primary">
                  {item.step}
                </span>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Online Tutor Application Form */}
      <form
        ref={formRef}
        onSubmit={submitApplication}
        className="space-y-8 rounded-lg border border-border bg-card p-6 sm:p-8"
      >
        <div className="border-b border-border pb-4">
          <p className="eyebrow">4. Online Tutor Application Form</p>
          <h3 className="font-display mt-1 text-2xl font-bold">Applicant Details &amp; Readiness</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete all 14 sections below, attach your supporting documents, and confirm Data
            Protection consent.
          </p>
        </div>

        {/* Fields 1–6: Bio-data, School, Contact, Education, Curriculum */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="tut-name">1. Full name</Label>
            <Input
              id="tut-name"
              placeholder="e.g. Grace Muthoni Njoroge"
              value={form.fullName}
              maxLength={120}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tut-gender">Gender</Label>
            <Select
              value={form.gender}
              onValueChange={(value) => setForm({ ...form, gender: value })}
            >
              <SelectTrigger id="tut-gender">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                {GENDERS.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tut-school">2. Current / most recent school</Label>
            <Input
              id="tut-school"
              placeholder="School name"
              value={form.schoolName}
              maxLength={140}
              onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tut-county">3. School location — County</Label>
            <Select
              value={form.county}
              onValueChange={(value) => setForm({ ...form, county: value })}
            >
              <SelectTrigger id="tut-county">
                <SelectValue placeholder="Select county" />
              </SelectTrigger>
              <SelectContent>
                {KENYAN_COUNTIES.map((county) => (
                  <SelectItem key={county} value={county}>
                    {county}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tut-subcounty">Sub-County</Label>
            <Input
              id="tut-subcounty"
              placeholder="e.g. Lang'ata / Ruiru"
              value={form.subCounty}
              maxLength={80}
              onChange={(e) => setForm({ ...form, subCounty: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tut-email">4. Email address</Label>
            <Input
              id="tut-email"
              type="email"
              placeholder="tutor@example.co.ke"
              value={form.email}
              maxLength={255}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tut-phone">Phone number (Kenya)</Label>
            <Input
              id="tut-phone"
              placeholder="0712345678"
              value={form.phone}
              maxLength={20}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tut-edu">5. Highest education level</Label>
            <Select
              value={form.highestEducation}
              onValueChange={(value) => setForm({ ...form, highestEducation: value })}
            >
              <SelectTrigger id="tut-edu">
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                {EDUCATION_LEVELS.map((lvl) => (
                  <SelectItem key={lvl} value={lvl}>
                    {lvl}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tut-curriculum">6. Preferred curriculum</Label>
            <Select
              value={form.preferredCurriculum}
              onValueChange={(value) => setForm({ ...form, preferredCurriculum: value })}
            >
              <SelectTrigger id="tut-curriculum">
                <SelectValue placeholder="CBE, IGCSE, or Both" />
              </SelectTrigger>
              <SelectContent>
                {CURRICULUM_OPTIONS.map((cur) => (
                  <SelectItem key={cur} value={cur}>
                    {cur}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tut-years-teaching">8. Years of teaching experience (min 5)</Label>
            <Input
              id="tut-years-teaching"
              type="number"
              min="0"
              max="60"
              placeholder="e.g. 7"
              value={form.yearsTeaching}
              onChange={(e) => setForm({ ...form, yearsTeaching: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tut-years-examiner">9. Years as an examiner</Label>
            <Input
              id="tut-years-examiner"
              type="number"
              min="0"
              max="60"
              placeholder="0"
              value={form.yearsExaminer}
              onChange={(e) => setForm({ ...form, yearsExaminer: e.target.value })}
            />
          </div>
        </div>

        {/* Field 7: Subject / Paper Specialization */}
        <div className="space-y-3 border-t border-border pt-6">
          <div>
            <Label className="text-sm font-semibold">7. Subject / paper specialization</Label>
            <p className="mt-1 text-xs text-muted-foreground">
              Select all subjects and papers (P1, P2, P3) you are qualified to teach.
            </p>
          </div>
          <SubjectPaperSelector
            subjects={TUTOR_SUBJECTS}
            value={form.subjectPapers}
            onChange={(subjectPapers) => setForm({ ...form, subjectPapers })}
            idPrefix="tutor-paper"
          />
        </div>

        {/* Fields 10–12: Tech Setup, Internet, On-Marking */}
        <div className="grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="tut-av">10. Audiovisual tech setup available</Label>
            <Textarea
              id="tut-av"
              rows={3}
              maxLength={1000}
              placeholder="List your laptop/computer model, webcam resolution, headset/microphone, graphics tablet (if any), and backup power."
              value={form.audiovisualSetup}
              onChange={(e) => setForm({ ...form, audiovisualSetup: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tut-internet">11. Internet connectivity &amp; reliability</Label>
            <Select
              value={form.internetReliability}
              onValueChange={(value) => setForm({ ...form, internetReliability: value })}
            >
              <SelectTrigger id="tut-internet">
                <SelectValue placeholder="Select reliability" />
              </SelectTrigger>
              <SelectContent>
                {INTERNET_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tut-marking">12. On-marking of assignment capability</Label>
            <Select
              value={form.onMarkingCapability}
              onValueChange={(value) => setForm({ ...form, onMarkingCapability: value })}
            >
              <SelectTrigger id="tut-marking">
                <SelectValue placeholder="Yes or No" />
              </SelectTrigger>
              <SelectContent>
                {YES_NO_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Field 13: Availability */}
        <div className="space-y-4 border-t border-border pt-6">
          <Label className="text-sm font-semibold">13. Availability (preferred days &amp; time slots)</Label>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Preferred days</p>
            <div className="flex flex-wrap gap-3">
              {AVAILABILITY_DAYS.map((day) => {
                const checked = form.availabilityDays.includes(day);
                return (
                  <label
                    key={day}
                    htmlFor={`tut-day-${day}`}
                    className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-primary/40"
                  >
                    <Checkbox
                      id={`tut-day-${day}`}
                      checked={checked}
                      onCheckedChange={(state) =>
                        toggleSelection("availabilityDays", day, state === true)
                      }
                    />
                    <span>{day}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Preferred study time slots (EAT)</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {STUDY_TIME_SLOTS.map((slot) => {
                const checked = form.availabilitySlots.includes(slot.id);
                return (
                  <label
                    key={slot.id}
                    htmlFor={`tut-slot-${slot.id}`}
                    className="flex cursor-pointer items-start gap-2.5 rounded-md border border-border p-3 text-xs hover:border-primary/40"
                  >
                    <Checkbox
                      id={`tut-slot-${slot.id}`}
                      checked={checked}
                      onCheckedChange={(state) =>
                        toggleSelection("availabilitySlots", slot.id, state === true)
                      }
                      className="mt-0.5"
                    />
                    <span>
                      <span className="block font-semibold">{slot.label}</span>
                      <span className="font-mono text-muted-foreground">{slot.window}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Field 14: Additional Qualifications + Supporting Documents + Consent */}
        <div className="space-y-5 border-t border-border pt-6">
          <div className="space-y-1.5">
            <Label htmlFor="tut-extra">14. Additional qualifications &amp; notes</Label>
            <Textarea
              id="tut-extra"
              rows={3}
              maxLength={2000}
              placeholder="Include TSC registration number, KNEC examiner credentials, French/Coding fluency, or relevant awards."
              value={form.additionalQualifications}
              onChange={(e) => setForm({ ...form, additionalQualifications: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tut-docs" className="flex items-center gap-2">
              <Upload className="size-4 text-primary" />
              Supporting documents (CV, TSC certificate, degree/diploma, National ID)
            </Label>
            <Input
              id="tut-docs"
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
              onChange={handleDocumentsChange}
            />
            {form.supportingDocuments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {form.supportingDocuments.map((doc) => (
                  <span
                    key={doc}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/60 px-2.5 py-1 font-mono text-xs"
                  >
                    <FileCheck2 className="size-3.5 text-primary" />
                    {doc}
                    <button
                      type="button"
                      aria-label={`Remove ${doc}`}
                      onClick={() => removeDocument(doc)}
                      className="ml-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <label
            htmlFor="tut-consent"
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-muted/40 p-4 text-sm"
          >
            <Checkbox
              id="tut-consent"
              checked={form.dataProtectionConsent}
              onCheckedChange={(state) =>
                setForm({ ...form, dataProtectionConsent: state === true })
              }
              className="mt-0.5"
            />
            <span className="leading-relaxed text-muted-foreground">
              <strong className="inline-flex items-center gap-1 text-foreground">
                <ShieldCheck className="size-4 text-primary" /> Data Protection Policy Consent:
              </strong>{" "}
              I confirm that the details and documents provided are accurate, and I consent to
              Centerbolt Technologies Limited processing my personal data for tutor recruitment
              assessment in accordance with the Kenya Data Protection Act, 2019.
            </span>
          </label>
        </div>

        <Button type="submit" size="lg">
          Submit Online Tutor Application
        </Button>
      </form>

      {applications.length > 0 && (
        <section className="space-y-4 rounded-lg border border-primary/40 bg-primary/5 p-6">
          <div className="flex items-center gap-2 text-primary">
            <CheckCircle2 className="size-5" />
            <h3 className="font-display text-xl font-bold">Submitted Applications</h3>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {applications.map((app) => (
              <div
                key={app.reference}
                className="rounded-md border border-border bg-card p-4 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-primary">{app.reference}</span>
                  <span className="text-muted-foreground">{app.submittedAt}</span>
                </div>
                <p className="text-sm font-semibold">
                  {app.fullName} · {app.preferredCurriculum}
                </p>
                <p className="text-muted-foreground">
                  {app.schoolName} ({app.county}, {app.subCounty})
                </p>
                <p>
                  {app.yearsTeaching} yrs teaching · {app.yearsExaminer} yrs examiner
                </p>
                <p>{app.subjectsSummary.join(" · ")}</p>
                <p className="font-mono text-muted-foreground">{app.availabilitySummary}</p>
                <p className="text-muted-foreground">Documents: {app.documents.join(", ")}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
