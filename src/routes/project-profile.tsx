import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ClientProfileTemplate } from "@/components/client-profile-template";
import { ProjectCTA } from "@/components/public-presentation";
import { useAuth } from "@/hooks/use-auth";
import { createEmptyClientProfile, type ClientProfile } from "@/lib/commercial-documents";
import { loadProjectProfileDraft, saveProjectProfileDraft } from "@/lib/project-profile-draft";
import { listPublicServiceCatalog } from "@/lib/public.functions";

const catalogQ = queryOptions({
  queryKey: ["public-service-catalogue"],
  queryFn: () => listPublicServiceCatalog().catch(() => []),
});

export const Route = createFileRoute("/project-profile")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Project Profile — Software & Application Request Form | Centerbolt" },
      {
        name: "description",
        content:
          "Specify your school or business software, mobile app, or website project requirements and download a complete scope brief in KES.",
      },
      { property: "og:title", content: "Project Profile — Centerbolt Technologies" },
      {
        property: "og:description",
        content:
          "Complete our 8-section Software & Application Project Request Form to scope your website or custom system.",
      },
      { property: "og:url", content: "https://centerbolt.co.ke/project-profile" },
    ],
    links: [{ rel: "canonical", href: "https://centerbolt.co.ke/project-profile" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQ),
  errorComponent: () => <p className="p-12 text-center">Couldn't load the project profile form.</p>,
  notFoundComponent: () => <p className="p-12 text-center">Not found.</p>,
  component: ProjectProfilePage,
});

function ProjectProfilePage() {
  const { data: catalog } = useSuspenseQuery(catalogQ);
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ClientProfile>(() => createEmptyClientProfile("school"));

  useEffect(() => {
    const draft = loadProjectProfileDraft();
    if (draft) {
      setProfile(draft);
    }
  }, []);

  useEffect(() => {
    if (user?.email && !profile.email) {
      setProfile((current) => ({ ...current, email: user.email ?? "" }));
    }
  }, [user, profile.email]);

  const handleProfileChange = (next: ClientProfile) => {
    setProfile(next);
    saveProjectProfileDraft(next);
  };

  const handleSubmitProfile = (validatedProfile: ClientProfile) => {
    saveProjectProfileDraft(validatedProfile);
    if (user) {
      toast.success("Project Profile ready — taking you to your portal to submit.");
      navigate({ to: isAdmin ? "/admin" : "/dashboard" });
      return;
    }
    toast.success("Project Profile saved! Sign in or register to submit your quote request.");
    navigate({ to: "/auth" });
  };

  return (
    <>
      <section className="relative overflow-hidden bg-inverse text-inverse-foreground">
        <div className="blueprint-grid absolute inset-0" />
        <div className="relative mx-auto max-w-[1200px] px-6 py-20">
          <p className="eyebrow mb-4">Project Profile · Scope Builder</p>
          <h1 className="display page-title max-w-[900px] animate-rise">
            Specify your system or website needs.
          </h1>
          <p className="mt-5 max-w-[66ch] text-base leading-relaxed text-inverse-foreground/80 md:text-lg">
            Complete our structured 8-section Project Request Form below. You can download your
            full developer-ready Project Scope PDF immediately or send it straight into a KES
            quotation request.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-6 py-16">
        <ClientProfileTemplate
          value={profile}
          onChange={handleProfileChange}
          catalogItems={catalog}
          onGenerateQuotation={handleSubmitProfile}
          submitLabel={user ? "Continue to Portal & Submit Request" : "Save Scope & Sign In to Submit"}
        />
      </section>

      <ProjectCTA />
    </>
  );
}
