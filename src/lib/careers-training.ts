import { z } from "zod";
import { mpesaSchema } from "@/lib/brand";

/**
 * Shared constants, reference schedules, and Zod validation schemas for
 * Centerbolt's Training & Careers modules.
 */

export const KENYAN_PHONE_REGEX = /^(?:254|0)(7|1)\d{8}$/;

export const GENDERS = ["Male", "Female", "Prefer not to say"] as const;

export const STUDENT_GRADES = [
  "Form 4",
  "Grade 12",
  "Grade 11",
  "Grade 10",
  "All Levels (French / Coding)",
] as const;

export const CORE_GRADE_LEVELS = ["Form 4", "Grade 12", "Grade 11", "Grade 10"] as const;

export const STUDY_TIME_SLOTS = [
  { id: "early-morning", label: "Early Morning", window: "7:00 – 10:00 am" },
  { id: "mid-morning", label: "Mid Morning", window: "10:00 am – 1:00 pm" },
  { id: "afternoon", label: "Afternoon", window: "1:00 – 5:00 pm" },
  { id: "evening", label: "Evening", window: "5:00 – 7:00 pm" },
] as const;

export type StudySlotId = (typeof STUDY_TIME_SLOTS)[number]["id"];

export interface TrainingSubjectOption {
  id: string;
  label: string;
  category: "core" | "optional";
  papers: readonly string[];
  applicableLevels: readonly string[];
}

export const TRAINING_SUBJECTS: readonly TrainingSubjectOption[] = [
  {
    id: "english",
    label: "English",
    category: "core",
    papers: ["P1", "P2", "P3"],
    applicableLevels: CORE_GRADE_LEVELS,
  },
  {
    id: "kiswahili",
    label: "Kiswahili",
    category: "core",
    papers: ["P1", "P2", "P3"],
    applicableLevels: CORE_GRADE_LEVELS,
  },
  {
    id: "mathematics",
    label: "Mathematics",
    category: "core",
    papers: ["P1", "P2"],
    applicableLevels: CORE_GRADE_LEVELS,
  },
  {
    id: "chemistry",
    label: "Chemistry",
    category: "core",
    papers: ["P1", "P2", "P3"],
    applicableLevels: CORE_GRADE_LEVELS,
  },
  {
    id: "physics",
    label: "Physics",
    category: "core",
    papers: ["P1", "P2", "P3"],
    applicableLevels: CORE_GRADE_LEVELS,
  },
  {
    id: "biology",
    label: "Biology",
    category: "core",
    papers: ["P1", "P2", "P3"],
    applicableLevels: CORE_GRADE_LEVELS,
  },
  {
    id: "french",
    label: "French",
    category: "optional",
    papers: ["French Track"],
    applicableLevels: ["All Levels"],
  },
  {
    id: "coding",
    label: "Coding",
    category: "optional",
    papers: ["Coding Track"],
    applicableLevels: ["All Levels"],
  },
] as const;

export const TUTOR_SUBJECTS = TRAINING_SUBJECTS.filter((s) => s.category === "core");

export const HOMEWORK_SUBJECTS = TRAINING_SUBJECTS.map((s) => ({
  id: s.id,
  label: s.label,
  applicableLevels: s.applicableLevels,
}));

/** Return valid grade/form options for a given homework portal subject. */
export function applicableLevelsForSubject(subjectId: string): readonly string[] {
  return TRAINING_SUBJECTS.find((item) => item.id === subjectId)?.applicableLevels ?? CORE_GRADE_LEVELS;
}

export const KENYAN_COUNTIES = [
  "Baringo",
  "Bomet",
  "Bungoma",
  "Busia",
  "Elgeyo-Marakwet",
  "Embu",
  "Garissa",
  "Homa Bay",
  "Isiolo",
  "Kajiado",
  "Kakamega",
  "Kericho",
  "Kiambu",
  "Kilifi",
  "Kirinyaga",
  "Kisii",
  "Kisumu",
  "Kitui",
  "Kwale",
  "Laikipia",
  "Lamu",
  "Machakos",
  "Makueni",
  "Mandera",
  "Marsabit",
  "Meru",
  "Migori",
  "Mombasa",
  "Murang'a",
  "Nairobi City",
  "Nakuru",
  "Nandi",
  "Narok",
  "Nyamira",
  "Nyandarua",
  "Nyeri",
  "Samburu",
  "Siaya",
  "Taita-Taveta",
  "Tana River",
  "Tharaka-Nithi",
  "Trans Nzoia",
  "Turkana",
  "Uasin Gishu",
  "Vihiga",
  "Wajir",
  "West Pokot",
] as const;

export const REGISTRATION_PREREQUISITES = [
  {
    step: "01",
    title: "Confirm student & school details",
    detail:
      "Have the student's full name, current Form or Grade (Form 4, Grade 10–12, or All Levels for French/Coding), school name, and County / Sub-County ready.",
  },
  {
    step: "02",
    title: "Parent or guardian contact",
    detail:
      "A parent or guardian must provide an active Safaricom mobile number and email address for fee notifications, timetable updates, and progress reports.",
  },
  {
    step: "03",
    title: "Select subjects, papers & study slot",
    detail:
      "Choose core exam subjects down to the exact paper (P1, P2, P3), optional French or Coding tracks, and one preferred daily study window.",
  },
  {
    step: "04",
    title: "Device, internet & M-Pesa readiness",
    detail:
      "Ensure access to a laptop, desktop, or tablet with reliable internet for live sessions, and confirm tuition settlement via M-Pesa STK Prompt or PayBill 400200.",
  },
] as const;

export const MPESA_PAYBILL = {
  businessNumber: "400200",
  accountPrefix: "CB-TRN",
  defaultTuitionKes: 4500,
} as const;

export const studentRegistrationSchema = z
  .object({
    studentName: z.string().trim().min(3, "Enter the student's full name").max(120),
    gender: z.enum(GENDERS, { errorMap: () => ({ message: "Select gender" }) }),
    schoolName: z.string().trim().min(2, "Enter the school name").max(140),
    county: z.string().trim().min(2, "Select or enter the county").max(80),
    subCounty: z.string().trim().min(2, "Enter the sub-county").max(80),
    gradeLevel: z.enum(STUDENT_GRADES, { errorMap: () => ({ message: "Select Form / Grade" }) }),
    parentName: z.string().trim().min(3, "Enter parent or guardian name").max(120),
    parentPhone: z
      .string()
      .trim()
      .regex(KENYAN_PHONE_REGEX, "Use a valid Safaricom number, e.g. 0712345678"),
    parentEmail: z.string().trim().email("Enter a valid email address").max(255),
    selectedPapers: z
      .record(z.string(), z.array(z.string()))
      .refine((map) => Object.values(map).some((papers) => papers.length > 0), {
        message: "Select at least one subject paper or optional track",
      }),
    studySlot: z.enum(["early-morning", "mid-morning", "afternoon", "evening"], {
      errorMap: () => ({ message: "Choose a preferred study time slot" }),
    }),
    paymentMode: z.enum(["stk", "paybill"]),
    mpesaPhone: z.string().trim().optional(),
    mpesaAmount: z.coerce.number().int().min(1, "Enter tuition amount").max(250_000),
    paybillReference: z.string().trim().max(40).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMode === "stk") {
      const check = mpesaSchema.safeParse({
        phone: data.mpesaPhone ?? "",
        amount: data.mpesaAmount,
      });
      if (!check.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["mpesaPhone"],
          message: check.error.issues[0]?.message ?? "Enter a valid M-Pesa phone number",
        });
      }
    } else if (!data.paybillReference || data.paybillReference.trim().length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["paybillReference"],
        message: "Enter the M-Pesa confirmation code (e.g. UBK7H4M2P1)",
      });
    }
  });

export type StudentRegistrationInput = z.infer<typeof studentRegistrationSchema>;

export const homeworkUploadSchema = z
  .object({
    uploaderName: z.string().trim().min(2, "Enter your name").max(120),
    subjectId: z.string().min(1, "Choose a subject"),
    level: z.string().min(1, "Choose applicable Form / Grade"),
    title: z.string().trim().min(4, "Give the assignment a descriptive title").max(160),
    notes: z.string().trim().max(500).optional(),
    fileName: z.string().min(1, "Attach a study file or completed assignment"),
  })
  .refine(
    (data) => applicableLevelsForSubject(data.subjectId).includes(data.level),
    {
      path: ["level"],
      message: "Selected Form / Grade is not valid for this subject",
    },
  );

export type HomeworkMaterial = {
  id: string;
  subjectId: string;
  subjectLabel: string;
  level: string;
  title: string;
  kind: "assignment" | "submission";
  author: string;
  uploadedAt: string;
  fileName: string;
  sizeLabel: string;
  downloadUrl?: string;
  previewContent?: string;
};

export const INITIAL_HOMEWORK_MATERIALS: HomeworkMaterial[] = [
  {
    id: "hw-eng-1",
    subjectId: "english",
    subjectLabel: "English",
    level: "Form 4",
    title: "Paper 1 & 2 — Functional Writing & Cloze Passage Drill",
    kind: "assignment",
    author: "Centerbolt Academic Desk",
    uploadedAt: "2026-12-10",
    fileName: "English_Form4_P1_P2_Drill.txt",
    sizeLabel: "4 KB",
    previewContent:
      "CENTERBOLT TRAINING PORTAL — ENGLISH (FORM 4)\nPapers Covered: P1 (Functional Writing), P2 (Comprehension & Grammar)\n\nTask 1: Draft an official inquiry letter to a county ICT office (300 words).\nTask 2: Complete the attached cloze test and rewrite exercises.\nSubmit via the Homework Upload tab before Friday 5:00 pm EAT.",
  },
  {
    id: "hw-kis-1",
    subjectId: "kiswahili",
    subjectLabel: "Kiswahili",
    level: "Form 4",
    title: "Karatasi ya 1 & 2 — Insha za Kiuamilifu na Lugha",
    kind: "assignment",
    author: "Centerbolt Academic Desk",
    uploadedAt: "2026-12-11",
    fileName: "Kiswahili_Form4_K1_K2.txt",
    sizeLabel: "4 KB",
    previewContent:
      "CENTERBOLT TRAINING PORTAL — KISWAHILI (FORM 4)\nMada: Insha ya Ripoti na Matumizi ya Lugha (P1, P2, P3)\n\nZoezi: Andika ripoti fupi kuhusu matumizi ya teknolojia shuleni.\nHakikisha umetumia msamiati sahihi na muundo wa ripoti.",
  },
  {
    id: "hw-math-1",
    subjectId: "mathematics",
    subjectLabel: "Mathematics",
    level: "Grade 11",
    title: "Paper 1 & 2 — Quadratic Functions, Vectors & Trigonometry",
    kind: "assignment",
    author: "Centerbolt Academic Desk",
    uploadedAt: "2026-12-12",
    fileName: "Mathematics_Grade11_P1_P2.txt",
    sizeLabel: "5 KB",
    previewContent:
      "CENTERBOLT TRAINING PORTAL — MATHEMATICS (GRADE 11)\nPapers: P1, P2\n\nSolve all 8 structured problems showing complete working steps.\nFocus areas: Vectors in 2D, Quadratic inequalities, and Sine/Cosine rules.",
  },
  {
    id: "hw-phy-1",
    subjectId: "physics",
    subjectLabel: "Physics",
    level: "Grade 12",
    title: "Paper 2 & 3 — Electromagnetic Induction & Practical Error Analysis",
    kind: "assignment",
    author: "Centerbolt Academic Desk",
    uploadedAt: "2026-12-12",
    fileName: "Physics_Grade12_P2_P3.txt",
    sizeLabel: "4 KB",
    previewContent:
      "CENTERBOLT TRAINING PORTAL — PHYSICS (GRADE 12)\nPapers: P1, P2, P3\n\nComplete the graph plotting exercise and determine slope uncertainty to 3 significant figures.",
  },
  {
    id: "hw-chem-1",
    subjectId: "chemistry",
    subjectLabel: "Chemistry",
    level: "Grade 10",
    title: "Paper 1 & 3 — Stoichiometry & Volumetric Titration Worksheet",
    kind: "assignment",
    author: "Centerbolt Academic Desk",
    uploadedAt: "2026-12-13",
    fileName: "Chemistry_Grade10_P1_P3.txt",
    sizeLabel: "4 KB",
    previewContent:
      "CENTERBOLT TRAINING PORTAL — CHEMISTRY (GRADE 10)\nPapers: P1, P2, P3\n\nBalance all ionic equations and calculate molarity from the sample titration table.",
  },
  {
    id: "hw-bio-1",
    subjectId: "biology",
    subjectLabel: "Biology",
    level: "Form 4",
    title: "Paper 2 & 3 — Genetics, Ecology & Dichotomous Keys",
    kind: "assignment",
    author: "Centerbolt Academic Desk",
    uploadedAt: "2026-12-14",
    fileName: "Biology_Form4_P2_P3.txt",
    sizeLabel: "4 KB",
    previewContent:
      "CENTERBOLT TRAINING PORTAL — BIOLOGY (FORM 4)\nPapers: P1, P2, P3\n\nConstruct genetic crosses and answer the structured essay on nitrogen cycling.",
  },
  {
    id: "hw-fre-1",
    subjectId: "french",
    subjectLabel: "French",
    level: "All Levels",
    title: "Conversational Foundations, Verbs & Oral Comprehension Guide",
    kind: "assignment",
    author: "Centerbolt Languages Track",
    uploadedAt: "2026-12-14",
    fileName: "French_AllLevels_Workbook.txt",
    sizeLabel: "3 KB",
    previewContent:
      "CENTERBOLT TRAINING PORTAL — FRENCH (ALL LEVELS)\n\nPractice greetings, present tense conjugations (-er, -ir, -re), and short dialogue prompts.",
  },
  {
    id: "hw-cod-1",
    subjectId: "coding",
    subjectLabel: "Coding",
    level: "All Levels",
    title: "Python Problem Solving & Web Foundations Lab 01",
    kind: "assignment",
    author: "Centerbolt Engineering Mentors",
    uploadedAt: "2026-12-15",
    fileName: "Coding_AllLevels_Lab01.txt",
    sizeLabel: "4 KB",
    previewContent:
      "CENTERBOLT TRAINING PORTAL — CODING (ALL LEVELS)\n\nBuild a clean CLI student grade calculator in Python and style a responsive summary page in HTML/CSS.",
  },
];

export const trainerEvaluationSchema = z.object({
  evaluatorName: z.string().trim().min(2, "Enter your name").max(120),
  subjectLabel: z.string().trim().min(2, "Select the subject").max(80),
  trainerName: z.string().trim().min(2, "Enter the trainer's name").max(120),
  sessionSlot: z.enum(["early-morning", "mid-morning", "afternoon", "evening"]),
  clarity: z.coerce.number().int().min(1).max(5),
  mastery: z.coerce.number().int().min(1).max(5),
  pacing: z.coerce.number().int().min(1).max(5),
  engagement: z.coerce.number().int().min(1).max(5),
  recommend: z.enum(["Yes", "No"]),
  comments: z.string().trim().min(10, "Share a brief comment (at least 10 characters)").max(1000),
});

export type TrainerEvaluationInput = z.infer<typeof trainerEvaluationSchema>;

/** Compute the rounded 1-decimal mean score across the four trainer evaluation dimensions. */
export function calculateEvaluationAverage(scores: {
  clarity: number;
  mastery: number;
  pacing: number;
  engagement: number;
}): number {
  const total = scores.clarity + scores.mastery + scores.pacing + scores.engagement;
  return Math.round((total / 4) * 10) / 10;
}

export interface TimetableSession {
  id: string;
  slotId: StudySlotId;
  timeWindow: string;
  days: string;
  subject: string;
  papers: string;
  levels: string;
  format: string;
}

export const TRAINING_TIMETABLE: readonly TimetableSession[] = [
  {
    id: "tt-1",
    slotId: "early-morning",
    timeWindow: "7:00 – 10:00 am",
    days: "Mon, Wed, Fri",
    subject: "Mathematics & Physics",
    papers: "Math P1/P2 · Physics P1/P2/P3",
    levels: "Form 4, Grade 10–12",
    format: "Live Interactive Cohort",
  },
  {
    id: "tt-2",
    slotId: "mid-morning",
    timeWindow: "10:00 am – 1:00 pm",
    days: "Tue, Thu, Sat",
    subject: "English & Kiswahili",
    papers: "English P1–P3 · Kiswahili P1–P3",
    levels: "Form 4, Grade 10–12",
    format: "Live Interactive Cohort",
  },
  {
    id: "tt-3",
    slotId: "afternoon",
    timeWindow: "1:00 – 5:00 pm",
    days: "Mon – Fri",
    subject: "Chemistry & Biology",
    papers: "Chem P1–P3 · Biology P1–P3",
    levels: "Form 4, Grade 10–12",
    format: "Concept Clinics & Lab Prep",
  },
  {
    id: "tt-4",
    slotId: "evening",
    timeWindow: "5:00 – 7:00 pm",
    days: "Mon – Fri",
    subject: "French, Coding & Revision Clinics",
    papers: "All Tracks & Exam Paper Drills",
    levels: "All Levels & Form 4 / Grade 10–12",
    format: "After-School Guided Sessions",
  },
];

export const TRAINING_MILESTONES = [
  {
    dateRange: "Week 1",
    title: "Onboarding, Tech Check & Baseline Diagnostic",
    detail: "Verify audio/video setup, orient students on the Homework Portal, and benchmark current paper readiness.",
  },
  {
    dateRange: "Weeks 2–4",
    title: "Core Paper Mastery & Weekly Assignments",
    detail: "Structured coverage of P1, P2, and P3 topics with marked weekly homework uploads and tutor feedback.",
  },
  {
    dateRange: "Week 5",
    title: "Mid-Cycle Mock Clinic & Practical Review",
    detail: "Timed paper simulations for Mathematics, Sciences, and Languages, plus French & Coding project sprints.",
  },
  {
    dateRange: "Week 6",
    title: "Parent Progress Briefing & Trainer Evaluations",
    detail: "Individual performance summaries sent to parents/guardians alongside end-of-cycle trainer evaluations.",
  },
] as const;

export const TUTOR_REQUIREMENTS = [
  "Minimum of 5 years of teaching experience.",
  "Stable, high-speed internet connection.",
  "Must be a registered teacher by the Teachers Service Commission (TSC).",
  "Excellent communication and digital skills.",
  "Familiarity with CBE / IGCSE curricula.",
  "Reliable computer or laptop with a working webcam and clear microphone.",
  "Kenyan citizen aged over 25 years, graduated from a recognized college or university, holding a valid National ID.",
] as const;

export const APPLICATION_PROCEDURE_STEPS = [
  {
    step: "1",
    title: "Read the requirements carefully",
    detail: "Verify that you meet all TSC, teaching experience, curriculum, age, and hardware requirements.",
  },
  {
    step: "2",
    title: "Fill in the online application form",
    detail: "Provide accurate bio-data, school history, subject/paper specialization, connectivity, and availability.",
  },
  {
    step: "3",
    title: "Upload the necessary supporting documents",
    detail: "Attach your CV, TSC registration certificate, academic certificates, and National ID.",
  },
  {
    step: "4",
    title: "Consent to the Data Protection policy and submit",
    detail: "Review and accept Centerbolt's Kenya Data Protection Act (2019) notice before submitting.",
  },
] as const;

export const EDUCATION_LEVELS = [
  "Diploma in Education",
  "Bachelor of Education (B.Ed.)",
  "B.Sc. / B.A. with PGDE",
  "Master's Degree in Education / Subject Area",
  "Doctorate (PhD)",
] as const;

export const CURRICULUM_OPTIONS = ["CBE", "IGCSE", "Both"] as const;
export const INTERNET_OPTIONS = ["None", "Strong", "Very Strong"] as const;
export const YES_NO_OPTIONS = ["Yes", "No"] as const;
export const AVAILABILITY_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const tutorApplicationSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name").max(120),
  gender: z.enum(GENDERS, { errorMap: () => ({ message: "Select gender" }) }),
  schoolName: z.string().trim().min(2, "Enter your current or most recent school").max(140),
  county: z.string().trim().min(2, "Select or enter county").max(80),
  subCounty: z.string().trim().min(2, "Enter sub-county").max(80),
  email: z.string().trim().email("Enter a valid email address").max(255),
  phone: z
    .string()
    .trim()
    .regex(KENYAN_PHONE_REGEX, "Use a valid Kenyan mobile number, e.g. 0712345678"),
  highestEducation: z.string().trim().min(2, "Select your highest education level").max(120),
  preferredCurriculum: z.enum(CURRICULUM_OPTIONS, {
    errorMap: () => ({ message: "Choose CBE, IGCSE, or Both" }),
  }),
  subjectPapers: z
    .record(z.string(), z.array(z.string()))
    .refine((map) => Object.values(map).some((papers) => papers.length > 0), {
      message: "Select at least one subject and paper specialization",
    }),
  yearsTeaching: z.coerce
    .number({ invalid_type_error: "Enter years of teaching experience" })
    .min(5, "Minimum of 5 years of teaching experience is required")
    .max(60),
  yearsExaminer: z.coerce
    .number({ invalid_type_error: "Enter years as an examiner" })
    .min(0, "Years as an examiner cannot be negative")
    .max(60),
  audiovisualSetup: z
    .string()
    .trim()
    .min(10, "Describe your laptop, webcam, microphone, and backup power setup")
    .max(1000),
  internetReliability: z.enum(INTERNET_OPTIONS, {
    errorMap: () => ({ message: "Select internet connectivity level" }),
  }),
  onMarkingCapability: z.enum(YES_NO_OPTIONS, {
    errorMap: () => ({ message: "Indicate on-marking of assignment capability" }),
  }),
  availabilityDays: z.array(z.string()).min(1, "Select at least one available day"),
  availabilitySlots: z.array(z.string()).min(1, "Select at least one preferred time slot"),
  additionalQualifications: z.string().trim().max(2000).optional(),
  supportingDocuments: z.array(z.string()).min(1, "Attach at least one supporting document (e.g. CV / TSC certificate)"),
  dataProtectionConsent: z.literal(true, {
    errorMap: () => ({ message: "Consent to the Data Protection policy is required before submitting" }),
  }),
});

export type TutorApplicationInput = z.infer<typeof tutorApplicationSchema>;

/** Summarize a subject->papers record into human-readable labels like "English (P1, P2)". */
export function formatSelectedSubjects(selected: Record<string, string[]>): string[] {
  return Object.entries(selected)
    .filter(([, papers]) => papers.length > 0)
    .map(([subjectId, papers]) => {
      const label = TRAINING_SUBJECTS.find((s) => s.id === subjectId)?.label ?? subjectId;
      return `${label} (${papers.join(", ")})`;
    });
}
