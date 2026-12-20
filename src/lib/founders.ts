import abuyaPhoto from "@/assets/founders/abuya.jpeg";
import bettPhoto from "@/assets/founders/bett.jpeg";
import markPhoto from "@/assets/founders/mark.jpeg";
import tunuPhoto from "@/assets/founders/tunu.jpeg";

export interface FounderProfile {
  id: string;
  order: string;
  name: string;
  role: string;
  credentials: readonly string[];
  photo: string;
  photoPosition: string;
  summary: string;
  responsibilities: readonly string[];
}

export const FOUNDER_PROFILES: readonly FounderProfile[] = [
  {
    id: "mark-agwanda",
    order: "01",
    name: "Mark Agwanda",
    role: "CEO & Director, Human Resource",
    credentials: [
      "B.Ed. (Education) — Moi University",
      "Master in Public Policy & Administration — Rongo University",
    ],
    photo: markPhoto,
    photoPosition: "object-center",
    summary:
      "Provides overall executive leadership as Chief Executive Officer, uniting corporate strategy, public policy insight, education-sector alignment, and people-centered human resource management.",
    responsibilities: [
      "Executive leadership & company strategy",
      "Talent acquisition, culture & HR governance",
      "Education & public-sector stakeholder relations",
    ],
  },
  {
    id: "tunu-iha",
    order: "02",
    name: "Tunu Iha",
    role: "Director, Software Production, Standards, and Marketing",
    credentials: ["B.Sc. — Multimedia University"],
    photo: tunuPhoto,
    photoPosition: "object-top",
    summary:
      "Directs software production workflows, engineering quality standards, and brand marketing, translating technical capability into dependable releases and clear market communication.",
    responsibilities: [
      "End-to-end software production & release delivery",
      "Engineering quality assurance & technical standards",
      "Brand marketing & market communications",
    ],
  },
  {
    id: "moses-abuya",
    order: "03",
    name: "Moses Abuya",
    role: "Director, Software Design, Finance and Operations",
    credentials: ["B.Sc. — KCA University"],
    photo: abuyaPhoto,
    photoPosition: "object-top",
    summary:
      "Leads Centerbolt's software design discipline alongside financial stewardship and operational execution, ensuring every client platform is thoughtfully architected and delivered on clear KES budgets.",
    responsibilities: [
      "Software architecture & user-centered system design",
      "Financial planning, budgeting & commercial controls",
      "Operational delivery & resource coordination",
    ],
  },
  {
    id: "kevin-bett",
    order: "04",
    name: "Kevin Bett",
    role: "Director, Software Innovation, Legal Affairs & Partnerships",
    credentials: ["B.Sc. — KCA University"],
    photo: bettPhoto,
    photoPosition: "object-top",
    summary:
      "Champions applied software innovation while overseeing legal affairs, data protection compliance, and strategic partnerships with Kenyan enterprises, schools, and technology providers.",
    responsibilities: [
      "Applied R&D & software innovation initiatives",
      "Legal affairs, contracts & Kenya DPA 2019 alignment",
      "Strategic client & ecosystem partnerships",
    ],
  },
] as const;

export const LEADERSHIP_VALUES = [
  {
    title: "Multidisciplinary accountability",
    description:
      "Engineering, education, public policy, finance, legal governance, and marketing sit at the same leadership table from day one.",
  },
  {
    title: "Inclusive & accessible delivery",
    description:
      "We build systems that work reliably for schools, SMEs, SACCOs, and public institutions across Kenya without unnecessary complexity.",
  },
  {
    title: "Standards & transparency",
    description:
      "Clear KES-denominated scoping, disciplined production quality, and accountable client communication guide every engagement.",
  },
] as const;
