import logo from "@/assets/centerbolt-logo-c.png";
import { OFFICE, formatKES } from "@/lib/brand";
import {
  calculateCommercialTotals,
  calculateReceiptBalance,
  formatCommercialDate,
  type ClientProfile,
  type CommercialDocument,
  type ReceiptDocument,
} from "@/lib/commercial-documents";

const PDF_COLORS = {
  ink: [25, 31, 44] as [number, number, number],
  muted: [92, 104, 121] as [number, number, number],
  orange: [226, 88, 34] as [number, number, number],
  pale: [246, 247, 249] as [number, number, number],
  line: [222, 226, 232] as [number, number, number],
};

function companyLogoData(): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 320 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) return reject(new Error("Could not prepare the logo"));
      context.drawImage(image, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => reject(new Error("Could not load the company logo"));
    image.src = logo;
  });
}

function cleanFilePart(value: string) {
  return value.trim().replace(/[^\w-]+/g, "_").slice(0, 60) || "document";
}

/** Generate and download a branded A4 PDF for a Centerbolt Quotation or Tax Invoice. */
export async function downloadCommercialPdf(
  kind: "quotation" | "invoice",
  data: CommercialDocument,
) {
  const [{ jsPDF }, imageData] = await Promise.all([import("jspdf"), companyLogoData()]);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const width = 210;
  const margin = 15;
  const contentWidth = width - margin * 2;
  const right = width - margin;
  const bottom = 278;
  const lineHeight = 4.4;
  const totals = calculateCommercialTotals(data.lines, data.vatRate, data.discount);
  const title = kind === "quotation" ? "OFFICIAL QUOTATION" : "TAX INVOICE";
  const badgeColor: [number, number, number] =
    kind === "quotation" ? [41, 97, 194] : [28, 128, 77];
  let y = 20;

  const pageHeader = () => {
    const infoX = margin + 24;
    const infoWidth = 105;
    let infoY = 15;
    doc.addImage(imageData, "PNG", margin, 10, 18, 18);
    doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(...PDF_COLORS.ink);
    const companyLines = doc.splitTextToSize(OFFICE.name.toUpperCase(), infoWidth) as string[];
    doc.text(companyLines, infoX, infoY);
    infoY += companyLines.length * 5.1 + 1.5;
    doc.setFont("helvetica", "normal").setFontSize(8.2).setTextColor(...PDF_COLORS.muted);
    const addressLines = doc.splitTextToSize(OFFICE.address, infoWidth) as string[];
    doc.text(addressLines, infoX, infoY);
    infoY += addressLines.length * 3.8;
    const contactLines = doc.splitTextToSize(
      `${OFFICE.poBox} · ${OFFICE.email} · ${OFFICE.phone}`,
      infoWidth,
    ) as string[];
    doc.text(contactLines, infoX, infoY);
    infoY += contactLines.length * 3.8;

    const panelX = 151;
    const panelWidth = right - panelX;
    doc.setFillColor(...badgeColor).roundedRect(panelX, 10, panelWidth, 8, 1, 1, "F");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(7.6)
      .setTextColor(255)
      .text(title, panelX + panelWidth / 2, 15.4, { align: "center" });
    doc.setTextColor(...PDF_COLORS.ink).setFontSize(11).text(`#${data.number}`, right, 24, {
      align: "right",
    });
    doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...PDF_COLORS.muted);
    doc.text(
      `${kind === "invoice" ? "Issue date" : "Date"}: ${formatCommercialDate(data.issueDate)}`,
      right,
      30,
      { align: "right" },
    );

    const ruleY = Math.max(35, infoY + 2);
    doc.setDrawColor(...PDF_COLORS.line).setLineWidth(0.5).line(margin, ruleY, right, ruleY);
    return ruleY + 7;
  };

  const tableHeader = (top: number) => {
    doc.setFillColor(...PDF_COLORS.ink).rect(margin, top, contentWidth, 9, "F");
    doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(255);
    doc.text("#", margin + 4, top + 5.8);
    doc
      .setFontSize(7.5)
      .text(
        kind === "quotation" ? "ITEM DESCRIPTION" : "ITEM & SERVICES RENDERED",
        margin + 12,
        top + 5.8,
      );
    doc.text("QTY", 129, top + 5.8, { align: "right" });
    doc.text(kind === "quotation" ? "UNIT PRICE" : "RATE (KES)", 161, top + 5.8, {
      align: "right",
    });
    doc.text(kind === "quotation" ? "TOTAL (KES)" : "AMOUNT (KES)", right - 3, top + 5.8, {
      align: "right",
    });
  };

  const newTablePage = () => {
    y = pageHeader() + 2;
    tableHeader(y);
    y += 11;
  };

  y = pageHeader();
  const summaryY = y;
  const clientLines: { text: string; bold: boolean }[] = [
    { text: data.clientName || "Client name", bold: true },
    ...(data.clientAttention ? [{ text: `Attention: ${data.clientAttention}`, bold: false }] : []),
    ...(data.clientAddress ? [{ text: `Address: ${data.clientAddress}`, bold: false }] : []),
    ...(data.clientEmail ? [{ text: `Email: ${data.clientEmail}`, bold: false }] : []),
    ...(kind === "invoice" && data.clientPin
      ? [{ text: `PIN: ${data.clientPin}`, bold: false }]
      : []),
  ];
  const wrappedClientLines = clientLines.map(({ text, bold }) => {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(8.5);
    return { text: doc.splitTextToSize(text, 79) as string[], bold };
  });

  const overview: [string, string][] =
    kind === "quotation"
      ? [
          ["Valid Until:", `${formatCommercialDate(data.validUntil)}`],
          ["Prepared By:", data.preparedBy],
          ["Project Ref:", data.projectRef],
        ]
      : [
          ["Payment Due:", formatCommercialDate(data.dueDate)],
          ["Status:", data.paymentStatus],
          ["PO Ref:", data.poRef],
          ...(data.quoteNumber ? ([["Quote Ref:", data.quoteNumber]] as [string, string][]) : []),
        ];

  const wrappedOverview = overview.map(([label, value]) => {
    doc.setFont("helvetica", "bold").setFontSize(8);
    const labelLines = doc.splitTextToSize(label, 25) as string[];
    doc.setFont("helvetica", "normal").setFontSize(8.5);
    const valueLines = doc.splitTextToSize(value || "—", 48) as string[];
    return { labelLines, valueLines };
  });

  const clientHeight = wrappedClientLines.reduce(
    (sum, line) => sum + Math.max(1, line.text.length) * 4.1,
    0,
  );
  const overviewHeight = wrappedOverview.reduce(
    (sum, row) => sum + Math.max(row.labelLines.length, row.valueLines.length, 1) * 4.3 + 1,
    0,
  );
  const summaryHeight = Math.max(clientHeight, overviewHeight) + 18;
  doc
    .setFillColor(...PDF_COLORS.pale)
    .setDrawColor(...PDF_COLORS.line)
    .roundedRect(margin, summaryY, contentWidth, summaryHeight, 2, 2, "FD");
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...PDF_COLORS.muted);
  doc.text(kind === "quotation" ? "PREPARED FOR" : "BILLED TO", margin + 5, summaryY + 6);
  doc.text(kind === "quotation" ? "QUOTATION OVERVIEW" : "PAYMENT INFO", 110, summaryY + 6);
  let clientY = summaryY + 13;
  wrappedClientLines.forEach(({ text, bold }) => {
    doc
      .setFont("helvetica", bold ? "bold" : "normal")
      .setFontSize(8.5)
      .setTextColor(...PDF_COLORS.ink);
    doc.text(text, margin + 5, clientY);
    clientY += Math.max(1, text.length) * 4.1;
  });
  let overviewY = summaryY + 13;
  wrappedOverview.forEach(({ labelLines, valueLines }) => {
    doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(...PDF_COLORS.ink);
    doc.text(labelLines, 110, overviewY);
    doc.setFont("helvetica", "normal").setFontSize(8.5);
    doc.text(valueLines, 137, overviewY);
    overviewY += Math.max(labelLines.length, valueLines.length, 1) * 4.3 + 1;
  });

  y = summaryY + summaryHeight + 7;
  if (y + 22 > bottom) newTablePage();
  tableHeader(y);
  y += 11;
  data.lines.forEach((line, index) => {
    doc.setFont("helvetica", "bold").setFontSize(8.5);
    const descriptionLines = doc.splitTextToSize(
      line.description || "Item description",
      88,
    ) as string[];
    doc.setFont("helvetica", "normal");
    const detailLines = line.details.trim()
      ? (doc.splitTextToSize(line.details, 88) as string[])
      : [];
    const textLines = [
      ...descriptionLines.map((text) => ({ text, bold: true })),
      ...detailLines.map((text) => ({ text, bold: false })),
    ];
    let textIndex = 0;
    let firstChunk = true;
    do {
      if (y + 13 > bottom) newTablePage();
      const slots = Math.max(1, Math.floor((bottom - y - 7) / lineHeight));
      const chunk = textLines.slice(textIndex, textIndex + slots);
      const rowHeight = Math.max(13, 7 + chunk.length * lineHeight);
      if (index % 2 === 1) doc.setFillColor(...PDF_COLORS.pale).rect(margin, y, contentWidth, rowHeight, "F");
      doc
        .setDrawColor(...PDF_COLORS.line)
        .setLineWidth(0.2)
        .line(margin, y + rowHeight, right, y + rowHeight);
      if (firstChunk) {
        doc
          .setFont("helvetica", "normal")
          .setFontSize(8.5)
          .setTextColor(...PDF_COLORS.ink)
          .text(String(index + 1), margin + 4, y + 5.5);
        doc.text(String(line.quantity), 129, y + 5.5, { align: "right" });
        doc.text(formatKES(line.unitPrice), 161, y + 5.5, { align: "right" });
        doc
          .setFont("helvetica", "bold")
          .text(formatKES(totals.lineTotals[index] ?? 0), right - 3, y + 5.5, { align: "right" });
      }
      chunk.forEach(({ text, bold }, chunkIndex) => {
        doc
          .setFont("helvetica", bold ? "bold" : "normal")
          .setFontSize(8.5)
          .setTextColor(...(bold ? PDF_COLORS.ink : PDF_COLORS.muted));
        doc.text(text, margin + 12, y + 5.5 + chunkIndex * lineHeight);
      });
      y += rowHeight;
      textIndex += chunk.length;
      firstChunk = false;
      if (textIndex < textLines.length) newTablePage();
    } while (textIndex < textLines.length);
  });

  y += 7;
  const extraText = kind === "quotation" ? data.terms : data.paymentInstructions;
  const extraTitle = kind === "quotation" ? "TERMS & CONDITIONS:" : "PAYMENT INSTRUCTIONS:";
  const extraLines: string[] = [];
  extraText.split("\n").forEach((line) => {
    const wrapped = doc.splitTextToSize(
      line.trim() ? `• ${line}` : "",
      contentWidth - 14,
    ) as string[];
    extraLines.push(...wrapped);
  });
  let extraIndex = 0;
  let showExtraHeading = true;
  do {
    if (y + 22 > bottom) {
      doc.addPage();
      y = pageHeader() + 5;
    }
    const availableLines = Math.max(1, Math.floor((bottom - y - 15) / lineHeight));
    const chunk = extraLines.slice(extraIndex, extraIndex + availableLines);
    const boxHeight = Math.max(20, 13 + chunk.length * lineHeight);
    doc.setFillColor(...PDF_COLORS.pale).roundedRect(margin, y, contentWidth, boxHeight, 2, 2, "F");
    doc.setFillColor(...PDF_COLORS.orange).rect(margin, y, 1.2, boxHeight, "F");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(8.5)
      .setTextColor(...PDF_COLORS.muted)
      .text(showExtraHeading ? extraTitle : `${extraTitle} (CONTINUED)`, margin + 5, y + 7);
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...PDF_COLORS.muted);
    chunk.forEach((lineText, chunkIndex) => {
      if (lineText) doc.text(lineText, margin + 5, y + 13 + chunkIndex * lineHeight);
    });
    y += boxHeight + 7;
    extraIndex += chunk.length;
    showExtraHeading = false;
    if (extraIndex < extraLines.length) {
      doc.addPage();
      y = pageHeader() + 5;
    }
  } while (extraIndex < extraLines.length);

  const totalsHeight = 34;
  const remittanceRows = [data.bankName, data.accountName, data.paybillAccount].map((value) => {
    doc.setFont("helvetica", "normal").setFontSize(8);
    return doc.splitTextToSize(value || "—", 51) as string[];
  });
  const remittanceHeight =
    kind === "invoice"
      ? 18 + Math.max(...remittanceRows.map((lines) => lines.length)) * 4.2
      : 0;
  if (y + totalsHeight + remittanceHeight + 14 > bottom) {
    doc.addPage();
    y = pageHeader() + 5;
  }

  const totalsX = 118;
  const moneyRow = (label: string, value: number, rowY: number, bold = false) => {
    doc
      .setFont("helvetica", bold ? "bold" : "normal")
      .setFontSize(bold ? 10 : 8.7)
      .setTextColor(...PDF_COLORS.ink);
    doc.text(label, totalsX, rowY);
    doc.text(formatKES(value), right - 3, rowY, { align: "right" });
  };
  doc
    .setFillColor(...PDF_COLORS.pale)
    .roundedRect(totalsX - 4, y, right - totalsX + 4, totalsHeight, 2, 2, "F");
  let totalY = y + 6;
  moneyRow("Subtotal:", totals.subtotal, totalY);
  totalY += 5.8;
  moneyRow(`VAT (${data.vatRate}%):`, totals.vat, totalY);
  totalY += 5.8;
  moneyRow("Discount:", -totals.discount, totalY);
  totalY += 2;
  doc.setDrawColor(...PDF_COLORS.line).setLineWidth(0.5).line(totalsX, totalY, right - 4, totalY);
  totalY += 6.5;
  moneyRow(kind === "invoice" ? "AMOUNT DUE" : "TOTAL", totals.total, totalY, true);
  y += totalsHeight + 8;

  if (kind === "quotation") {
    const authHeight = 24;
    if (y + authHeight > bottom) {
      doc.addPage();
      y = pageHeader() + 5;
    }
    doc
      .setDrawColor(...PDF_COLORS.line)
      .setLineDashPattern([1.5, 1.5], 0)
      .roundedRect(margin, y, contentWidth, authHeight, 2, 2, "S");
    doc.setLineDashPattern([], 0);
    doc
      .setFont("helvetica", "bold")
      .setFontSize(8.5)
      .setTextColor(...PDF_COLORS.muted)
      .text("ACCEPTANCE & AUTHORIZATION", margin + 5, y + 6);
    doc
      .setFont("helvetica", "normal")
      .setFontSize(8)
      .text(
        "To accept this quotation, please sign below or confirm via formal purchase order.",
        margin + 5,
        y + 11,
      );
    doc.setDrawColor(...PDF_COLORS.line).line(margin + 5, y + 14, right - 5, y + 14);
    doc
      .setFont("helvetica", "bold")
      .text("Client Signature: __________________________", margin + 5, y + 20);
    doc.text("Date: ______________", right - 5, y + 20, { align: "right" });
  } else {
    if (y + remittanceHeight > bottom) {
      doc.addPage();
      y = pageHeader() + 5;
    }
    doc
      .setFillColor(...PDF_COLORS.pale)
      .setDrawColor(...PDF_COLORS.line)
      .roundedRect(margin, y, contentWidth, remittanceHeight, 2, 2, "FD");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(8.5)
      .setTextColor(...PDF_COLORS.muted)
      .text("REMITTANCE DETAILS", margin + 5, y + 6);
    const columns = [margin + 5, margin + 65, margin + 125];
    const remittance: [string, string][] = [
      ["Bank Name:", data.bankName],
      ["Account Name:", data.accountName],
      ["Paybill / Account No:", data.paybillAccount],
    ];
    remittance.forEach(([label], index) => {
      const x = columns[index] ?? margin + 5;
      const lines = remittanceRows[index] ?? ["—"];
      doc
        .setFont("helvetica", "bold")
        .setFontSize(7.5)
        .setTextColor(...PDF_COLORS.ink)
        .text(label, x, y + 12);
      doc
        .setFont("helvetica", "normal")
        .setFontSize(8)
        .setTextColor(...PDF_COLORS.muted)
        .text(lines, x, y + 17);
    });
  }

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...PDF_COLORS.line).setLineWidth(0.3).line(margin, 285, right, 285);
    doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(...PDF_COLORS.muted);
    doc.text(`${OFFICE.name} · ${title}`, margin, 290);
    doc.text(`Page ${page} of ${pageCount}`, right, 290, { align: "right" });
  }

  const filename = `${kind === "quotation" ? "Centerbolt-Quotation" : "Centerbolt-Invoice"}-${cleanFilePart(data.number)}.pdf`;
  doc.save(filename);
}

/** Generate and download a branded A4 PDF for an official Centerbolt Payment Receipt. */
export async function downloadReceiptPdf(receipt: ReceiptDocument) {
  const [{ jsPDF }, imageData] = await Promise.all([import("jspdf"), companyLogoData()]);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 15;
  const width = 210;
  const right = width - margin;
  const contentWidth = width - margin * 2;
  const balanceInfo = calculateReceiptBalance(receipt.invoiceTotal, receipt.amountReceived);

  // Header
  doc.addImage(imageData, "PNG", margin, 10, 18, 18);
  doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(...PDF_COLORS.ink);
  doc.text(OFFICE.name.toUpperCase(), margin + 24, 15);
  doc.setFont("helvetica", "normal").setFontSize(8.2).setTextColor(...PDF_COLORS.muted);
  doc.text(OFFICE.address, margin + 24, 21);
  doc.text(`${OFFICE.poBox} · ${OFFICE.email} · ${OFFICE.phone}`, margin + 24, 25);

  const panelX = 151;
  const panelWidth = right - panelX;
  doc.setFillColor(...PDF_COLORS.orange).roundedRect(panelX, 10, panelWidth, 8, 1, 1, "F");
  doc
    .setFont("helvetica", "bold")
    .setFontSize(7.6)
    .setTextColor(255)
    .text("OFFICIAL RECEIPT", panelX + panelWidth / 2, 15.4, { align: "center" });
  doc.setTextColor(...PDF_COLORS.ink).setFontSize(11).text(`#${receipt.number}`, right, 24, {
    align: "right",
  });
  doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...PDF_COLORS.muted);
  doc.text(`Date: ${formatCommercialDate(receipt.issueDate)}`, right, 30, { align: "right" });

  doc.setDrawColor(...PDF_COLORS.line).setLineWidth(0.5).line(margin, 36, right, 36);

  // Received From & Invoice Link Box
  const summaryY = 44;
  const clientLines = [
    receipt.clientName || "Client name",
    receipt.clientAttention ? `Attention: ${receipt.clientAttention}` : "",
    receipt.clientAddress ? `Address: ${receipt.clientAddress}` : "",
    receipt.clientEmail ? `Email: ${receipt.clientEmail}` : "",
    receipt.clientPin ? `PIN: ${receipt.clientPin}` : "",
  ].filter(Boolean);

  const wrappedClient = doc.splitTextToSize(clientLines.join("\n"), 82) as string[];
  const boxHeight = Math.max(42, wrappedClient.length * 4.5 + 16);

  doc
    .setFillColor(...PDF_COLORS.pale)
    .setDrawColor(...PDF_COLORS.line)
    .roundedRect(margin, summaryY, contentWidth, boxHeight, 2, 2, "FD");
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...PDF_COLORS.muted);
  doc.text("RECEIVED WITH THANKS FROM", margin + 5, summaryY + 7);
  doc.text("PAYMENT DETAILS", 112, summaryY + 7);

  doc.setFont("helvetica", "normal").setFontSize(8.8).setTextColor(...PDF_COLORS.ink);
  doc.text(wrappedClient, margin + 5, summaryY + 14);

  const paymentMeta: [string, string][] = [
    ["Invoice Ref:", receipt.invoiceNumber || "—"],
    ...(receipt.quoteNumber ? ([["Quote Ref:", receipt.quoteNumber]] as [string, string][]) : []),
    ["Method:", receipt.paymentMethod || "—"],
    ["Reference:", receipt.paymentReference || "—"],
    ["Status:", balanceInfo.fullyPaid ? "PAID IN FULL" : "PARTIAL PAYMENT"],
  ];

  let py = summaryY + 14;
  paymentMeta.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold").setFontSize(8.2).setTextColor(...PDF_COLORS.ink);
    doc.text(label, 112, py);
    doc.setFont("helvetica", "normal").setFontSize(8.5);
    doc.text(value, 138, py);
    py += 5.5;
  });

  // Financial Breakdown Table
  let y = summaryY + boxHeight + 10;
  doc.setFillColor(...PDF_COLORS.ink).rect(margin, y, contentWidth, 9, "F");
  doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(255);
  doc.text("PAYMENT SETTLEMENT SUMMARY", margin + 5, y + 5.8);
  doc.text("AMOUNT (KES)", right - 5, y + 5.8, { align: "right" });
  y += 9;

  const rows: [string, string, boolean][] = [
    [
      `Invoice #${receipt.invoiceNumber} — Total Billed`,
      formatKES(receipt.invoiceTotal),
      false,
    ],
    [
      `Amount Received (${receipt.paymentMethod} · ${receipt.paymentReference || "Confirmed"})`,
      formatKES(balanceInfo.received),
      true,
    ],
    [
      "Outstanding Balance",
      formatKES(balanceInfo.balance),
      false,
    ],
  ];

  rows.forEach(([label, value, highlight], idx) => {
    const rowH = 11;
    if (highlight) {
      doc.setFillColor(...PDF_COLORS.pale).rect(margin, y, contentWidth, rowH, "F");
    }
    doc
      .setDrawColor(...PDF_COLORS.line)
      .setLineWidth(0.25)
      .line(margin, y + rowH, right, y + rowH);
    doc
      .setFont("helvetica", highlight ? "bold" : "normal")
      .setFontSize(9)
      .setTextColor(...(idx === 1 ? PDF_COLORS.orange : PDF_COLORS.ink));
    doc.text(label, margin + 5, y + 7);
    doc.text(value, right - 5, y + 7, { align: "right" });
    y += rowH;
  });

  // Notes / Stamp
  y += 10;
  doc.setFillColor(...PDF_COLORS.pale).roundedRect(margin, y, contentWidth, 24, 2, 2, "F");
  doc.setFillColor(...PDF_COLORS.orange).rect(margin, y, 1.2, 24, "F");
  doc
    .setFont("helvetica", "bold")
    .setFontSize(8.5)
    .setTextColor(...PDF_COLORS.muted)
    .text("RECEIPT NOTES & CONFIRMATION", margin + 5, y + 7);
  doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...PDF_COLORS.ink);
  doc.text(
    receipt.notes || "Thank you for your business with Centerbolt Technologies Limited.",
    margin + 5,
    y + 14,
  );

  doc.setDrawColor(...PDF_COLORS.line).setLineWidth(0.3).line(margin, 285, right, 285);
  doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(...PDF_COLORS.muted);
  doc.text(`${OFFICE.name} · OFFICIAL RECEIPT`, margin, 290);
  doc.text("Page 1 of 1", right, 290, { align: "right" });

  doc.save(`Centerbolt-Receipt-${cleanFilePart(receipt.number)}.pdf`);
}

/**
 * Generate and download a complete, developer-ready A4 PDF containing all
 * 8 sections of the Software & Application Project Request Form.
 */
export async function downloadProjectScopePdf(profile: ClientProfile) {
  const [{ jsPDF }, imageData] = await Promise.all([import("jspdf"), companyLogoData()]);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const width = 210;
  const margin = 15;
  const right = width - margin;
  const contentWidth = width - margin * 2;
  const bottom = 276;
  let y = 18;

  const drawHeader = () => {
    doc.addImage(imageData, "PNG", margin, 10, 16, 16);
    doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(...PDF_COLORS.ink);
    doc.text(OFFICE.name.toUpperCase(), margin + 20, 15);
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...PDF_COLORS.muted);
    doc.text(`${OFFICE.address} · ${OFFICE.email} · ${OFFICE.phone}`, margin + 20, 20.5);

    const badgeW = 54;
    const badgeX = right - badgeW;
    doc.setFillColor(...PDF_COLORS.orange).roundedRect(badgeX, 10, badgeW, 7.5, 1, 1, "F");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(7.5)
      .setTextColor(255)
      .text("PROJECT SCOPE BRIEF", badgeX + badgeW / 2, 15, { align: "center" });
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...PDF_COLORS.muted);
    doc.text(
      `Generated: ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`,
      right,
      23,
      { align: "right" },
    );
    doc.setDrawColor(...PDF_COLORS.line).setLineWidth(0.5).line(margin, 29, right, 29);
    return 36;
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > bottom) {
      doc.addPage();
      y = drawHeader();
    }
  };

  const drawSectionTitle = (number: string, title: string, subtitle?: string) => {
    ensureSpace(16);
    doc.setFillColor(...PDF_COLORS.ink).roundedRect(margin, y, contentWidth, 8.5, 1.5, 1.5, "F");
    doc.setFillColor(...PDF_COLORS.orange).rect(margin, y, 2.2, 8.5, "F");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(9)
      .setTextColor(255)
      .text(`${number}: ${title.toUpperCase()}`, margin + 5, y + 5.7);
    y += 10.5;
    if (subtitle) {
      doc.setFont("helvetica", "italic").setFontSize(8).setTextColor(...PDF_COLORS.muted);
      doc.text(subtitle, margin, y);
      y += 4.5;
    }
  };

  const drawField = (label: string, value: string | string[]) => {
    const formatted = Array.isArray(value)
      ? value.length > 0
        ? value.map((item) => `[x] ${item}`).join("\n")
        : "None selected"
      : value.trim() || "—";

    doc.setFont("helvetica", "bold").setFontSize(8.2);
    const labelLines = doc.splitTextToSize(label, contentWidth - 8) as string[];
    doc.setFont("helvetica", "normal").setFontSize(8.5);
    const valueLines = doc.splitTextToSize(formatted, contentWidth - 8) as string[];
    const blockHeight = labelLines.length * 4 + valueLines.length * 4.2 + 4.5;

    if (blockHeight > bottom - 40) {
      // Long paragraph: render label then stream lines across pages
      ensureSpace(14);
      doc.setFont("helvetica", "bold").setFontSize(8.2).setTextColor(...PDF_COLORS.ink);
      doc.text(labelLines, margin + 2, y);
      y += labelLines.length * 4 + 1;
      doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...PDF_COLORS.muted);
      valueLines.forEach((line) => {
        ensureSpace(5);
        doc.text(line, margin + 4, y);
        y += 4.2;
      });
      y += 2;
      return;
    }

    ensureSpace(blockHeight + 1.5);
    doc.setFillColor(...PDF_COLORS.pale).roundedRect(margin, y, contentWidth, blockHeight, 1.5, 1.5, "F");
    doc.setFont("helvetica", "bold").setFontSize(8.2).setTextColor(...PDF_COLORS.ink);
    doc.text(labelLines, margin + 4, y + 4.2);
    doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...PDF_COLORS.muted);
    doc.text(valueLines, margin + 4, y + 4.2 + labelLines.length * 4 + 0.5);
    y += blockHeight + 2.2;
  };

  y = drawHeader();

  // Document Headline
  doc.setFont("helvetica", "bold").setFontSize(14).setTextColor(...PDF_COLORS.ink);
  doc.text("Software & Application Project Request Form", margin, y);
  y += 5.5;
  doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...PDF_COLORS.muted);
  doc.text(
    `Client: ${profile.organisationName || "—"} · Project: ${profile.projectTitle || "Untitled Scope"}`,
    margin,
    y,
  );
  y += 7;

  // Section 1
  drawSectionTitle(
    "SECTION 1",
    "Client & Organization Details",
    "Basic contact and background information",
  );
  drawField("1. Full Name", profile.contactName);
  drawField("2. Role / Title in Organization", profile.contactRole);
  drawField(
    "3. Company / Organization / Institution Name",
    `${profile.organisationName || "—"} (${profile.kind === "school" ? "School / Institution" : "Organisation"}${profile.institutionLevel ? ` · ${profile.institutionLevel}` : ""})`,
  );
  drawField(
    "4. Industry / Sector",
    profile.industrySector === "Other" && profile.industryOther
      ? `Other: ${profile.industryOther}`
      : profile.industrySector,
  );
  drawField("5. Email Address", profile.email);
  drawField("6. Phone Number / WhatsApp Number", profile.phone);
  drawField(
    "7. Location (City, County/Country) & Postal",
    [profile.address, profile.postalAddress, profile.pin ? `KRA PIN: ${profile.pin}` : ""]
      .filter(Boolean)
      .join(" · "),
  );
  drawField("8. Current Website / Social Media Links", profile.currentWebLinks);
  drawField("9. Preferred Communication Channel", profile.preferredChannels);

  // Section 2
  drawSectionTitle("SECTION 2", "Project Type & Platform", "What are we building?");
  drawField("10. Project Status", profile.projectStatus);
  drawField(
    "11. Solutions Needed",
    profile.solutionTypes.map((s) =>
      s === "Other" && profile.solutionOther ? `Other: ${profile.solutionOther}` : s,
    ),
  );
  drawField("12. Existing Website / System URL or App Name", profile.existingSystemUrl);

  // Section 3
  drawSectionTitle("SECTION 3", "Project Overview & Goals", "Understanding the 'Why'");
  drawField("13. Project Name / Working Title", profile.projectTitle);
  drawField("14. Brief Description of the Project", profile.projectDescription || profile.systemNeeds);
  drawField("15. Main Problem Trying to Solve", profile.mainProblem);
  drawField(
    "16. Primary Users of the System",
    [
      ...profile.primaryUsers,
      ...(profile.otherUsersNote ? [`Additional user groups: ${profile.otherUsersNote}`] : []),
    ],
  );
  drawField("17. Top 3 Goals for This Software", profile.topGoals);
  drawField("18. Reference Examples (Inspiration)", profile.referenceExamples);

  // Section 4
  drawSectionTitle(
    "SECTION 4",
    "Core Features & Functional Requirements",
    "Checked modules and custom developer workflows",
  );
  drawField("A. Authentication & User Access", profile.authFeatures);
  drawField("B1. Website / Informational Features", profile.websiteFeatures);
  drawField("B2. System / Management Features", profile.systemFeatures);
  drawField("C1. Accept Payments?", profile.paymentAcceptance);
  drawField("C2. Supported Payment Methods", profile.paymentMethods);
  drawField("C3. Additional E-Commerce Features", profile.ecommerceFeatures);
  drawField(
    "Specific Custom Features / Unique Workflows (Not Covered Above)",
    profile.customWorkflows,
  );

  // Section 5
  drawSectionTitle(
    "SECTION 5",
    "Hardware, Hosting & Technical Preferences",
    "Infrastructure and third-party integrations",
  );
  drawField("26. Hardware Integration Needed", profile.hardwareIntegrations);
  drawField(
    "27. Domain Name Status",
    profile.hasDomain.startsWith("Yes") && profile.domainName
      ? `${profile.hasDomain} — ${profile.domainName}`
      : profile.hasDomain,
  );
  drawField(
    "28. Web Hosting / Servers / Cloud Accounts",
    profile.hostingDetails
      ? `${profile.hasHosting} (${profile.hostingDetails})`
      : profile.hasHosting,
  );
  drawField(
    "29. Business Email Accounts",
    profile.needsBusinessEmail.startsWith("Yes") && profile.businessEmailCount
      ? `${profile.needsBusinessEmail} — Count: ${profile.businessEmailCount}`
      : profile.needsBusinessEmail,
  );
  drawField(
    "30. Third-Party Integrations Needed",
    profile.thirdPartyIntegrations.map((item) =>
      item === "Other" && profile.thirdPartyOther ? `Other: ${profile.thirdPartyOther}` : item,
    ),
  );

  // Section 6
  drawSectionTitle("SECTION 6", "Design, Branding & Content", "Look, feel, and copy responsibility");
  drawField("31. Existing Branding Materials", profile.brandingMaterials);
  drawField("32. Preferred Visual Style", profile.preferredVisualStyles);
  drawField("33. Content & Media Provider", profile.contentProvider);

  // Section 7
  drawSectionTitle("SECTION 7", "Timeline, Budget & Support", "Schedule, budget, and handover");
  drawField(
    "34. Target Launch Date / Timeline",
    profile.targetTimeline === "Specific Event/Deadline Date" && profile.specificDeadlineDate
      ? `${profile.targetTimeline}: ${formatCommercialDate(profile.specificDeadlineDate)}`
      : profile.targetTimeline,
  );
  drawField("35. Estimated Budget Range", profile.budgetRange);
  drawField("36. Ongoing Maintenance & Support", profile.maintenanceSupport);
  drawField("37. Staff Training Requirements", profile.staffTraining);

  // Section 8
  drawSectionTitle("SECTION 8", "Attachments, Extra Notes & Confirmation");
  drawField(
    "Selected Service Catalogue Items",
    profile.selectedServices.map(
      (item) => `${item.name} — Qty ${item.quantity} @ ${formatKES(item.unitPrice)} (VAT ${item.vatRate}%)`,
    ),
  );
  drawField("Supporting Documents Attached", profile.supportingDocuments);
  drawField("Anything Else We Should Know?", profile.additionalNotes || profile.notes);
  drawField(
    "Client Scope Confirmation",
    profile.acknowledged
      ? "Confirmed: The client confirmed this information is accurate and serves as an initial scope for quotation and project planning."
      : "Pending confirmation checkbox",
  );

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...PDF_COLORS.line).setLineWidth(0.3).line(margin, 285, right, 285);
    doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(...PDF_COLORS.muted);
    doc.text(`${OFFICE.name} · SOFTWARE & APPLICATION PROJECT REQUEST FORM`, margin, 290);
    doc.text(`Page ${page} of ${pageCount}`, right, 290, { align: "right" });
  }

  const slug = cleanFilePart(profile.projectTitle || profile.organisationName || "project-scope");
  doc.save(`Centerbolt-Project-Scope-${slug}.pdf`);
}
