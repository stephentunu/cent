import { z } from "zod";

export type CommercialLine = {
  id: string;
  description: string;
  details: string;
  quantity: number;
  unitPrice: number;
};

export type CommercialDocument = {
  number: string;
  issueDate: string;
  clientName: string;
  clientAttention: string;
  clientAddress: string;
  clientEmail: string;
  clientPin: string;
  preparedBy: string;
  projectRef: string;
  validUntil: string;
  dueDate: string;
  poRef: string;
  paymentStatus: string;
  lines: CommercialLine[];
  vatRate: number;
  discount: number;
  terms: string;
  paymentInstructions: string;
  bankName: string;
  accountName: string;
  paybillAccount: string;
  quoteNumber: string;
};

export type ProfileNeedSelection = {
  catalogItemId?: string | undefined;
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  discountAmount: number;
};

export type ClientProfile = {
  kind: "school" | "organisation";
  organisationName: string;
  institutionLevel: string;
  targetSolution: "system" | "website" | "both" | "it_services";
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  address: string;
  postalAddress: string;
  pin: string;
  purchaseOrderRef: string;
  systemNeeds: string;
  notes: string;
  selectedServices: ProfileNeedSelection[];
};

export type ReceiptDocument = {
  number: string;
  issueDate: string;
  invoiceNumber: string;
  quoteNumber?: string;
  clientName: string;
  clientAttention: string;
  clientAddress: string;
  clientEmail: string;
  clientPin?: string;
  paymentMethod: string;
  paymentReference: string;
  amountReceived: number;
  invoiceTotal: number;
  notes?: string;
};

export const PROFILE_SOLUTION_OPTIONS = [
  { value: "system", label: "Custom Software / School System" },
  { value: "website", label: "Website Design & Hosting" },
  { value: "both", label: "System + Website Bundle" },
  { value: "it_services", label: "Cloud, Data, Security & IT Support" },
] as const;

export const SCHOOL_LEVEL_PRESETS = [
  "Secondary / High School",
  "Primary / Junior School",
  "TVET / College",
  "University / Tertiary",
] as const;

export const ORGANISATION_SECTOR_PRESETS = [
  "SACCO / Financial Services",
  "SME / Corporate Enterprise",
  "Retail & E-Commerce",
  "Logistics & Operations",
  "NGO / Public Sector",
] as const;

export const RECEIPT_PAYMENT_METHODS = [
  "M-Pesa PayBill",
  "Bank Transfer (EFT / RTGS)",
  "Cheque",
  "Card / Online",
  "Cash",
] as const;

const profileSelectionSchema = z.object({
  catalogItemId: z.string().optional(),
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000),
  quantity: z.coerce.number().min(1).max(10_000),
  unitPrice: z.coerce.number().min(0).max(1_000_000_000),
  vatRate: z.coerce.number().min(0).max(100),
  discountAmount: z.coerce.number().min(0).max(1_000_000_000),
});

export const clientProfileSchema = z.object({
  kind: z.enum(["school", "organisation"]),
  organisationName: z.string().trim().min(2, "Enter the school or organisation name").max(120),
  institutionLevel: z.string().trim().max(100).default(""),
  targetSolution: z.enum(["system", "website", "both", "it_services"]).default("system"),
  contactName: z.string().trim().max(120),
  contactRole: z.string().trim().max(100),
  email: z.union([z.literal(""), z.string().email("Enter a valid email").max(255)]),
  phone: z.string().trim().max(40),
  address: z.string().trim().max(300),
  postalAddress: z.string().trim().max(200),
  pin: z.string().trim().max(30),
  purchaseOrderRef: z.string().trim().max(100),
  systemNeeds: z.string().trim().max(2500).default(""),
  notes: z.string().trim().max(2000),
  selectedServices: z.array(profileSelectionSchema).default([]),
});

export const catalogueEntrySchema = z.object({
  catalog_type: z.enum(["service", "website_design"]),
  name: z.string().trim().min(3, "Enter a service or package name").max(140),
  description: z.string().trim().min(10, "Describe what is included and what affects scope").max(2000),
  price_kes: z.coerce.number().int().min(0).max(1_000_000_000),
  price_max_kes: z.coerce.number().int().min(0).max(1_000_000_000).nullable().optional(),
  billing_label: z.string().trim().min(2).max(80),
  vat_rate: z.coerce.number().min(0).max(100),
  discount_type: z.enum(["percentage", "fixed"]).nullable(),
  discount_value: z.coerce.number().min(0).max(1_000_000_000),
  is_public: z.boolean(),
  is_active: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(10000),
});

export type CatalogueForm = {
  catalog_type: "service" | "website_design";
  name: string;
  description: string;
  price_kes: number;
  price_max_kes: number;
  billing_label: string;
  vat_rate: number;
  discount_type: "percentage" | "fixed" | null;
  discount_value: number;
  is_public: boolean;
  is_active: boolean;
  sort_order: number;
};

export const receiptSchema = z.object({
  clientName: z.string().trim().min(2, "Enter the client or school name").max(120),
  clientAttention: z.string().trim().max(120),
  clientEmail: z.union([z.literal(""), z.string().email().max(255)]),
  clientAddress: z.string().trim().max(300),
  number: z.string().trim().min(3, "Enter a receipt number").max(24),
  issueDate: z.string().date("Select a valid receipt date"),
  invoiceNumber: z.string().trim().min(3, "Invoice number is required").max(24),
  paymentMethod: z.string().trim().min(2, "Select payment method").max(80),
  paymentReference: z.string().trim().min(2, "Enter payment reference / M-Pesa code").max(120),
  amountReceived: z.coerce.number().min(1, "Amount received must be at least KES 1").max(1_000_000_000),
  invoiceTotal: z.coerce.number().min(0).max(1_000_000_000),
});

export type CommercialTotals = {
  subtotal: number;
  vat: number;
  discount: number;
  total: number;
  lineTotals: number[];
};

export type DiscountPolicy = { type: "percentage" | "fixed" | null; value: number };

const amount = (value: number) => (Number.isFinite(value) ? Math.max(0, value) : 0);

/** Compute a bounded KES discount amount for a catalogue item price. */
export function calculateCatalogueDiscount(price: number, policy: DiscountPolicy): number {
  if (!policy.type) return 0;
  const safePrice = Number.isFinite(price) ? Math.max(0, price) : 0;
  const safeValue = Number.isFinite(policy.value) ? Math.max(0, policy.value) : 0;
  const requested =
    policy.type === "percentage" ? Math.round((safePrice * safeValue) / 100) : safeValue;
  return Math.min(safePrice, requested);
}

/** Compute net price after discount and VAT-inclusive price for a catalogue entry. */
export function calculateCataloguePricing(
  priceKes: number,
  vatRate: number,
  policy: DiscountPolicy,
) {
  const base = amount(priceKes);
  const discount = calculateCatalogueDiscount(base, policy);
  const net = Math.max(0, base - discount);
  const vat = Math.round((net * amount(vatRate)) / 100);
  return {
    base,
    discount,
    net,
    vat,
    totalWithVat: net + vat,
  };
}

/** Compute received amount, remaining balance, and paid-in-full flag for a receipt. */
export function calculateReceiptBalance(invoiceTotal: number, amountReceived: number) {
  const total = amount(invoiceTotal);
  const received = Math.min(total, amount(amountReceived));
  return { received, balance: total - received, fullyPaid: received >= total };
}

const localIsoDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const addDaysIso = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return localIsoDate(result);
};

export function createCommercialDocument(
  kind: "quotation" | "invoice",
  now = new Date(),
  source?: CommercialDocument,
): CommercialDocument {
  const year = now.getFullYear();
  const date = localIsoDate(now);
  if (source) {
    return {
      ...source,
      lines: source.lines.map((line) => ({ ...line })),
      number: kind === "quotation" ? `QT-${year}-001` : `INV-${year}-001`,
      issueDate: date,
      validUntil: kind === "quotation" ? addDaysIso(now, 30) : source.validUntil,
      dueDate: kind === "invoice" ? addDaysIso(now, 14) : source.dueDate,
      poRef: kind === "invoice" ? source.poRef || source.projectRef : source.poRef,
      paymentStatus: "PENDING PAYMENT",
      quoteNumber: kind === "invoice" ? source.number : source.quoteNumber,
    };
  }
  return {
    number: kind === "quotation" ? `QT-${year}-001` : `INV-${year}-001`,
    issueDate: date,
    clientName: "",
    clientAttention: "",
    clientAddress: "",
    clientEmail: "",
    clientPin: "",
    preparedBy: "",
    projectRef: "",
    validUntil: addDaysIso(now, 30),
    dueDate: addDaysIso(now, 14),
    poRef: "",
    paymentStatus: "PENDING PAYMENT",
    lines: [{ id: "line-1", description: "", details: "", quantity: 1, unitPrice: 0 }],
    vatRate: 16,
    discount: 0,
    terms:
      "50% deposit required upon quotation approval to commence work.\nRemaining balance payable upon deployment and review.\nQuotation pricing is guaranteed until the validity date above.",
    paymentInstructions:
      "Please make payment by the due date. Mention the invoice number as the payment reference.",
    bankName: "",
    accountName: "",
    paybillAccount: "",
    quoteNumber: "",
  };
}

/** Generate a Quotation controlled by a validated School / Client Profile Template. */
export function commercialDocumentFromProfile(
  profile: ClientProfile,
  now = new Date(),
): CommercialDocument {
  const parsed = clientProfileSchema.parse(profile);
  const document = createCommercialDocument("quotation", now);

  const solutionLabel =
    PROFILE_SOLUTION_OPTIONS.find((opt) => opt.value === parsed.targetSolution)?.label ??
    "Software & Website Services";

  const lines: CommercialLine[] =
    parsed.selectedServices.length > 0
      ? parsed.selectedServices.map((item, idx) => ({
          id: item.catalogItemId ? `cat-${item.catalogItemId}-${idx}` : `profile-line-${idx + 1}`,
          description: item.name,
          details: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        }))
      : [
          {
            id: "profile-line-1",
            description: `${solutionLabel} — ${parsed.organisationName}`,
            details:
              parsed.systemNeeds ||
              `${parsed.kind === "school" ? "School" : "Client"} requirements specification.`,
            quantity: 1,
            unitPrice: 0,
          },
        ];

  const totalDiscount = parsed.selectedServices.reduce(
    (sum, item) => sum + Math.round(amount(item.discountAmount) * amount(item.quantity)),
    0,
  );

  const vatRate = parsed.selectedServices[0]?.vatRate ?? document.vatRate;
  const metaHeader = [
    parsed.kind === "school" ? "School Profile" : "Organisation Profile",
    parsed.institutionLevel,
    parsed.phone ? `Tel: ${parsed.phone}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const profileTerms = [
    document.terms,
    parsed.systemNeeds ? `Specified Needs: ${parsed.systemNeeds}` : "",
    parsed.notes ? `Client Notes: ${parsed.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return {
    ...document,
    clientName: parsed.organisationName,
    clientAttention: [parsed.contactName, parsed.contactRole].filter(Boolean).join(" · "),
    clientAddress: [parsed.address, parsed.postalAddress].filter(Boolean).join("\n"),
    clientEmail: parsed.email,
    clientPin: parsed.pin,
    poRef: parsed.purchaseOrderRef,
    projectRef:
      parsed.purchaseOrderRef ||
      `${solutionLabel}${parsed.institutionLevel ? ` (${parsed.institutionLevel})` : ""}`,
    lines,
    vatRate,
    discount: totalDiscount,
    terms: profileTerms,
    paymentInstructions: [
      metaHeader,
      parsed.notes || document.paymentInstructions,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

/** Generate a Tax Invoice controlled by an approved Quotation. */
export function createInvoiceFromQuotation(
  quotation: CommercialDocument,
  now = new Date(),
): CommercialDocument {
  return createCommercialDocument("invoice", now, quotation);
}

/** Generate a Payment Receipt controlled by an issued Invoice. */
export function createReceiptFromInvoice(
  invoice: CommercialDocument,
  amountReceived: number,
  paymentMethod: string,
  paymentReference: string,
  now = new Date(),
): ReceiptDocument {
  const total = calculateCommercialTotals(invoice.lines, invoice.vatRate, invoice.discount).total;
  const balanceInfo = calculateReceiptBalance(total, amountReceived);
  return {
    number: `RC-${now.getFullYear()}-001`,
    issueDate: localIsoDate(now),
    invoiceNumber: invoice.number,
    quoteNumber: invoice.quoteNumber,
    clientName: invoice.clientName,
    clientAttention: invoice.clientAttention,
    clientAddress: invoice.clientAddress,
    clientEmail: invoice.clientEmail,
    clientPin: invoice.clientPin,
    paymentMethod,
    paymentReference,
    amountReceived: balanceInfo.received,
    invoiceTotal: total,
    notes: balanceInfo.fullyPaid
      ? "Settled in full with thanks."
      : `Partial payment received. Remaining balance: KES ${balanceInfo.balance.toLocaleString("en-KE")}.`,
  };
}

export function createEmptyClientProfile(kind: ClientProfile["kind"] = "school"): ClientProfile {
  return {
    kind,
    organisationName: "",
    institutionLevel: kind === "school" ? "Secondary / High School" : "SME / Corporate Enterprise",
    targetSolution: kind === "school" ? "both" : "system",
    contactName: "",
    contactRole: kind === "school" ? "Principal / Bursar" : "Director / Procurement",
    email: "",
    phone: "",
    address: "",
    postalAddress: "",
    pin: "",
    purchaseOrderRef: "",
    systemNeeds: "",
    notes: "",
    selectedServices: [],
  };
}

export function calculateCommercialTotals(
  lines: CommercialLine[],
  vatRate: number,
  discount: number,
): CommercialTotals {
  const lineTotals = lines.map((line) => Math.round(amount(line.quantity) * amount(line.unitPrice)));
  const subtotal = lineTotals.reduce((sum, lineTotal) => sum + lineTotal, 0);
  const vat = Math.round((subtotal * amount(vatRate)) / 100);
  const appliedDiscount = Math.min(amount(discount), subtotal + vat);
  return {
    subtotal,
    vat,
    discount: appliedDiscount,
    total: subtotal + vat - appliedDiscount,
    lineTotals,
  };
}

export function formatCommercialDate(value: string) {
  if (!value) return "—";
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.valueOf())
    ? value
    : parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
