import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, GraduationCap } from "lucide-react";
import { ProjectCTA } from "@/components/public-presentation";
import { CareersModule } from "@/components/careers-module";
import { TrainingModule } from "@/components/training-module";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/careers-training")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Careers & Training — Centerbolt Technologies" },
      {
        name: "description",
        content:
          "Student academic & coding training registration, M-Pesa tuition, homework portal, timetable, trainer evaluation, and online tutor careers at Centerbolt.",
      },
      { property: "og:title", content: "Careers & Training — Centerbolt Technologies" },
      {
        property: "og:description",
        content:
          "Enroll students for targeted paper-by-paper training or apply as an online CBE / IGCSE tutor in Kenya.",
      },
      { property: "og:url", content: "https://centerbolt.co.ke/careers-training" },
    ],
    links: [{ rel: "canonical", href: "https://centerbolt.co.ke/careers-training" }],
  }),
  component: CareersTrainingPage,
});

function CareersTrainingPage() {
  const [moduleTab, setModuleTab] = useState<"training" | "careers">("training");

  return (
    <>
      <section className="relative overflow-hidden bg-inverse text-inverse-foreground">
        <div className="blueprint-grid absolute inset-0" />
        <div className="relative mx-auto max-w-[1200px] px-6 py-20">
          <p className="eyebrow mb-4">Careers &amp; Training</p>
          <h1 className="display page-title max-w-[900px] animate-rise">
            Academic coaching &amp; online tutoring.
          </h1>
          <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-inverse-foreground/80 md:text-lg">
            Targeted student onboarding across core examination papers, French, and Coding —
            paired with recruitment for TSC-registered CBE and IGCSE online tutors.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setModuleTab("training")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors ${
                moduleTab === "training"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-inverse-foreground/25 bg-transparent text-inverse-foreground hover:bg-inverse-foreground/10"
              }`}
            >
              <GraduationCap className="size-4" /> Module 1: Training
            </button>
            <button
              type="button"
              onClick={() => setModuleTab("careers")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors ${
                moduleTab === "careers"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-inverse-foreground/25 bg-transparent text-inverse-foreground hover:bg-inverse-foreground/10"
              }`}
            >
              <Briefcase className="size-4" /> Module 2: Careers (Online Tutor)
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-6 py-16">
        <Tabs
          value={moduleTab}
          onValueChange={(value) => setModuleTab(value as "training" | "careers")}
        >
          <TabsList className="mb-8 h-auto w-full justify-start gap-1 sm:w-auto">
            <TabsTrigger value="training" className="gap-2 px-4 py-2">
              <GraduationCap className="size-4" /> Module 1: Training
            </TabsTrigger>
            <TabsTrigger value="careers" className="gap-2 px-4 py-2">
              <Briefcase className="size-4" /> Module 2: Careers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="training">
            <TrainingModule />
          </TabsContent>

          <TabsContent value="careers">
            <CareersModule />
          </TabsContent>
        </Tabs>
      </section>

      <ProjectCTA />
    </>
  );
}
