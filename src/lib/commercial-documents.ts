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
};

export type CommercialTotals = {
  subtotal: number;
  vat: number;
  discount: number;
  total: number;
  lineTotals: number[];
};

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

export function createCommercialDocument(kind: "quotation" | "invoice", now = new Date()): CommercialDocument {
  const year = now.getFullYear();
  const date = localIsoDate(now);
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
  };
}

const amount = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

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