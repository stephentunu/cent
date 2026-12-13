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

export type ClientProfile = {
  kind: "school" | "organisation";
  organisationName: string;
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  address: string;
  postalAddress: string;
  pin: string;
  purchaseOrderRef: string;
  notes: string;
};

export type ReceiptDocument = {
  number: string;
  issueDate: string;
  invoiceNumber: string;
  clientName: string;
  clientAttention: string;
  clientAddress: string;
  clientEmail: string;
  paymentMethod: string;
  paymentReference: string;
  amountReceived: number;
  invoiceTotal: number;
};

export const clientProfileSchema = z.object({
  kind: z.enum(["school", "organisation"]),
  organisationName: z.string().trim().min(2).max(120),
  contactName: z.string().trim().max(120),
  contactRole: z.string().trim().max(100),
  email: z.union([z.literal(""), z.string().email().max(255)]),
  phone: z.string().trim().max(40),
  address: z.string().trim().max(300),
  postalAddress: z.string().trim().max(200),
  pin: z.string().trim().max(30),
  purchaseOrderRef: z.string().trim().max(100),
  notes: z.string().trim().max(2000),
});

export const catalogueEntrySchema = z.object({
  catalog_type: z.enum(["service", "website_design"]),
  name: z.string().trim().min(3).max(140),
  description: z.string().trim().min(10).max(2000),
  price_kes: z.coerce.number().int().min(0).max(1_000_000_000),
  billing_label: z.string().trim().min(2).max(80),
  vat_rate: z.coerce.number().min(0).max(100),
  discount_type: z.enum(["percentage", "fixed"]).nullable(),
  discount_value: z.coerce.number().min(0).max(1_000_000_000),
  is_public: z.boolean(),
  is_active: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(10000),
});

export const receiptSchema = z.object({
  ...clientProfileSchema.pick({
    organisationName: true,
    contactName: true,
    email: true,
    address: true,
  }).shape,
  number: z.string().trim().min(3).max(24),
  issueDate: z.string().date(),
  invoiceNumber: z.string().trim().min(3).max(24),
  paymentMethod: z.string().trim().min(2).max(80),
  paymentReference: z.string().trim().max(120),
  amountReceived: z.coerce.number().min(0).max(1_000_000_000),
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

const amount = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

export function calculateCatalogueDiscount(price: number, policy: DiscountPolicy): number {
  const safePrice = Number.isFinite(price) ? Math.max(0, price) : 0;
  const safeValue = Number.isFinite(policy.value) ? Math.max(0, policy.value) : 0;
  const requested = policy.type === "percentage" ? Math.round((safePrice * safeValue) / 100) : safeValue;
  return Math.min(safePrice, requested);
}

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

export function createCommercialDocument(kind: "quotation" | "invoice", now = new Date(), source?: CommercialDocument): CommercialDocument {
  const year = now.getFullYear();
  const date = localIsoDate(now);
  if (source) {
    return {
      ...source,
      number: kind === "quotation" ? `QT-${year}-001` : `INV-${year}-001`,
      issueDate: date,
      validUntil: kind === "quotation" ? addDaysIso(now, 30) : source.validUntil,
      dueDate: kind === "invoice" ? addDaysIso(now, 14) : source.dueDate,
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
    terms: "50% deposit required upon quotation approval to commence work.\nRemaining balance payable upon deployment and review.\nQuotation pricing is guaranteed until the validity date above.",
    paymentInstructions: "Please make payment by the due date. Mention the invoice number as the payment reference.",
    bankName: "",
    accountName: "",
    paybillAccount: "",
    quoteNumber: "",
  };
}

export function commercialDocumentFromProfile(
  profile: ClientProfile,
  now = new Date(),
): CommercialDocument {
  const parsed = clientProfileSchema.parse(profile);
  const document = createCommercialDocument("quotation", now);
  return {
    ...document,
    clientName: parsed.organisationName,
    clientAttention: [parsed.contactName, parsed.contactRole].filter(Boolean).join(" · "),
    clientAddress: [parsed.address, parsed.postalAddress].filter(Boolean).join("\n"),
    clientEmail: parsed.email,
    clientPin: parsed.pin,
    poRef: parsed.purchaseOrderRef,
    projectRef: parsed.purchaseOrderRef,
    paymentInstructions: parsed.notes,
  };
}

export function createReceiptFromInvoice(
  invoice: CommercialDocument,
  amountReceived: number,
  paymentMethod: string,
  paymentReference: string,
  now = new Date(),
): ReceiptDocument {
  const total = calculateCommercialTotals(invoice.lines, invoice.vatRate, invoice.discount).total;
  return {
    number: `RC-${now.getFullYear()}-001`,
    issueDate: localIsoDate(now),
    invoiceNumber: invoice.number,
    clientName: invoice.clientName,
    clientAttention: invoice.clientAttention,
    clientAddress: invoice.clientAddress,
    clientEmail: invoice.clientEmail,
    paymentMethod,
    paymentReference,
    amountReceived: Math.min(amount(total), amount(amountReceived)),
    invoiceTotal: total,
  };
}

export function createEmptyClientProfile(kind: ClientProfile["kind"] = "organisation"): ClientProfile {
  return {
    kind,
    organisationName: "",
    contactName: "",
    contactRole: kind === "school" ? "Bursar / administrator" : "",
    email: "",
    phone: "",
    address: "",
    postalAddress: "",
    pin: "",
    purchaseOrderRef: "",
    notes: "",
  };
}

export function calculateCommercialTotals(
  lines: CommercialLine[],
  vatRate: number,
  discount: number,
): CommercialTotals {
  const lineTotals = lines.map((line) => Math.round(amount(line.quantity) * amount(line.unitPrice)));
  const subtotal = lineTotals.reduce((sum, lineTotal) => sum + lineTotal, 0);
  const vat = Math.round(subtotal * amount(vatRate) / 100);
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
  return Number.isNaN(parsed.valueOf()) ? value : parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}