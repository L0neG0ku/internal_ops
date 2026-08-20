/** Platform configuration — the single source for pricing and rules. */
export const COMMISSION_RATE = 0.08;

export const generalSettings = {
  platformName: "Kribble",
  supportEmail: "support@kribblecare.com",
  supportPhone: "+91 80 4000 1234",
  timezone: "Asia/Kolkata (IST)",
  currency: "INR (₹)",
  dateFormat: "MMM D, YYYY",
};

export const timezones = ["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "UTC"];
export const currencies = ["INR (₹)", "USD ($)", "AED (د.إ)"];
export const dateFormats = ["MMM D, YYYY", "DD/MM/YYYY", "YYYY-MM-DD"];

/** Listing plans a daycare subscribes to. Parent fees are set by each center. */
export const platformPlans = [
  {
    id: "basic",
    name: "Basic",
    monthly: 1999,
    listingPriority: "Standard",
    maxPhotos: 6,
    analytics: false,
    featured: false,
  },
  {
    id: "premium",
    name: "Premium",
    monthly: 4999,
    listingPriority: "Top of search",
    maxPhotos: 20,
    analytics: true,
    featured: true,
  },
];

export const verificationRules = {
  requiredDocuments: [
    { id: "registration", label: "Registration Certificate", required: true },
    { id: "gst", label: "GST Certificate", required: true },
    { id: "fire", label: "Fire Safety Certificate", required: true },
    { id: "identity", label: "Owner Identity Proof", required: true },
    { id: "trade", label: "Trade License", required: true },
    { id: "insurance", label: "Liability Insurance", required: false },
  ],
  slaHours: 24,
  autoAssign: true,
  requirePhotos: true,
  minPhotos: 4,
  reVerifyMonths: 12,
};

export const notificationSettings = [
  { id: "new-application", label: "New verification application", email: true, push: true, sms: false },
  { id: "sla-breach", label: "Verification SLA breach", email: true, push: true, sms: true },
  { id: "payment-failed", label: "Parent payment failed", email: true, push: false, sms: false },
  { id: "payout", label: "Daycare payout processed", email: true, push: false, sms: false },
  { id: "ticket", label: "New support ticket", email: false, push: true, sms: false },
  { id: "churn", label: "Subscription cancelled", email: true, push: true, sms: false },
];

export const securitySettings = {
  twoFactorPolicy: "Required for all admins",
  sessionTimeout: "30 minutes",
  passwordPolicy: "Strong (12+ chars, mixed case, number, symbol)",
  ipAllowlist: false,
  auditLogRetention: "12 months",
};

export const twoFactorPolicies = [
  "Required for all admins",
  "Required for Super Admins only",
  "Optional",
];
export const sessionTimeouts = ["15 minutes", "30 minutes", "1 hour", "4 hours"];
export const passwordPolicies = [
  "Strong (12+ chars, mixed case, number, symbol)",
  "Medium (8+ chars, number)",
  "Basic (8+ chars)",
];

export const integrations = [
  {
    id: "razorpay",
    name: "Razorpay",
    description: "Collects parent fees and settles payouts to daycare centers.",
    icon: "card",
    tone: "info",
    connected: true,
    meta: "Live keys · settlement T+2",
  },
  {
    id: "msg91",
    name: "MSG91",
    description: "Transactional SMS for OTPs and payment reminders.",
    icon: "message",
    tone: "success",
    connected: true,
    meta: "12,480 SMS sent this month",
  },
  {
    id: "sendgrid",
    name: "SendGrid",
    description: "Email delivery for invoices and verification updates.",
    icon: "mail",
    tone: "brand",
    connected: true,
    meta: "Domain verified",
  },
  {
    id: "firebase",
    name: "Firebase Cloud Messaging",
    description: "Push notifications to the parent mobile app.",
    icon: "bell",
    tone: "warning",
    connected: false,
    meta: "Not connected",
  },
  {
    id: "gst",
    name: "GST Verification API",
    description: "Validates GST numbers during daycare onboarding.",
    icon: "shieldCheck",
    tone: "danger",
    connected: false,
    meta: "Not connected",
  },
];
