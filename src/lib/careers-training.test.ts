import { describe, expect, it } from "vitest";
import {
  applicableLevelsForSubject,
  calculateEvaluationAverage,
  formatSelectedSubjects,
  homeworkUploadSchema,
  studentRegistrationSchema,
  trainerEvaluationSchema,
  tutorApplicationSchema,
} from "./careers-training";

describe("Training module rules", () => {
  it("maps core subjects to Form 4 / Grade 10-12 and optional tracks to All Levels", () => {
    expect(applicableLevelsForSubject("mathematics")).toEqual([
      "Form 4",
      "Grade 12",
      "Grade 11",
      "Grade 10",
    ]);
    expect(applicableLevelsForSubject("french")).toEqual(["All Levels"]);
    expect(applicableLevelsForSubject("coding")).toEqual(["All Levels"]);
  });

  it("validates student registration with M-Pesa STK Prompt and paper selection", () => {
    const valid = studentRegistrationSchema.safeParse({
      studentName: "Amina Wanjiku",
      gender: "Female",
      schoolName: "Kenya High School",
      county: "Nairobi City",
      subCounty: "Dagoretti",
      gradeLevel: "Form 4",
      parentName: "David Kamau",
      parentPhone: "0712345678",
      parentEmail: "parent@example.co.ke",
      selectedPapers: { mathematics: ["P1", "P2"], coding: ["Coding Track"] },
      studySlot: "evening",
      paymentMode: "stk",
      mpesaPhone: "254712345678",
      mpesaAmount: 4500,
    });
    expect(valid.success).toBe(true);

    const noPapers = studentRegistrationSchema.safeParse({
      studentName: "Amina Wanjiku",
      gender: "Female",
      schoolName: "Kenya High School",
      county: "Nairobi City",
      subCounty: "Dagoretti",
      gradeLevel: "Form 4",
      parentName: "David Kamau",
      parentPhone: "0712345678",
      parentEmail: "parent@example.co.ke",
      selectedPapers: {},
      studySlot: "evening",
      paymentMode: "stk",
      mpesaPhone: "254712345678",
      mpesaAmount: 4500,
    });
    expect(noPapers.success).toBe(false);
  });

  it("enforces valid grade/level combinations in homework uploads", () => {
    expect(
      homeworkUploadSchema.safeParse({
        uploaderName: "Brian Ochieng",
        subjectId: "coding",
        level: "All Levels",
        title: "Python Lab 1",
        fileName: "lab1.pdf",
      }).success,
    ).toBe(true);

    expect(
      homeworkUploadSchema.safeParse({
        uploaderName: "Brian Ochieng",
        subjectId: "coding",
        level: "Form 4",
        title: "Python Lab 1",
        fileName: "lab1.pdf",
      }).success,
    ).toBe(false);
  });

  it("calculates trainer evaluation averages accurately", () => {
    const parsed = trainerEvaluationSchema.safeParse({
      evaluatorName: "Grace Mutua",
      subjectLabel: "Mathematics",
      trainerName: "Mr. Kiprop",
      sessionSlot: "afternoon",
      clarity: 5,
      mastery: 4,
      pacing: 5,
      engagement: 4,
      recommend: "Yes",
      comments: "Clear step-by-step explanations during paper 2 vectors.",
    });
    expect(parsed.success).toBe(true);
    expect(
      calculateEvaluationAverage({ clarity: 5, mastery: 4, pacing: 5, engagement: 4 }),
    ).toBe(4.5);
  });

  it("formats selected subject papers cleanly", () => {
    expect(
      formatSelectedSubjects({ english: ["P1", "P3"], french: ["French Track"], physics: [] }),
    ).toEqual(["English (P1, P3)", "French (French Track)"]);
  });
});

describe("Careers Online Tutor application rules", () => {
  const validTutor = {
    fullName: "Grace Muthoni",
    gender: "Female",
    schoolName: "Moi Girls High School",
    county: "Uasin Gishu",
    subCounty: "Kapseret",
    email: "grace@example.co.ke",
    phone: "0722123456",
    highestEducation: "Bachelor of Education (B.Ed.)",
    preferredCurriculum: "Both",
    subjectPapers: { chemistry: ["P1", "P2", "P3"] },
    yearsTeaching: 6,
    yearsExaminer: 2,
    audiovisualSetup: "Dell Latitude, 1080p webcam, condenser mic, UPS",
    internetReliability: "Very Strong",
    onMarkingCapability: "Yes",
    availabilityDays: ["Mon", "Wed", "Fri"],
    availabilitySlots: ["evening"],
    additionalQualifications: "TSC Registered, KNEC Chemistry Examiner",
    supportingDocuments: ["CV.pdf", "TSC_Cert.pdf"],
    dataProtectionConsent: true,
  };

  it("accepts a complete, eligible Online Tutor application", () => {
    expect(tutorApplicationSchema.safeParse(validTutor).success).toBe(true);
  });

  it("rejects applicants with fewer than 5 years teaching experience or without Data Protection consent", () => {
    expect(
      tutorApplicationSchema.safeParse({ ...validTutor, yearsTeaching: 4 }).success,
    ).toBe(false);
    expect(
      tutorApplicationSchema.safeParse({ ...validTutor, dataProtectionConsent: false }).success,
    ).toBe(false);
  });
});
