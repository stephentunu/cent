import { describe, it, expect } from "vitest";
import { serviceRequestSchema, mpesaSchema } from "./brand";
import { calculateCommercialTotals } from "./commercial-documents";

const base = { title: "Member portal", category: "CUSTOM_SOFTWARE", description: "Connect our SACCO core banking to a portal." };

describe("service request rules", () => {
  it("rejects budgets below KES 50,000", () => {
    expect(serviceRequestSchema.safeParse({ ...base, budget_kes: 49_999 }).success).toBe(false);
  });
  it("accepts KES 50,000", () => {
    expect(serviceRequestSchema.safeParse({ ...base, budget_kes: 50_000 }).success).toBe(true);
  });
});

describe("M-Pesa rules", () => {
  it("rejects amounts above KES 250,000", () => {
    expect(mpesaSchema.safeParse({ phone: "0712345678", amount: 250_001 }).success).toBe(false);
  });
  it("accepts 2547 numbers", () => {
    expect(mpesaSchema.safeParse({ phone: "254712345678", amount: 100 }).success).toBe(true);
  });
});

describe("commercial document totals", () => {
  it("matches the reference quotation and invoice example in KES", () => {
    const totals = calculateCommercialTotals(
      [
        { id: "a", description: "Implementation", details: "", quantity: 1, unitPrice: 150_000 },
        { id: "b", description: "Support", details: "", quantity: 1, unitPrice: 50_000 },
      ],
      16,
      10_000,
    );

    expect(totals).toEqual({
      subtotal: 200_000,
      vat: 32_000,
      discount: 10_000,
      total: 222_000,
      lineTotals: [150_000, 50_000],
    });
  });
});
