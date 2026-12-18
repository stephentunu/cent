import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  GraduationCap,
  Info,
  Smartphone,
  Star,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { SubjectPaperSelector } from "@/components/subject-paper-selector";
import { formatKES } from "@/lib/brand";
import {
  applicableLevelsForSubject,
  calculateEvaluationAverage,
  formatSelectedSubjects,
  GENDERS,
  HOMEWORK_SUBJECTS,
  INITIAL_HOMEWORK_MATERIALS,
  KENYAN_COUNTIES,
  MPESA_PAYBILL,
  REGISTRATION_PREREQUISITES,
  STUDENT_GRADES,
  STUDY_TIME_SLOTS,
  TRAINING_MILESTONES,
  TRAINING_SUBJECTS,
  TRAINING_TIMETABLE,
  homeworkUploadSchema,
  studentRegistrationSchema,
  trainerEvaluationSchema,
  type HomeworkMaterial,
  type StudySlotId,
} from "@/lib/careers-training";

type TrainingTab = "prerequisites" | "register" | "homework" | "evaluation" | "timetable";

type SubmittedRegistration = {
  reference: string;
  studentName: string;
  schoolName: string;
  county: string;
  subCounty: string;
  gradeLevel: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  subjectsSummary: string[];
  studySlotLabel: string;
  paymentSummary: string;
  submittedAt: string;
};

type SubmittedEvaluation = {
  id: string;
  evaluatorName: string;
  subjectLabel: string;
  trainerName: string;
  averageScore: number;
  recommend: "Yes" | "No";
  comments: string;
  submittedAt: string;
};

const INITIAL_REG_FORM = {
  studentName: "",
  gender: "",
  schoolName: "",
  county: "",
  subCounty: "",
  gradeLevel: "",
  parentName: "",
  parentPhone: "",
  parentEmail: "",
  selectedPapers: {} as Record<string, string[]>,
  studySlot: "" as "" | StudySlotId,
  paymentMode: "stk" as "stk" | "paybill",
  mpesaPhone: "",
  mpesaAmount: String(MPESA_PAYBILL.defaultTuitionKes),
  paybillReference: "",
};

const INITIAL_EVAL_FORM = {
  evaluatorName: "",
  subjectLabel: "",
  trainerName: "",
  sessionSlot: "afternoon" as StudySlotId,
  clarity: "5",
  mastery: "5",
  pacing: "5",
  engagement: "5",
  recommend: "Yes" as "Yes" | "No",
  comments: "",
};

function triggerTextDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

/**
 * Module 1: Training — covers prerequisites, student registration with M-Pesa,
 * homework upload/download portal, trainer evaluation, and timetable/calendar.
 */
export function TrainingModule() {
  const [activeTab, setActiveTab] = useState<TrainingTab>("register");
  const [regForm, setRegForm] = useState(INITIAL_REG_FORM);
  const [registrations, setRegistrations] = useState<SubmittedRegistration[]>([]);

  const [materials, setMaterials] = useState<HomeworkMaterial[]>(INITIAL_HOMEWORK_MATERIALS);
  const [hwSubjectFilter, setHwSubjectFilter] = useState<string>("all");
  const [hwLevelFilter, setHwLevelFilter] = useState<string>("all");
  const [hwUpload, setHwUpload] = useState({
    uploaderName: "",
    subjectId: "mathematics",
    level: "Form 4",
    title: "",
    notes: "",
    fileName: "",
    fileUrl: "",
    sizeLabel: "",
  });

  const [evalForm, setEvalForm] = useState(INITIAL_EVAL_FORM);
  const [evaluations, setEvaluations] = useState<SubmittedEvaluation[]>([]);
  const [slotFilter, setSlotFilter] = useState<string>("all");

  useEffect(() => {
    const validLevels = applicableLevelsForSubject(hwUpload.subjectId);
    if (!validLevels.includes(hwUpload.level)) {
      setHwUpload((current) => ({ ...current, level: validLevels[0] ?? "All Levels" }));
    }
  }, [hwUpload.subjectId, hwUpload.level]);

  const submitRegistration = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = studentRegistrationSchema.safeParse({
      ...regForm,
      mpesaPhone: regForm.mpesaPhone || regForm.parentPhone,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please complete all required registration fields");
      return;
    }

    const slot = STUDY_TIME_SLOTS.find((item) => item.id === parsed.data.studySlot);
    const refCode = `CB-TRN-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const paymentSummary =
      parsed.data.paymentMode === "stk"
        ? `M-Pesa STK Prompt sent for ${formatKES(parsed.data.mpesaAmount)} to ${parsed.data.mpesaPhone}`
        : `PayBill ${MPESA_PAYBILL.businessNumber} · ${formatKES(parsed.data.mpesaAmount)} · Ref ${parsed.data.paybillReference?.toUpperCase()}`;

    const record: SubmittedRegistration = {
      reference: refCode,
      studentName: parsed.data.studentName,
      schoolName: parsed.data.schoolName,
      county: parsed.data.county,
      subCounty: parsed.data.subCounty,
      gradeLevel: parsed.data.gradeLevel,
      parentName: parsed.data.parentName,
      parentPhone: parsed.data.parentPhone,
      parentEmail: parsed.data.parentEmail,
      subjectsSummary: formatSelectedSubjects(parsed.data.selectedPapers),
      studySlotLabel: slot ? `${slot.label} (${slot.window})` : parsed.data.studySlot,
      paymentSummary,
      submittedAt: new Date().toLocaleDateString("en-KE", { dateStyle: "medium" }),
    };

    setRegistrations((current) => [record, ...current]);
    setRegForm(INITIAL_REG_FORM);
    toast.success(`Student registered (${refCode}). ${paymentSummary}`);
  };

  const handleHomeworkFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      toast.error("File must be 15 MB or smaller");
      return;
    }
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    const fileUrl = URL.createObjectURL(file);
    setHwUpload((current) => ({
      ...current,
      fileName: file.name,
      fileUrl,
      sizeLabel,
    }));
  };

  const submitHomeworkUpload = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = homeworkUploadSchema.safeParse(hwUpload);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your homework upload details");
      return;
    }

    const subjectMeta = TRAINING_SUBJECTS.find((s) => s.id === parsed.data.subjectId);
    const entry: HomeworkMaterial = {
      id: `hw-${crypto.randomUUID()}`,
      subjectId: parsed.data.subjectId,
      subjectLabel: subjectMeta?.label ?? parsed.data.subjectId,
      level: parsed.data.level,
      title: parsed.data.title,
      kind: "submission",
      author: parsed.data.uploaderName,
      uploadedAt: new Date().toISOString().slice(0, 10),
      fileName: parsed.data.fileName,
      sizeLabel: hwUpload.sizeLabel || "12 KB",
      ...(hwUpload.fileUrl ? { downloadUrl: hwUpload.fileUrl } : {}),
      previewContent: `Uploaded by: ${parsed.data.uploaderName}\nSubject: ${subjectMeta?.label ?? parsed.data.subjectId} (${parsed.data.level})\nTitle: ${parsed.data.title}\nNotes: ${parsed.data.notes || "—"}`,
    };

    setMaterials((current) => [entry, ...current]);
    setHwUpload((current) => ({
      ...current,
      uploaderName: "",
      title: "",
      notes: "",
      fileName: "",
      fileUrl: "",
      sizeLabel: "",
    }));
    toast.success("Assignment uploaded to the Homework Portal");
  };

  const downloadMaterial = (item: HomeworkMaterial) => {
    if (item.downloadUrl) {
      const anchor = document.createElement("a");
      anchor.href = item.downloadUrl;
      anchor.download = item.fileName;
      anchor.click();
      return;
    }
    triggerTextDownload(
      item.fileName,
      item.previewContent ?? `${item.subjectLabel} — ${item.level}\n${item.title}`,
    );
  };

  const submitEvaluation = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = trainerEvaluationSchema.safeParse(evalForm);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please complete the evaluation form");
      return;
    }

    const avg = calculateEvaluationAverage(parsed.data);
    const record: SubmittedEvaluation = {
      id: crypto.randomUUID(),
      evaluatorName: parsed.data.evaluatorName,
      subjectLabel: parsed.data.subjectLabel,
      trainerName: parsed.data.trainerName,
      averageScore: avg,
      recommend: parsed.data.recommend,
      comments: parsed.data.comments,
      submittedAt: new Date().toLocaleDateString("en-KE", { dateStyle: "medium" }),
    };
    setEvaluations((current) => [record, ...current]);
    setEvalForm(INITIAL_EVAL_FORM);
    toast.success(`Evaluation recorded (${avg}/5). Thank you for your feedback.`);
  };

  const filteredMaterials = materials.filter((item) => {
    const subjectOk = hwSubjectFilter === "all" || item.subjectId === hwSubjectFilter;
    const levelOk = hwLevelFilter === "all" || item.level === hwLevelFilter;
    return subjectOk && levelOk;
  });

  const filteredTimetable = TRAINING_TIMETABLE.filter(
    (item) => slotFilter === "all" || item.slotId === slotFilter,
  );

  const selectedSubjectSummary = formatSelectedSubjects(regForm.selectedPapers);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Module 1 · Training</p>
          <h2 className="display mt-2 text-3xl md:text-4xl">
            Student onboarding, curriculum &amp; study portals
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Register learners for targeted paper-by-paper coaching, settle tuition via M-Pesa,
            exchange assignments in the Homework Portal, track schedules, and evaluate trainers.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setActiveTab("prerequisites")}
          className="shrink-0"
        >
          <Info className="size-4" /> Pre-registration guide
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TrainingTab)}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="prerequisites">(e) Prerequisites &amp; Guide</TabsTrigger>
          <TabsTrigger value="register">(a) Student Registration</TabsTrigger>
          <TabsTrigger value="homework">(b) Homework Portal</TabsTrigger>
          <TabsTrigger value="evaluation">(c) Trainer Evaluation</TabsTrigger>
          <TabsTrigger value="timetable">(d) Timetable &amp; Calendar</TabsTrigger>
        </TabsList>

        {/* (e) Procedure and Requirements Before Registration */}
        <TabsContent value="prerequisites" className="mt-6 space-y-8">
          <div className="grid gap-5 md:grid-cols-2">
            {REGISTRATION_PREREQUISITES.map((item) => (
              <div
                key={item.step}
                className="floating-card rounded-lg border border-border bg-card p-6"
              >
                <span className="font-mono text-xs text-primary">STEP {item.step}</span>
                <h3 className="font-display mt-2 text-xl font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-border bg-muted/50 p-6">
            <h3 className="font-display text-lg font-bold">Curriculum &amp; Study Slot Summary</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Core examination subjects are structured by individual papers (P1, P2, P3) alongside
              All-Levels tracks for French and Coding.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STUDY_TIME_SLOTS.map((slot) => (
                <div key={slot.id} className="rounded-md border border-border bg-card p-4">
                  <p className="font-mono text-xs uppercase text-primary">{slot.label}</p>
                  <p className="mt-1 font-semibold">{slot.window}</p>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Button type="button" onClick={() => setActiveTab("register")}>
                Proceed to Student Registration <ArrowRight />
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* (a) Student Registration Form */}
        <TabsContent value="register" className="mt-6">
          <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_0.85fr]">
            <form
              onSubmit={submitRegistration}
              className="space-y-8 rounded-lg border border-border bg-card p-6 sm:p-8"
            >
              {/* Student Bio-Data */}
              <fieldset className="space-y-4">
                <legend className="eyebrow">1. Student bio-data</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="trn-student-name">Student full name</Label>
                    <Input
                      id="trn-student-name"
                      placeholder="e.g. Amina Wanjiku Kamau"
                      value={regForm.studentName}
                      maxLength={120}
                      onChange={(e) => setRegForm({ ...regForm, studentName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="trn-gender">Gender</Label>
                    <Select
                      value={regForm.gender}
                      onValueChange={(value) => setRegForm({ ...regForm, gender: value })}
                    >
                      <SelectTrigger id="trn-gender">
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
                    <Label htmlFor="trn-grade">Form / Grade</Label>
                    <Select
                      value={regForm.gradeLevel}
                      onValueChange={(value) => setRegForm({ ...regForm, gradeLevel: value })}
                    >
                      <SelectTrigger id="trn-grade">
                        <SelectValue placeholder="Select Form or Grade" />
                      </SelectTrigger>
                      <SelectContent>
                        {STUDENT_GRADES.map((grade) => (
                          <SelectItem key={grade} value={grade}>
                            {grade}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="trn-school">Name of the school</Label>
                    <Input
                      id="trn-school"
                      placeholder="e.g. Alliance Girls High School"
                      value={regForm.schoolName}
                      maxLength={140}
                      onChange={(e) => setRegForm({ ...regForm, schoolName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="trn-county">School location — County</Label>
                    <Select
                      value={regForm.county}
                      onValueChange={(value) => setRegForm({ ...regForm, county: value })}
                    >
                      <SelectTrigger id="trn-county">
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
                    <Label htmlFor="trn-subcounty">Sub-County</Label>
                    <Input
                      id="trn-subcounty"
                      placeholder="e.g. Kikuyu / Westlands"
                      value={regForm.subCounty}
                      maxLength={80}
                      onChange={(e) => setRegForm({ ...regForm, subCounty: e.target.value })}
                    />
                  </div>
                </div>
              </fieldset>

              {/* Parent / Guardian Contact */}
              <fieldset className="space-y-4 border-t border-border pt-6">
                <legend className="eyebrow">2. Parent / guardian contact</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="trn-parent-name">Parent / guardian full name</Label>
                    <Input
                      id="trn-parent-name"
                      placeholder="e.g. David Kamau"
                      value={regForm.parentName}
                      maxLength={120}
                      onChange={(e) => setRegForm({ ...regForm, parentName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="trn-parent-phone">Mobile contact (Kenya)</Label>
                    <Input
                      id="trn-parent-phone"
                      placeholder="0712345678"
                      value={regForm.parentPhone}
                      maxLength={20}
                      onChange={(e) => setRegForm({ ...regForm, parentPhone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="trn-parent-email">Email address</Label>
                    <Input
                      id="trn-parent-email"
                      type="email"
                      placeholder="parent@example.co.ke"
                      value={regForm.parentEmail}
                      maxLength={255}
                      onChange={(e) => setRegForm({ ...regForm, parentEmail: e.target.value })}
                    />
                  </div>
                </div>
              </fieldset>

              {/* Subjects & Specific Papers */}
              <fieldset className="space-y-4 border-t border-border pt-6">
                <div>
                  <legend className="eyebrow">3. Subjects &amp; specific papers (multi-select)</legend>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Select exact papers (P1, P2, P3) or optional French and Coding tracks.
                  </p>
                </div>
                <SubjectPaperSelector
                  subjects={TRAINING_SUBJECTS}
                  value={regForm.selectedPapers}
                  onChange={(selectedPapers) => setRegForm({ ...regForm, selectedPapers })}
                  idPrefix="student-paper"
                />
              </fieldset>

              {/* Preferred Study Time */}
              <fieldset className="space-y-4 border-t border-border pt-6">
                <legend className="eyebrow">4. Preferred study time (select slot)</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {STUDY_TIME_SLOTS.map((slot) => {
                    const active = regForm.studySlot === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setRegForm({ ...regForm, studySlot: slot.id })}
                        className={`flex cursor-pointer items-center justify-between rounded-lg border p-3.5 text-left transition-colors ${
                          active
                            ? "border-primary bg-primary/10 text-foreground"
                            : "border-border bg-background hover:border-primary/40"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold">{slot.label}</p>
                          <p className="font-mono text-xs text-muted-foreground">{slot.window}</p>
                        </div>
                        <Clock
                          className={`size-4 ${active ? "text-primary" : "text-muted-foreground"}`}
                        />
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Payment Integration */}
              <fieldset className="space-y-4 border-t border-border pt-6">
                <legend className="eyebrow">5. M-Pesa payment integration</legend>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={regForm.paymentMode === "stk" ? "default" : "outline"}
                    onClick={() => setRegForm({ ...regForm, paymentMode: "stk" })}
                  >
                    <Smartphone className="size-4" /> M-Pesa STK Prompt
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={regForm.paymentMode === "paybill" ? "default" : "outline"}
                    onClick={() => setRegForm({ ...regForm, paymentMode: "paybill" })}
                  >
                    PayBill Option ({MPESA_PAYBILL.businessNumber})
                  </Button>
                </div>

                {regForm.paymentMode === "stk" ? (
                  <div className="grid gap-4 rounded-lg bg-inverse p-4 text-inverse-foreground sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="trn-mpesa-phone" className="text-inverse-foreground">
                        Safaricom M-Pesa number
                      </Label>
                      <Input
                        id="trn-mpesa-phone"
                        placeholder={regForm.parentPhone || "0712345678"}
                        value={regForm.mpesaPhone}
                        onChange={(e) => setRegForm({ ...regForm, mpesaPhone: e.target.value })}
                        className="border-inverse-foreground/25 bg-transparent text-inverse-foreground placeholder:text-inverse-foreground/50"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="trn-mpesa-amount" className="text-inverse-foreground">
                        Tuition amount (KES)
                      </Label>
                      <Input
                        id="trn-mpesa-amount"
                        inputMode="numeric"
                        value={regForm.mpesaAmount}
                        onChange={(e) =>
                          setRegForm({
                            ...regForm,
                            mpesaAmount: e.target.value.replace(/[^\d]/g, ""),
                          })
                        }
                        className="border-inverse-foreground/25 bg-transparent text-inverse-foreground"
                      />
                    </div>
                    <p className="font-mono text-xs text-inverse-foreground/70 sm:col-span-2">
                      STK Prompt initiates a Safaricom push to the parent/guardian handset
                      (PayBill {MPESA_PAYBILL.businessNumber}).
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 rounded-lg border border-border bg-muted/50 p-4 sm:grid-cols-2">
                    <div className="space-y-1 text-xs sm:col-span-2">
                      <p className="font-semibold text-foreground">
                        Lipa na M-Pesa · PayBill {MPESA_PAYBILL.businessNumber}
                      </p>
                      <p className="text-muted-foreground">
                        Account Number:{" "}
                        <span className="font-mono font-semibold text-foreground">
                          {MPESA_PAYBILL.accountPrefix}-
                          {(regForm.studentName || "STUDENT")
                            .trim()
                            .split(/\s+/)[0]
                            ?.toUpperCase() || "STUDENT"}
                        </span>
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="trn-paybill-ref">M-Pesa confirmation code</Label>
                      <Input
                        id="trn-paybill-ref"
                        placeholder="e.g. UBK7H4M2P1"
                        value={regForm.paybillReference}
                        maxLength={40}
                        onChange={(e) =>
                          setRegForm({ ...regForm, paybillReference: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="trn-paybill-amt">Amount paid (KES)</Label>
                      <Input
                        id="trn-paybill-amt"
                        inputMode="numeric"
                        value={regForm.mpesaAmount}
                        onChange={(e) =>
                          setRegForm({
                            ...regForm,
                            mpesaAmount: e.target.value.replace(/[^\d]/g, ""),
                          })
                        }
                      />
                    </div>
                  </div>
                )}
              </fieldset>

              <Button type="submit" size="lg" className="w-full sm:w-auto">
                Complete Student Registration <ArrowRight />
              </Button>
            </form>

            {/* Live Selection Summary & Submitted Registrations */}
            <aside className="space-y-6 lg:sticky lg:top-24">
              <div className="rounded-lg border border-border bg-card p-6">
                <p className="eyebrow">Registration summary</p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">Student</dt>
                    <dd className="font-semibold">
                      {regForm.studentName || "Not entered yet"}
                      {regForm.gradeLevel ? ` · ${regForm.gradeLevel}` : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">School &amp; Location</dt>
                    <dd>
                      {regForm.schoolName || "—"}
                      {regForm.county
                        ? ` (${regForm.county}${regForm.subCounty ? `, ${regForm.subCounty}` : ""})`
                        : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Selected subjects &amp; papers</dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">
                      {selectedSubjectSummary.length > 0 ? (
                        selectedSubjectSummary.map((item) => (
                          <Badge key={item} variant="secondary">
                            {item}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground">None selected yet</span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Preferred study slot</dt>
                    <dd>
                      {STUDY_TIME_SLOTS.find((s) => s.id === regForm.studySlot)?.window ??
                        "Not selected"}
                    </dd>
                  </div>
                </dl>
              </div>

              {registrations.length > 0 && (
                <div className="space-y-3 rounded-lg border border-primary/40 bg-primary/5 p-6">
                  <div className="flex items-center gap-2 text-primary">
                    <CheckCircle2 className="size-5" />
                    <p className="font-display font-bold">Confirmed Registrations</p>
                  </div>
                  {registrations.map((reg) => (
                    <div
                      key={reg.reference}
                      className="rounded-md border border-border bg-card p-4 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-primary">
                          {reg.reference}
                        </span>
                        <span className="text-muted-foreground">{reg.submittedAt}</span>
                      </div>
                      <p className="text-sm font-semibold">
                        {reg.studentName} ({reg.gradeLevel})
                      </p>
                      <p className="text-muted-foreground">
                        {reg.schoolName} · {reg.county}, {reg.subCounty}
                      </p>
                      <p>{reg.subjectsSummary.join(" · ")}</p>
                      <p className="font-mono text-muted-foreground">{reg.studySlotLabel}</p>
                      <p className="text-primary">{reg.paymentSummary}</p>
                    </div>
                  ))}
                </div>
              )}
            </aside>
          </div>
        </TabsContent>

        {/* (b) Homework Upload & Download Portal */}
        <TabsContent value="homework" className="mt-6 space-y-8">
          <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_0.85fr]">
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl font-bold">Study Materials &amp; Assignments</h3>
                  <p className="text-sm text-muted-foreground">
                    Organized by subject and applicable Form / Grade level.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Select value={hwSubjectFilter} onValueChange={setHwSubjectFilter}>
                    <SelectTrigger className="w-[165px]" aria-label="Filter homework by subject">
                      <SelectValue placeholder="All subjects" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All subjects</SelectItem>
                      {HOMEWORK_SUBJECTS.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={hwLevelFilter} onValueChange={setHwLevelFilter}>
                    <SelectTrigger className="w-[155px]" aria-label="Filter homework by level">
                      <SelectValue placeholder="All levels" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All levels</SelectItem>
                      <SelectItem value="Form 4">Form 4</SelectItem>
                      <SelectItem value="Grade 12">Grade 12</SelectItem>
                      <SelectItem value="Grade 11">Grade 11</SelectItem>
                      <SelectItem value="Grade 10">Grade 10</SelectItem>
                      <SelectItem value="All Levels">All Levels</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="divide-y divide-border rounded-lg border border-border bg-card">
                {filteredMaterials.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">{item.subjectLabel}</Badge>
                        <Badge variant="secondary">{item.level}</Badge>
                        <Badge variant={item.kind === "submission" ? "default" : "outline"}>
                          {item.kind === "submission" ? "Student Upload" : "Assignment"}
                        </Badge>
                      </div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="font-mono text-xs text-muted-foreground">
                        <FileText className="mr-1 inline size-3.5" />
                        {item.fileName} · {item.sizeLabel} · {item.author} · {item.uploadedAt}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      onClick={() => downloadMaterial(item)}
                    >
                      <Download className="size-4" /> Download
                    </Button>
                  </div>
                ))}
                {!filteredMaterials.length && (
                  <p className="p-8 text-center text-sm text-muted-foreground">
                    No materials match the selected subject and level filter.
                  </p>
                )}
              </div>

              {/* Subject Coverage Reference */}
              <div className="rounded-lg border border-border bg-card overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Applicable Forms / Grades</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {HOMEWORK_SUBJECTS.map((subject) => (
                      <TableRow key={subject.id}>
                        <TableCell className="font-medium">{subject.label}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {subject.applicableLevels.join(", ")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            <form
              onSubmit={submitHomeworkUpload}
              className="space-y-4 rounded-lg border border-border bg-card p-6 lg:sticky lg:top-24"
            >
              <div className="flex items-center gap-2">
                <Upload className="size-5 text-primary" />
                <h3 className="font-display text-xl font-bold">Upload Homework</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Submit completed assignments or study files tagged by subject and grade level.
              </p>

              <div className="space-y-1.5">
                <Label htmlFor="hw-uploader">Student / uploader name</Label>
                <Input
                  id="hw-uploader"
                  placeholder="e.g. Brian Ochieng"
                  value={hwUpload.uploaderName}
                  maxLength={120}
                  onChange={(e) => setHwUpload({ ...hwUpload, uploaderName: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="hw-subject">Subject</Label>
                  <Select
                    value={hwUpload.subjectId}
                    onValueChange={(value) => setHwUpload({ ...hwUpload, subjectId: value })}
                  >
                    <SelectTrigger id="hw-subject">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HOMEWORK_SUBJECTS.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="hw-level">Form / Grade</Label>
                  <Select
                    value={hwUpload.level}
                    onValueChange={(value) => setHwUpload({ ...hwUpload, level: value })}
                  >
                    <SelectTrigger id="hw-level">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {applicableLevelsForSubject(hwUpload.subjectId).map((lvl) => (
                        <SelectItem key={lvl} value={lvl}>
                          {lvl}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hw-title">Assignment title</Label>
                <Input
                  id="hw-title"
                  placeholder="e.g. Mathematics P2 Vectors Solutions"
                  value={hwUpload.title}
                  maxLength={160}
                  onChange={(e) => setHwUpload({ ...hwUpload, title: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hw-notes">Notes for tutor (optional)</Label>
                <Textarea
                  id="hw-notes"
                  rows={2}
                  maxLength={500}
                  value={hwUpload.notes}
                  onChange={(e) => setHwUpload({ ...hwUpload, notes: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hw-file">Attachment (PDF, DOCX, Image, ZIP, TXT · max 15 MB)</Label>
                <Input
                  id="hw-file"
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip,.txt"
                  onChange={handleHomeworkFileChange}
                />
                {hwUpload.fileName && (
                  <p className="font-mono text-xs text-primary">
                    Ready: {hwUpload.fileName} ({hwUpload.sizeLabel})
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full">
                <Upload className="size-4" /> Submit to Portal
              </Button>
            </form>
          </div>
        </TabsContent>

        {/* (c) Evaluation of Trainer */}
        <TabsContent value="evaluation" className="mt-6">
          <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <form
              onSubmit={submitEvaluation}
              className="space-y-5 rounded-lg border border-border bg-card p-6 sm:p-8"
            >
              <div>
                <p className="eyebrow">Post-session quality assurance</p>
                <h3 className="font-display mt-1 text-2xl font-bold">Evaluation of Trainer</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Rate your online trainer after a live session to help us maintain high teaching
                  standards.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="eval-name">Student or parent name</Label>
                  <Input
                    id="eval-name"
                    placeholder="Your name"
                    value={evalForm.evaluatorName}
                    maxLength={120}
                    onChange={(e) => setEvalForm({ ...evalForm, evaluatorName: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="eval-trainer">Trainer name</Label>
                  <Input
                    id="eval-trainer"
                    placeholder="e.g. Mr. Kiprop / Ms. Atieno"
                    value={evalForm.trainerName}
                    maxLength={120}
                    onChange={(e) => setEvalForm({ ...evalForm, trainerName: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="eval-subject">Subject</Label>
                  <Select
                    value={evalForm.subjectLabel}
                    onValueChange={(value) => setEvalForm({ ...evalForm, subjectLabel: value })}
                  >
                    <SelectTrigger id="eval-subject">
                      <SelectValue placeholder="Choose subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {TRAINING_SUBJECTS.map((s) => (
                        <SelectItem key={s.id} value={s.label}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="eval-slot">Session slot attended</Label>
                  <Select
                    value={evalForm.sessionSlot}
                    onValueChange={(value) =>
                      setEvalForm({ ...evalForm, sessionSlot: value as StudySlotId })
                    }
                  >
                    <SelectTrigger id="eval-slot">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STUDY_TIME_SLOTS.map((slot) => (
                        <SelectItem key={slot.id} value={slot.id}>
                          {slot.label} ({slot.window})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["clarity", "Clarity of explanation (1–5)"],
                    ["mastery", "CBE / IGCSE paper mastery (1–5)"],
                    ["pacing", "Time & pacing management (1–5)"],
                    ["engagement", "Student engagement & feedback (1–5)"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="space-y-1.5">
                    <Label htmlFor={`eval-${key}`}>{label}</Label>
                    <Select
                      value={evalForm[key]}
                      onValueChange={(value) => setEvalForm({ ...evalForm, [key]: value })}
                    >
                      <SelectTrigger id={`eval-${key}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {["5", "4", "3", "2", "1"].map((score) => (
                          <SelectItem key={score} value={score}>
                            {score} / 5
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="eval-recommend">Would you recommend this trainer?</Label>
                <Select
                  value={evalForm.recommend}
                  onValueChange={(value) =>
                    setEvalForm({ ...evalForm, recommend: value as "Yes" | "No" })
                  }
                >
                  <SelectTrigger id="eval-recommend" className="w-[160px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="eval-comments">Feedback &amp; suggestions</Label>
                <Textarea
                  id="eval-comments"
                  rows={4}
                  maxLength={1000}
                  placeholder="Share what worked well and anything to improve in upcoming sessions…"
                  value={evalForm.comments}
                  onChange={(e) => setEvalForm({ ...evalForm, comments: e.target.value })}
                />
              </div>

              <Button type="submit">
                <ClipboardCheck className="size-4" /> Submit Evaluation
              </Button>
            </form>

            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-card p-6">
                <p className="eyebrow">Recent evaluations</p>
                <div className="mt-4 space-y-3">
                  {evaluations.map((ev) => (
                    <div key={ev.id} className="rounded-md border border-border p-4 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">
                          {ev.trainerName} · {ev.subjectLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-primary">
                          <Star className="size-3.5 fill-primary" /> {ev.averageScore}/5
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">{ev.comments}</p>
                      <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                        By {ev.evaluatorName} · Recommend: {ev.recommend} · {ev.submittedAt}
                      </p>
                    </div>
                  ))}
                  {!evaluations.length && (
                    <p className="text-sm text-muted-foreground">
                      No trainer evaluations submitted in this session yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* (d) Timetable & Calendar of Activities */}
        <TabsContent value="timetable" className="mt-6 space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-bold">Class Timetable</h3>
                <p className="text-sm text-muted-foreground">
                  Aligned to the four daily study time windows (EAT).
                </p>
              </div>
              <Select value={slotFilter} onValueChange={setSlotFilter}>
                <SelectTrigger className="w-[220px]" aria-label="Filter timetable by study slot">
                  <SelectValue placeholder="All time slots" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All study slots</SelectItem>
                  {STUDY_TIME_SLOTS.map((slot) => (
                    <SelectItem key={slot.id} value={slot.id}>
                      {slot.label} ({slot.window})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-lg border border-border bg-card overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time Window (EAT)</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Subjects &amp; Papers</TableHead>
                    <TableHead>Target Levels</TableHead>
                    <TableHead>Format</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTimetable.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">
                        {row.timeWindow}
                      </TableCell>
                      <TableCell className="text-sm">{row.days}</TableCell>
                      <TableCell>
                        <p className="font-semibold">{row.subject}</p>
                        <p className="text-xs text-muted-foreground">{row.papers}</p>
                      </TableCell>
                      <TableCell className="text-sm">{row.levels}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{row.format}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-5 text-primary" />
              <h3 className="font-display text-2xl font-bold">Calendar of Training Milestones</h3>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {TRAINING_MILESTONES.map((milestone) => (
                <div
                  key={milestone.dateRange}
                  className="floating-card rounded-lg border border-border bg-card p-5"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-primary">
                    <GraduationCap className="size-3.5" /> {milestone.dateRange}
                  </span>
                  <h4 className="font-display mt-2 font-bold">{milestone.title}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {milestone.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
