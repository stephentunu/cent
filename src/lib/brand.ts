import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

export type RequestStatus = Database["public"]["Enums"]["request_status"];
export type ServiceCategory = Database["public"]["Enums"]["service_category"];

export const OFFICE = {
  name: "Centerbolt Technologies Limited",
  address: "4th Floor, Westlands Business Park, Ring Road, Nairobi",
  poBox: "P.O. Box 14820-00800, Nairobi",
  email: "quote@centerbolt.co.ke",
  phone: "+254 20 555 0140",
  hours: "Mon–Fri, 08:00–17:30 EAT",
};

export const CATEGORIES: { value: ServiceCategory; label: string }[] = [
  { value: "CUSTOM_SOFTWARE", label: "Custom Software" },
  { value: "MANAGED_CLOUD", label: "Managed Cloud" },
  { value: "DATA_AI", label: "Data & AI" },
  { value: "INTEGRATIONS", label: "Integrations & M-Pesa APIs" },
  { value: "CYBERSECURITY", label: "Cybersecurity & Compliance" },
  { value: "IT_SUPPORT", label: "Managed IT Support" },
];

export const STATUSES: { value: RequestStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "APPROVED", label: "Approved" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "REJECTED", label: "Rejected" },
];

export const categoryLabel = (c: ServiceCategory) => CATEGORIES.find((x) => x.value === c)?.label ?? c;
export const statusLabel = (s: RequestStatus) => STATUSES.find((x) => x.value === s)?.label ?? s;

export const formatKES = (n: number) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(n);

export const MIN_BUDGET_KES = 50_000;

export const serviceRequestSchema = z.object({
  title: z.string().trim().min(4, "Give the project a short title").max(120),
  category: z.enum(CATEGORIES.map((c) => c.value) as [ServiceCategory, ...ServiceCategory[]]),
  budget_kes: z.coerce
    .number({ invalid_type_error: "Enter a number" })
    .int()
    .min(MIN_BUDGET_KES, `Minimum budget is ${formatKES(MIN_BUDGET_KES)}`)
    .max(1_000_000_000),
  description: z.string().trim().min(20, "Describe the scope in at least 20 characters").max(4000),
});

export const feedbackSchema = z.object({
  author_name: z.string().trim().min(2).max(100),
  company: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10).max(1000),
  rating: z.coerce.number().int().min(1).max(5),
});

export const mpesaSchema = z.object({
  phone: z.string().trim().regex(/^(?:254|0)(7|1)\d{8}$/, "Use a Safaricom number, e.g. 0712345678"),
  amount: z.coerce.number().int().min(1).max(250_000, "M-Pesa limit is KES 250,000 per transaction"),
});

export const authSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8, "At least 8 characters").max(72),
});
