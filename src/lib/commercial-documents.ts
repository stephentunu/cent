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

export const INDUSTRY_SECTORS = [
  "Education / School",
  "Healthcare / Medical",
  "Retail / E-commerce",
  "Hospitality",
  "Logistics",
  "Finance / SACCO",
  "Real Estate",
  "NGO / Non-Profit",
  "Government / Public Sector",
  "Personal Brand",
  "Other",
] as const;

export const COMMUNICATION_CHANNELS = [
  "WhatsApp",
  "Email",
  "Phone Call",
  "Google Meet / Zoom",
  "In-Person Meeting",
] as const;

export const PROJECT_STATUS_OPTIONS = [
  "Brand new project from scratch",
  "Redesign / Upgrade of an existing website or system",
  "Fixing / Completing an existing half-built system",
  "Adding new features/modules to an existing system",
] as const;

export const SOLUTION_TYPE_OPTIONS = [
  "Informational / Corporate Website (e.g., Company profile, school website, portfolio)",
  "E-commerce Website / Online Store",
  "Custom Web Application / Management System (e.g., POS, Hospital/Clinic System, School Portal, Inventory, Booking)",
  "Android Mobile Application (APK / Google Play Store)",
  "iOS Mobile Application (App Store)",
  "Cross-Platform Mobile App (Android & iOS)",
  "Progressive Web App (PWA – installable from browser)",
  "API / Backend / Webhook Integration (e.g., WhatsApp Bot, M-Pesa API, Third-party sync)",
  "Other",
] as const;

export const PRIMARY_USERS_OPTIONS = [
  "General Public / Customers / Guests",
  "Registered Members / Students / Patients",
  "Internal Staff / Cashiers / Receptionists / Teachers",
  "Managers / Administrators",
  "Field Workers / Drivers / Delivery Riders",
  "Vendors / Suppliers",
] as const;

export const AUTH_FEATURES_OPTIONS = [
  "No login required (Public site)",
  "Email & Password Login",
  "Phone Number & OTP (SMS/WhatsApp) Login",
  "Google / Social Login",
  "Multiple User Roles & Permissions (e.g., Admin, Staff, Cashier, Viewer, Student, Parent)",
  "Two-Factor Authentication (2FA)",
  "Audit Logs (Track who did what and when)",
  "Activity Timeouts / Auto-logout",
] as const;

export const WEBSITE_FEATURES_OPTIONS = [
  "Home, About, Services/Products, Contact Pages",
  "Blog / News / Announcements",
  "Photo / Video Gallery",
  "Contact / Inquiry Form",
  "Live Chat / WhatsApp Floating Button",
  "FAQ Section",
  "Multi-language Support (e.g., English, Swahili, French)",
  "Search Engine Optimization (SEO) Setup",
] as const;

export const SYSTEM_FEATURES_OPTIONS = [
  "Admin Dashboard with Analytics, Charts & KPIs",
  "Customer / Patient / Student / Member Records Management",
  "Inventory / Stock Tracking & Low-Stock Alerts",
  "Point of Sale (POS) / Billing / Invoicing",
  "Receipt Printing (Thermal Printer / Standard A4)",
  "Booking / Appointment / Reservation Scheduling",
  "Attendance Tracking (e.g., QR Code, Biometric, GPS Geofencing, OTP)",
  "Real-time GPS / Map Tracking (e.g., Vehicles, Deliveries, Ambulances)",
  "Document Uploads & File Management (PDFs, Images, IDs)",
  "Automated PDF / Excel / CSV Report Generation",
  "Bulk SMS / Email / WhatsApp Notifications",
  "Push Notifications (for Mobile/Web Apps)",
  "Offline Mode Support (Works without internet and syncs later)",
  "Data Import from existing Excel/CSV sheets",
] as const;

export const PAYMENT_ACCEPTANCE_OPTIONS = [
  "Yes – Online/Mobile Payments",
  "Yes – Recording Cash/Manual payments only (POS/System)",
  "No payments needed",
] as const;

export const PAYMENT_METHOD_OPTIONS = [
  "M-Pesa (STK Push / Paybill / Till Number)",
  "Credit / Debit Cards (Visa / Mastercard)",
  "Bank Transfer / PesaLink",
  "Cash on Delivery / In-person Cash",
  "Insurance / Corporate Credit Billing",
  "PayPal / International Gateways",
] as const;

export const ECOMMERCE_FEATURES_OPTIONS = [
  "Product Catalog with Categories & Variants (Size, Color, etc.)",
  "Shopping Cart & Checkout",
  "Order Tracking & Status Updates",
  "Discount Codes / Coupons",
  "Shipping / Delivery Fee Calculation",
] as const;

export const HARDWARE_INTEGRATION_OPTIONS = [
  "Thermal Receipt Printer (USB / Bluetooth / Network)",
  "Barcode / QR Code Scanner",
  "Standard Office Printer (A4/Wireless)",
  "Cash Drawer",
  "GPS Tracker Device",
  "Camera / Selfie Verification",
  "None",
] as const;

export const DOMAIN_STATUS_OPTIONS = [
  "Yes (Please enter it in the next field)",
  "No, I need help buying/registering one",
  "Not applicable (Mobile app / Local internal system only)",
] as const;

export const HOSTING_STATUS_OPTIONS = [
  "Yes (cPanel, VPS, AWS, Vercel, Render, etc.)",
  "No, please recommend and set up hosting for me",
  "I prefer a Local / Offline Office Server setup",
] as const;

export const BUSINESS_EMAIL_OPTIONS = [
  "Yes (Specify how many in the next field)",
  "No, already have them",
  "Not needed",
] as const;

export const THIRD_PARTY_INTEGRATIONS_OPTIONS = [
  "Google Maps / Location Services",
  "WhatsApp Business API / Chatbot",
  "SMS Gateway (e.g., Africa's Talking, Twilio)",
  "Google Analytics / Facebook Pixel",
  "Accounting Software / ERP",
  "Government / Regulatory APIs (e.g., eTIMS, SHA, etc.)",
  "Other",
] as const;

export const BRANDING_MATERIALS_OPTIONS = [
  "Logo (PNG/SVG)",
  "Brand Colors / Style Guide",
  "Company Profile / Brochure / Text Content",
  "Photos / Videos of Products, Staff, or Premises",
  "None yet (I need help creating them)",
] as const;

export const VISUAL_STYLE_OPTIONS = [
  "Clean, Minimal & Modern",
  "Corporate & Formal",
  "Bold, Colorful & Creative",
  '"System-style" Operational Dashboard (Data-focused, compact, functional)',
  "Dark Mode / Light Mode toggle",
  "Not sure — open to your recommendation",
] as const;

export const CONTENT_PROVIDER_OPTIONS = [
  "I will provide all text, images, and data",
  "I have some materials; I need help refining/creating the rest",
  "I need full content writing / placeholder setup",
] as const;

export const TARGET_TIMELINE_OPTIONS = [
  "Urgent (Less than 2 weeks)",
  "Standard (2 – 4 weeks)",
  "Medium (1 – 3 months)",
  "Flexible / No strict deadline",
  "Specific Event/Deadline Date",
] as const;

export const BUDGET_RANGE_OPTIONS = [
  "Under KES 25,000 / Under $200",
  "KES 25,000 – 60,000 / $200 – $500",
  "KES 60,000 – 150,000 / $500 – $1,200",
  "KES 150,000 – 350,000 / $1,200 – $2,800",
  "Over KES 350,000 / Over $2,800",
  "Not sure yet (Please advise based on my requirements)",
] as const;

export const MAINTENANCE_SUPPORT_OPTIONS = [
  "Yes, I want a monthly/annual maintenance & support retainer",
  "No, one-time build with handover & training only",
  "Maybe, let's discuss options after launch",
] as const;

export const TRAINING_REQUIREMENTS_OPTIONS = [
  "No training needed",
  "Video tutorials / User manual (PDF)",
  "Live remote training (Zoom/Google Meet)",
  "On-site in-person training",
] as const;

export type ClientProfile = {
  // Commercial metadata & template mode
  kind: "school" | "organisation";
  targetSolution: "system" | "website" | "both" | "it_services";
  institutionLevel: string;
  postalAddress: string;
  pin: string;
  purchaseOrderRef: string;
  selectedServices: ProfileNeedSelection[];

  // Section 1: Client & Organization Details
  contactName: string;
  contactRole: string;
  organisationName: string;
  industrySector: string;
  industryOther: string;
  email: string;
  phone: string;
  address: string;
  currentWebLinks: string;
  preferredChannels: string[];

  // Section 2: Project Type & Platform
  projectStatus: string;
  solutionTypes: string[];
  solutionOther: string;
  existingSystemUrl: string;

  // Section 3: Project Overview & Goals
  projectTitle: string;
  projectDescription: string;
  mainProblem: string;
  primaryUsers: string[];
  otherUsersNote: string;
  topGoals: string;
  referenceExamples: string;

  // Section 4: Core Features & Functional Requirements
  authFeatures: string[];
  websiteFeatures: string[];
  systemFeatures: string[];
  paymentAcceptance: string;
  paymentMethods: string[];
  ecommerceFeatures: string[];
  customWorkflows: string;

  // Section 5: Hardware, Hosting & Technical Preferences
  hardwareIntegrations: string[];
  hasDomain: string;
  domainName: string;
  hasHosting: string;
  hostingDetails: string;
  needsBusinessEmail: string;
  businessEmailCount: string;
  thirdPartyIntegrations: string[];
  thirdPartyOther: string;

  // Section 6: Design, Branding & Content
  brandingMaterials: string[];
  preferredVisualStyles: string[];
  contentProvider: string;

  // Section 7: Timeline, Budget & Support
  targetTimeline: string;
  specificDeadlineDate: string;
  budgetRange: string;
  maintenanceSupport: string;
  staffTraining: string[];

  // Section 8: Attachments & Confirmation
  supportingDocuments: string[];
  additionalNotes: string;
  acknowledged: boolean;

  // Legacy aliases kept synced for existing consumers/tests
  systemNeeds: string;
  notes: string;
};

export type ReceiptDocument = {
  number: string;
  issueDate: string;
  invoiceNumber: string;
  quoteNumber?: string | undefined;
  clientName: string;
  clientAttention: string;
  clientAddress: string;
  clientEmail: string;
  clientPin?: string | undefined;
  paymentMethod: string;
  paymentReference: string;
  amountReceived: number;
  invoiceTotal: number;
  notes?: string | undefined;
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

export const ORGANISATION_SECTOR_PRESETS = INDUSTRY_SECTORS;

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
  kind: z.enum(["school", "organisation"]).default("organisation"),
  targetSolution: z.enum(["system", "website", "both", "it_services"]).default("system"),
  institutionLevel: z.string().trim().max(100).default(""),
  postalAddress: z.string().trim().max(200).default(""),
  pin: z.string().trim().max(30).default(""),
  purchaseOrderRef: z.string().trim().max(100).default(""),
  selectedServices: z.array(profileSelectionSchema).default([]),

  contactName: z.string().trim().max(120).default(""),
  contactRole: z.string().trim().max(100).default(""),
  organisationName: z.string().trim().min(2, "Enter the Company / Organization / Institution Name").max(120),
  industrySector: z.string().trim().max(100).default("Other"),
  industryOther: z.string().trim().max(120).default(""),
  email: z.union([z.literal(""), z.string().email("Enter a valid Email Address").max(255)]).default(""),
  phone: z.string().trim().max(40).default(""),
  address: z.string().trim().max(300).default(""),
  currentWebLinks: z.string().trim().max(300).default(""),
  preferredChannels: z.array(z.string()).default([]),

  projectStatus: z.string().trim().max(160).default(""),
  solutionTypes: z.array(z.string()).default([]),
  solutionOther: z.string().trim().max(200).default(""),
  existingSystemUrl: z.string().trim().max(300).default(""),

  projectTitle: z.string().trim().max(160).default(""),
  projectDescription: z.string().trim().max(4000).default(""),
  mainProblem: z.string().trim().max(3000).default(""),
  primaryUsers: z.array(z.string()).default([]),
  otherUsersNote: z.string().trim().max(300).default(""),
  topGoals: z.string().trim().max(2500).default(""),
  referenceExamples: z.string().trim().max(2500).default(""),

  authFeatures: z.array(z.string()).default([]),
  websiteFeatures: z.array(z.string()).default([]),
  systemFeatures: z.array(z.string()).default([]),
  paymentAcceptance: z.string().trim().max(140).default("No payments needed"),
  paymentMethods: z.array(z.string()).default([]),
  ecommerceFeatures: z.array(z.string()).default([]),
  customWorkflows: z.string().trim().max(4000).default(""),

  hardwareIntegrations: z.array(z.string()).default([]),
  hasDomain: z.string().trim().max(140).default(""),
  domainName: z.string().trim().max(160).default(""),
  hasHosting: z.string().trim().max(140).default(""),
  hostingDetails: z.string().trim().max(240).default(""),
  needsBusinessEmail: z.string().trim().max(140).default(""),
  businessEmailCount: z.string().trim().max(60).default(""),
  thirdPartyIntegrations: z.array(z.string()).default([]),
  thirdPartyOther: z.string().trim().max(240).default(""),

  brandingMaterials: z.array(z.string()).default([]),
  preferredVisualStyles: z.array(z.string()).default([]),
  contentProvider: z.string().trim().max(160).default(""),

  targetTimeline: z.string().trim().max(140).default(""),
  specificDeadlineDate: z.string().trim().max(40).default(""),
  budgetRange: z.string().trim().max(140).default(""),
  maintenanceSupport: z.string().trim().max(140).default(""),
  staffTraining: z.array(z.string()).default([]),

  supportingDocuments: z.array(z.string()).default([]),
  additionalNotes: z.string().trim().max(3000).default(""),
  acknowledged: z.boolean().default(false),

  systemNeeds: z.string().trim().max(4000).default(""),
  notes: z.string().trim().max(3000).default(""),
});

/**
 * Strict validator for interactive submission / PDF scope export of the
 * Software & Application Project Request Form (enforces every Required field).
 */
export const strictProjectProfileSchema = clientProfileSchema.superRefine((data, ctx) => {
  if (data.contactName.trim().length < 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["contactName"],
      message: "Section 1: Full Name is required",
    });
  }
  if (!data.email.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["email"],
      message: "Section 1: Email Address is required",
    });
  }
  if (data.phone.trim().length < 7) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["phone"],
      message: "Section 1: Phone Number / WhatsApp Number is required",
    });
  }
  if (!data.projectStatus.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["projectStatus"],
      message: "Section 2: Select your Project Status",
    });
  }
  if (data.solutionTypes.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["solutionTypes"],
      message: "Section 2: Select at least one solution type you need",
    });
  }
  if (data.solutionTypes.includes("Other") && !data.solutionOther.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["solutionOther"],
      message: "Section 2: Specify the 'Other' solution type",
    });
  }
  if (data.projectTitle.trim().length < 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["projectTitle"],
      message: "Section 3: Project Name / Working Title is required",
    });
  }
  if (data.projectDescription.trim().length < 10) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["projectDescription"],
      message: "Section 3: Provide a brief description of the project (at least 10 characters)",
    });
  }
  if (data.mainProblem.trim().length < 10) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["mainProblem"],
      message: "Section 3: Describe the main problem you are trying to solve",
    });
  }
  if (data.hasDomain.startsWith("Yes") && !data.domainName.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["domainName"],
      message: "Section 5: Enter your existing domain name",
    });
  }
  if (data.needsBusinessEmail.startsWith("Yes") && !data.businessEmailCount.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["businessEmailCount"],
      message: "Section 5: Specify how many business email accounts you need",
    });
  }
  if (data.targetTimeline === "Specific Event/Deadline Date" && !data.specificDeadlineDate.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["specificDeadlineDate"],
      message: "Section 7: Select the specific target deadline date",
    });
  }
  if (!data.acknowledged) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["acknowledged"],
      message: "Section 8: Please tick the acknowledgment checkbox to confirm your project scope",
    });
  }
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

/** Build a readable scope summary from the 8-section Project Request Profile. */
export function summarizeProjectProfileScope(profile: ClientProfile): string {
  const solutions = [
    ...profile.solutionTypes.filter((s) => s !== "Other"),
    ...(profile.solutionTypes.includes("Other") && profile.solutionOther
      ? [`Other: ${profile.solutionOther}`]
      : []),
  ];
  const featureCount =
    profile.authFeatures.length +
    profile.websiteFeatures.length +
    profile.systemFeatures.length +
    profile.paymentMethods.length +
    profile.ecommerceFeatures.length;

  const parts = [
    profile.projectTitle ? `Project: ${profile.projectTitle}` : "",
    profile.projectStatus ? `Status: ${profile.projectStatus}` : "",
    solutions.length ? `Solutions: ${solutions.join("; ")}` : "",
    profile.projectDescription || profile.systemNeeds,
    profile.mainProblem ? `Problem to Solve: ${profile.mainProblem}` : "",
    featureCount > 0 ? `Selected Functional Requirements: ${featureCount} modules checked` : "",
    profile.customWorkflows ? `Custom Workflows: ${profile.customWorkflows}` : "",
    profile.targetTimeline
      ? `Timeline: ${profile.targetTimeline}${profile.specificDeadlineDate ? ` (${profile.specificDeadlineDate})` : ""}`
      : "",
    profile.budgetRange ? `Indicative Budget: ${profile.budgetRange}` : "",
  ].filter(Boolean);

  return parts.join("\n");
}

/** Generate a Quotation controlled by a validated School / Client Profile Template. */
export function commercialDocumentFromProfile(
  profile: ClientProfile,
  now = new Date(),
): CommercialDocument {
  const parsed = clientProfileSchema.parse(profile);
  const document = createCommercialDocument("quotation", now);

  const sectorLabel =
    parsed.industrySector === "Other" && parsed.industryOther
      ? parsed.industryOther
      : parsed.industrySector || parsed.institutionLevel;

  const solutionSummary =
    parsed.solutionTypes.length > 0
      ? parsed.solutionTypes
          .map((s) => (s === "Other" && parsed.solutionOther ? `Other: ${parsed.solutionOther}` : s))
          .join(", ")
      : PROFILE_SOLUTION_OPTIONS.find((opt) => opt.value === parsed.targetSolution)?.label ??
        "Software & Application Solution";

  const scopeNotes = summarizeProjectProfileScope(parsed);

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
            description: parsed.projectTitle || `${solutionSummary} — ${parsed.organisationName}`,
            details:
              scopeNotes ||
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
    parsed.kind === "school" ? "School Profile" : "Client Profile",
    sectorLabel,
    parsed.phone ? `Tel/WhatsApp: ${parsed.phone}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const profileTerms = [
    document.terms,
    parsed.projectTitle ? `Project Working Title: ${parsed.projectTitle}` : "",
    parsed.projectDescription || parsed.systemNeeds
      ? `Specified Needs: ${parsed.projectDescription || parsed.systemNeeds}`
      : "",
    parsed.mainProblem ? `Core Objective: ${parsed.mainProblem}` : "",
    parsed.customWorkflows ? `Custom Workflows: ${parsed.customWorkflows}` : "",
    parsed.targetTimeline
      ? `Target Launch: ${parsed.targetTimeline}${parsed.specificDeadlineDate ? ` (${parsed.specificDeadlineDate})` : ""}`
      : "",
    parsed.maintenanceSupport ? `Support Preference: ${parsed.maintenanceSupport}` : "",
    parsed.additionalNotes || parsed.notes
      ? `Client Notes: ${parsed.additionalNotes || parsed.notes}`
      : "",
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
      parsed.projectTitle ||
      `${solutionSummary.slice(0, 80)}${sectorLabel ? ` (${sectorLabel})` : ""}`,
    lines,
    vatRate,
    discount: totalDiscount,
    terms: profileTerms,
    paymentInstructions: [
      metaHeader,
      parsed.additionalNotes || parsed.notes || document.paymentInstructions,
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
    targetSolution: kind === "school" ? "both" : "system",
    institutionLevel: kind === "school" ? "Secondary / High School" : "Education / School",
    postalAddress: "",
    pin: "",
    purchaseOrderRef: "",
    selectedServices: [],

    contactName: "",
    contactRole: kind === "school" ? "Principal / Bursar" : "",
    organisationName: "",
    industrySector: kind === "school" ? "Education / School" : "Retail / E-commerce",
    industryOther: "",
    email: "",
    phone: "",
    address: "",
    currentWebLinks: "",
    preferredChannels: ["WhatsApp", "Email"],

    projectStatus: "Brand new project from scratch",
    solutionTypes: [],
    solutionOther: "",
    existingSystemUrl: "",

    projectTitle: "",
    projectDescription: "",
    mainProblem: "",
    primaryUsers: [],
    otherUsersNote: "",
    topGoals: "",
    referenceExamples: "",

    authFeatures: [],
    websiteFeatures: [],
    systemFeatures: [],
    paymentAcceptance: "No payments needed",
    paymentMethods: [],
    ecommerceFeatures: [],
    customWorkflows: "",

    hardwareIntegrations: [],
    hasDomain: "No, I need help buying/registering one",
    domainName: "",
    hasHosting: "No, please recommend and set up hosting for me",
    hostingDetails: "",
    needsBusinessEmail: "Not needed",
    businessEmailCount: "",
    thirdPartyIntegrations: [],
    thirdPartyOther: "",

    brandingMaterials: [],
    preferredVisualStyles: ["Clean, Minimal & Modern"],
    contentProvider: "I have some materials; I need help refining/creating the rest",

    targetTimeline: "Medium (1 – 3 months)",
    specificDeadlineDate: "",
    budgetRange: "Not sure yet (Please advise based on my requirements)",
    maintenanceSupport: "Yes, I want a monthly/annual maintenance & support retainer",
    staffTraining: [],

    supportingDocuments: [],
    additionalNotes: "",
    acknowledged: false,

    systemNeeds: "",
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
