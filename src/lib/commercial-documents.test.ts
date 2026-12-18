import { describe, expect, it } from "vitest";
import {
  calculateCatalogueDiscount,
  calculateCataloguePricing,
  calculateCommercialTotals,
  calculateReceiptBalance,
  commercialDocumentFromProfile,
  createEmptyClientProfile,
  createInvoiceFromQuotation,
  createReceiptFromInvoice,
  receiptSchema,
} from "./commercial-documents";

describe("commercial pipeline: Profile -> Quotation -> Invoice -> Receipt", () => {
  it("flows a school profile through quotation, invoice, and receipt while preserving inheritance", () => {
    const fixedDate = new Date("2026-12-18T09:00:00");
    const profile = {
      ...createEmptyClientProfile("school"),
      organisationName: "Rift Valley High School",
      institutionLevel: "Secondary / High School",
      targetSolution: "both" as const,
      contactName: "Mrs. Beatrice Wanjiru",
      contactRole: "Bursar",
      email: "bursar@riftvalleyhigh.ac.ke",
      phone: "0712345678",
      address: "Nakuru West",
      postalAddress: "P.O. Box 120-20100, Nakuru",
      pin: "P051122334K",
      purchaseOrderRef: "BOM/ICT/2026/09",
      systemNeeds: "Fee billing portal with M-Pesa reconciliation and responsive school website.",
      notes: "50% deposit upon BOM approval.",
      selectedServices: [
        {
          catalogItemId: "web-biz",
          name: "Business website",
          description: "School website with announcements and enquiry forms",
          quantity: 1,
          unitPrice: 100_000,
          vatRate: 16,
          discountAmount: 10_000,
        },
        {
          catalogItemId: "mpesa",
          name: "M-Pesa and payment integrations",
          description: "PayBill reconciliation for school fees",
          quantity: 1,
          unitPrice: 150_000,
          vatRate: 16,
          discountAmount: 0,
        },
      ],
    };

    // 1. Profile -> Quotation
    const quotation = commercialDocumentFromProfile(profile, fixedDate);
    expect(quotation.number).toBe("QT-2026-001");
    expect(quotation.clientName).toBe("Rift Valley High School");
    expect(quotation.clientAttention).toBe("Mrs. Beatrice Wanjiru · Bursar");
    expect(quotation.clientPin).toBe("P051122334K");
    expect(quotation.poRef).toBe("BOM/ICT/2026/09");
    expect(quotation.lines).toHaveLength(2);
    expect(quotation.discount).toBe(10_000);
    expect(quotation.terms).toContain("Fee billing portal with M-Pesa reconciliation");

    const quoteTotals = calculateCommercialTotals(
      quotation.lines,
      quotation.vatRate,
      quotation.discount,
    );
    // Subtotal 250,000 + 16% VAT (40,000) - Discount (10,000) = 280,000
    expect(quoteTotals.subtotal).toBe(250_000);
    expect(quoteTotals.vat).toBe(40_000);
    expect(quoteTotals.total).toBe(280_000);

    // 2. Quotation -> Invoice
    const invoice = createInvoiceFromQuotation(quotation, fixedDate);
    expect(invoice.number).toBe("INV-2026-001");
    expect(invoice.quoteNumber).toBe("QT-2026-001");
    expect(invoice.clientName).toBe("Rift Valley High School");
    expect(invoice.poRef).toBe("BOM/ICT/2026/09");
    expect(invoice.lines).toEqual(quotation.lines);
    expect(invoice.discount).toBe(10_000);

    // 3. Invoice -> Receipt (partial 50% deposit, then full settlement)
    const depositReceipt = createReceiptFromInvoice(
      invoice,
      140_000,
      "M-Pesa PayBill",
      "UBK7H4M2P1",
      fixedDate,
    );
    expect(depositReceipt.invoiceNumber).toBe("INV-2026-001");
    expect(depositReceipt.quoteNumber).toBe("QT-2026-001");
    expect(depositReceipt.invoiceTotal).toBe(280_000);
    expect(depositReceipt.amountReceived).toBe(140_000);

    const balance = calculateReceiptBalance(depositReceipt.invoiceTotal, depositReceipt.amountReceived);
    expect(balance).toEqual({ received: 140_000, balance: 140_000, fullyPaid: false });

    const validated = receiptSchema.safeParse({
      clientName: depositReceipt.clientName,
      clientAttention: depositReceipt.clientAttention,
      clientEmail: depositReceipt.clientEmail,
      clientAddress: depositReceipt.clientAddress,
      number: depositReceipt.number,
      issueDate: depositReceipt.issueDate,
      invoiceNumber: depositReceipt.invoiceNumber,
      paymentMethod: depositReceipt.paymentMethod,
      paymentReference: depositReceipt.paymentReference,
      amountReceived: depositReceipt.amountReceived,
      invoiceTotal: depositReceipt.invoiceTotal,
    });
    expect(validated.success).toBe(true);
  });

  it("caps overpayment at invoice total and marks receipt as paid in full", () => {
    const balance = calculateReceiptBalance(100_000, 120_000);
    expect(balance).toEqual({ received: 100_000, balance: 0, fullyPaid: true });
  });
});

describe("service catalogue VAT and discount rules", () => {
  it("computes percentage and fixed KES discounts capped at item price", () => {
    expect(calculateCatalogueDiscount(50_000, { type: "percentage", value: 10 })).toBe(5_000);
    expect(calculateCatalogueDiscount(50_000, { type: "fixed", value: 75_000 })).toBe(50_000);
    expect(calculateCatalogueDiscount(50_000, { type: null, value: 10_000 })).toBe(0);
  });

  it("computes net price and VAT-inclusive catalogue starting total", () => {
    const pricing = calculateCataloguePricing(100_000, 16, { type: "percentage", value: 10 });
    expect(pricing).toEqual({
      base: 100_000,
      discount: 10_000,
      net: 90_000,
      vat: 14_400,
      totalWithVat: 104_400,
    });
  });
});
