/**
 * Translation layer between the API and the UI components.
 *
 * The backend speaks in enums and snake_case (`CHANGES_REQUESTED`,
 * `submitted_at`); the tables and drawers were built against title-case
 * labels and small display objects (`initials`, `tone`, `logo`). Rather than
 * rewrite every component — or scatter `.replace("_", " ")` through the
 * pages — every record passes through here exactly once, on arrival.
 *
 * If a label ever looks wrong on screen, this is the only file to open.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Tone palette, cycled deterministically so a centre keeps its colour. */
const TONES = ["brand", "success", "warning", "info", "danger", "pink"];
const LOGO_ICONS = ["building", "star", "sun", "heart", "home", "cake"];

/** Same string in, same colour out — stops avatars flickering on refetch. */
function hash(value) {
  let total = 0;
  for (let index = 0; index < String(value).length; index += 1) {
    total = (total * 31 + String(value).charCodeAt(index)) >>> 0;
  }
  return total;
}

export const toneFor = (seed) => TONES[hash(seed) % TONES.length];
export const iconFor = (seed) => LOGO_ICONS[hash(seed) % LOGO_ICONS.length];

export function initialsOf(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
}

/** "Priya Shah" -> "Priya S." for the narrow reviewer column. */
export function shortName(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] || "";
  return `${parts[0]} ${parts[1][0]}.`;
}

// --- Enums ------------------------------------------------------------------
/** CHANGES_REQUESTED -> "Changes Requested" (matches utils/statusTones.js). */
export function humanEnum(value) {
  if (!value) return "";
  return String(value)
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** The role names the Users page and statusTones already know. */
export const ROLE_LABELS = {
  OPS_SUPER_ADMIN: "Super Admin",
  OPS_REVIEWER: "Verification Reviewer",
  OPS_SUPPORT: "Support Agent",
  OPS_FINANCE: "Finance",
  OPS_READONLY: "Read-only",
  DAYCARE_OWNER: "Daycare Owner",
  DAYCARE_ADMIN: "Daycare Admin",
  CARETAKER: "Caretaker",
  PARENT: "Parent",
};

export const roleLabel = (role) => ROLE_LABELS[role] || humanEnum(role);

/** Turn a label from a filter dropdown back into the enum the API expects. */
export const roleValue = (label) =>
  Object.keys(ROLE_LABELS).find((key) => ROLE_LABELS[key] === label) || null;

/** Document types are acronyms, so title-casing them would read badly. */
export const DOC_TYPE_LABELS = {
  PAN: "PAN Card",
  BUSINESS_REGISTRATION: "Business Registration",
  GST: "GST Certificate",
  FSSAI: "FSSAI Licence",
  FRANCHISE_AGREEMENT: "Franchise Agreement",
  FIRE_NOC: "Fire Safety NOC",
};

export const docTypeLabel = (type) => DOC_TYPE_LABELS[type] || humanEnum(type);

export const PHOTO_CATEGORY_LABELS = {
  EXTERIOR: "Exterior",
  CLASSROOM: "Classroom",
  PLAY: "Play Area",
  WASHROOM: "Washroom",
  KITCHEN: "Kitchen",
  NAP: "Nap Room",
};

export const photoCategoryLabel = (category) =>
  PHOTO_CATEGORY_LABELS[category] || humanEnum(category);

export const CENTRE_TYPE_LABELS = {
  DAYCARE: "Daycare",
  PRESCHOOL: "Preschool",
  BOTH: "Daycare + Preschool",
};

// --- Dates ------------------------------------------------------------------
/** ISO string -> { date: "Jul 24, 2026", time: "10:30 AM", sortKey: 1753... } */
export function splitTimestamp(iso) {
  if (!iso) return { date: "—", time: "", sortKey: 0 };
  const value = new Date(iso);
  if (Number.isNaN(value.getTime())) return { date: "—", time: "", sortKey: 0 };

  const hours = value.getHours();
  const suffix = hours >= 12 ? "PM" : "AM";
  const display = hours % 12 === 0 ? 12 : hours % 12;

  return {
    date: `${MONTHS[value.getMonth()]} ${value.getDate()}, ${value.getFullYear()}`,
    time: `${String(display).padStart(2, "0")}:${String(value.getMinutes()).padStart(2, "0")} ${suffix}`,
    sortKey: value.getTime(),
  };
}

export const formatIso = (iso) => splitTimestamp(iso).date;

/** "3 days ago" / "today" — the queue's waiting column. */
export function waitingLabel(days) {
  if (days <= 0) return "today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

/** An ISO timestamp as a coarse "last seen": "2 hours ago", "Jul 24, 2026". */
export function relativeLabel(iso) {
  if (!iso) return "Never";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "Never";

  const minutes = Math.floor((Date.now() - then) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatIso(iso);
}

/** Paise -> "₹8,000". The API stores money as integers; never floats. */
export function paiseToRupees(paise) {
  if (paise === null || paise === undefined) return null;
  return Math.round(paise / 100);
}

// --- Records ----------------------------------------------------------------
function mapReviewer(reviewer) {
  if (!reviewer) return null;
  return {
    id: reviewer.id,
    name: reviewer.full_name,
    short: shortName(reviewer.full_name),
    initials: initialsOf(reviewer.full_name),
    tone: toneFor(reviewer.id),
    email: reviewer.email,
    openAssignments: reviewer.open_assignments ?? 0,
  };
}

export { mapReviewer };

function mapDaycareBrief(daycare) {
  const name = daycare.display_name || daycare.legal_name || "Unnamed centre";
  return {
    id: daycare.id,
    publicId: daycare.public_id,
    name,
    legalName: daycare.legal_name,
    logo: { icon: iconFor(daycare.public_id), tone: toneFor(daycare.public_id) },
    city: daycare.city || "—",
    state: daycare.state || "",
    area: daycare.area || "",
    centreType: CENTRE_TYPE_LABELS[daycare.centre_type] || humanEnum(daycare.centre_type),
    status: humanEnum(daycare.status),
    isPublished: daycare.is_published,
    verifiedBadge: daycare.verified_badge,
    owner: {
      name: daycare.owner_name || "—",
      email: daycare.email || "—",
      phone: daycare.phone || "—",
      initials: initialsOf(daycare.owner_name),
      tone: toneFor(daycare.owner_name || daycare.public_id),
    },
  };
}

/** One row of GET /ops/verification-requests. */
export function mapQueueItem(item) {
  const daycare = mapDaycareBrief(item.daycare);
  const summary = item.documents_summary;

  return {
    id: item.id,
    publicId: item.public_id,
    daycareId: item.daycare.id,
    centerId: item.daycare.public_id,
    name: daycare.name,
    logo: daycare.logo,
    owner: daycare.owner,
    city: daycare.city,
    state: daycare.state,
    address: [daycare.area, daycare.city, daycare.state].filter(Boolean).join(", "),
    centreType: daycare.centreType,
    status: humanEnum(item.status),
    statusValue: item.status,
    submittedOn: splitTimestamp(item.submitted_at),
    waitingDays: item.waiting_days,
    waitingLabel: waitingLabel(item.waiting_days),
    reviewer: mapReviewer(item.assigned_to),
    documentsVerified: summary.verified,
    documentsTotal: summary.total,
    documentsPending: summary.pending,
    documentsRejected: summary.rejected,
  };
}

export function mapDocument(document) {
  return {
    id: document.id,
    name: docTypeLabel(document.doc_type),
    docType: document.doc_type,
    subtype: document.business_proof_subtype,
    fileName: document.file_name,
    fileSize: document.file_size_bytes,
    mimeType: document.mime_type,
    status: humanEnum(document.status),
    statusValue: document.status,
    verified: document.status === "VERIFIED",
    required: document.required,
    note: document.reviewer_note || (document.status === "VERIFIED" ? "Verified" : "Awaiting review"),
    reviewedAt: document.reviewed_at,
    downloadUrl: document.download_url,
  };
}

export function mapPhoto(photo, index = 0) {
  return {
    id: photo.id,
    label: photoCategoryLabel(photo.category),
    category: photo.category,
    fileName: photo.file_name,
    isCover: photo.is_cover,
    url: photo.download_url,
    // Fallback tint for the placeholder tile when R2 isn't configured yet.
    hue: (hash(photo.id) + index * 63) % 360,
  };
}

const TIMELINE_TONES = {
  APPROVED: "success",
  PUBLISHED: "success",
  DOCUMENT_VERIFIED: "success",
  REJECTED: "danger",
  DOCUMENT_REJECTED: "danger",
  UNPUBLISHED: "danger",
  CHANGES_REQUESTED: "warning",
};

export function mapTimelineEvent(event) {
  const stamp = splitTimestamp(event.occurred_at);
  return {
    id: event.id,
    label: event.label,
    date: stamp.date,
    time: stamp.time,
    tone: TIMELINE_TONES[event.event_type] || "brand",
  };
}

/** GET /ops/verification-requests/{id} — everything the drawer renders. */
export function mapVerificationDetail(detail) {
  const daycare = detail.daycare || {};
  const name = daycare.display_name || daycare.legal_name || "Unnamed centre";

  return {
    id: detail.id,
    publicId: detail.public_id,
    daycareId: daycare.id,
    centerId: daycare.public_id,
    name,
    logo: { icon: iconFor(daycare.public_id), tone: toneFor(daycare.public_id) },
    status: humanEnum(detail.status),
    statusValue: detail.status,
    submittedOn: splitTimestamp(detail.submitted_at),
    waitingDays: detail.waiting_days,
    decisionNote: detail.decision_note,
    decidedAt: detail.decided_at,
    reviewer: mapReviewer(detail.assigned_to),

    owner: {
      name: daycare.owner_name || "—",
      email: daycare.email || "—",
      phone: daycare.phone || "—",
      initials: initialsOf(daycare.owner_name),
      tone: toneFor(daycare.owner_name || daycare.public_id),
    },
    city: daycare.city || "—",
    state: daycare.state || "",
    address:
      [daycare.address_line, daycare.area, daycare.pincode].filter(Boolean).join(", ") || "—",
    centreType: CENTRE_TYPE_LABELS[daycare.centre_type] || humanEnum(daycare.centre_type),
    capacity: daycare.capacity,
    phoneVerified: daycare.phone_verified,
    agreementSignedAt: daycare.agreement_signed_at,
    isPublished: daycare.is_published,
    daycareStatus: humanEnum(daycare.status),

    stages: (detail.stages || []).map((stage) => ({
      id: stage.id,
      title: stage.title,
      completed: stage.completed,
      completedAt: stage.completed_at,
    })),
    documents: (detail.documents || []).map(mapDocument),
    photos: (detail.photos || []).map(mapPhoto),
    timeline: (detail.timeline || []).map(mapTimelineEvent),
    approvalBlockers: detail.approval_blockers || [],

    documentsVerified: (detail.documents || []).filter((d) => d.status === "VERIFIED").length,
    documentsTotal: (detail.documents || []).length,
  };
}

/** One row of GET /ops/daycares. */
export function mapDaycareRow(item) {
  const name = item.display_name || item.legal_name || "Unnamed centre";
  const summary = item.documents_summary;

  return {
    id: item.id,
    publicId: item.public_id,
    name,
    slug: item.slug,
    logo: { icon: iconFor(item.public_id), tone: toneFor(item.public_id) },
    owner: {
      name: item.owner_name || "—",
      email: item.email || "—",
      phone: item.phone || "—",
      initials: initialsOf(item.owner_name),
      tone: toneFor(item.owner_name || item.public_id),
    },
    city: item.city || "—",
    state: item.state || "",
    area: item.area || "",
    centreType: CENTRE_TYPE_LABELS[item.centre_type] || humanEnum(item.centre_type),
    capacity: item.capacity,
    classrooms: item.classroom_count,
    status: humanEnum(item.status),
    statusValue: item.status,
    verificationStatus: humanEnum(item.verification_status),
    verificationStatusValue: item.verification_status,
    isPublished: item.is_published,
    verifiedBadge: item.verified_badge,
    listing: item.is_published ? "Published" : "Not listed",
    documentsVerified: summary?.verified ?? 0,
    documentsTotal: summary?.total ?? 0,
    submittedOn: item.submitted_at ? formatIso(item.submitted_at) : "—",
    publishedOn: item.published_at ? formatIso(item.published_at) : "—",
    joinedOn: formatIso(item.created_at),
  };
}

/** GET /ops/daycares/{id}. */
export function mapDaycareDetail(detail) {
  const daycare = detail.daycare || {};
  return {
    ...mapDaycareRow({
      ...daycare,
      classroom_count: detail.classroom_count,
      documents_summary: detail.documents_summary,
    }),
    address:
      [daycare.address_line, daycare.area, daycare.city, daycare.pincode]
        .filter(Boolean)
        .join(", ") || "—",
    about: daycare.about,
    // Numbers, not strings: the column is NUMERIC(10,7), which some drivers
    // render as `"28.4595000"`. The drawer puts these straight into number
    // inputs and compares them to detect an unsaved edit.
    latitude: daycare.latitude === null || daycare.latitude === undefined
      ? null
      : Number(daycare.latitude),
    longitude: daycare.longitude === null || daycare.longitude === undefined
      ? null
      : Number(daycare.longitude),
    openTime: daycare.open_time,
    closeTime: daycare.close_time,
    workingDays: daycare.working_days || [],
    ageGroups: daycare.age_groups || [],
    curriculum: daycare.curriculum || [],
    mealsProvided: daycare.meals_provided,
    cctvAvailable: daycare.cctv_available,
    feeFullDay: paiseToRupees(daycare.fee_full_day),
    feeHalfDay: paiseToRupees(daycare.fee_half_day),
    feeAdmission: paiseToRupees(daycare.fee_admission),
    ratingAvg: Number(daycare.rating_avg ?? 0),
    ratingCount: daycare.rating_count ?? 0,
    documents: (detail.documents || []).map(mapDocument),
    photos: (detail.photos || []).map(mapPhoto),
    verifications: (detail.verifications || []).map((verification) => ({
      id: verification.id,
      publicId: verification.public_id,
      status: humanEnum(verification.status),
      submittedOn: formatIso(verification.submitted_at),
      decidedAt: verification.decided_at ? formatIso(verification.decided_at) : null,
      note: verification.decision_note,
      reviewer: mapReviewer(verification.assigned_to),
    })),
  };
}

/** One row of GET /ops/users. */
export function mapStaffUser(user) {
  return {
    id: user.id,
    publicId: user.public_id,
    name: user.full_name,
    email: user.email || "—",
    phone: user.phone || "—",
    initials: initialsOf(user.full_name),
    tone: toneFor(user.id),
    role: roleLabel(user.role),
    roleValue: user.role,
    status: humanEnum(user.status),
    statusValue: user.status,
    // The API has no 2FA concept yet. "Has set a password" is the real
    // account-security signal we can show today.
    activated: user.has_password,
    emailVerified: user.email_verified,
    lastLogin: relativeLabel(user.last_login_at),
    addedOn: formatIso(user.created_at),
    openAssignments: user.open_assignments ?? 0,
  };
}

// ---------------------------------------------------------------------------
// Support tickets
// ---------------------------------------------------------------------------

/** Enum -> the label the screen shows. "PARENT_COMPLAINT" title-cases badly. */
export const TICKET_CATEGORY_LABELS = {
  VERIFICATION: "Verification",
  PAYMENTS: "Payments",
  ACCOUNT: "Account",
  TECHNICAL: "Technical",
  PARENT_COMPLAINT: "Parent Complaint",
  OTHER: "Other",
};

export const TICKET_STATUS_LABELS = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  WAITING_FOR_RESPONSE: "Waiting for Response",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export const TICKET_PRIORITY_LABELS = {
  URGENT: "Urgent",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

/** Label -> enum, for the filter dropdowns. */
const reverse = (labels) => (label) =>
  Object.keys(labels).find((key) => labels[key] === label) || null;

export const ticketCategoryValue = reverse(TICKET_CATEGORY_LABELS);
export const ticketStatusValue = reverse(TICKET_STATUS_LABELS);
export const ticketPriorityValue = reverse(TICKET_PRIORITY_LABELS);

function mapTicketPerson(person, fallbackLabel = "Unknown") {
  if (!person) return null;
  const name = person.full_name || fallbackLabel;
  return {
    id: person.id,
    name,
    short: shortName(name),
    initials: initialsOf(name),
    tone: toneFor(person.id),
    email: person.email,
    phone: person.phone,
    role: person.role,
    // "Parent" or "Daycare" — the badge beside the requester's name. Derived
    // from the role rather than stored, so it cannot disagree with the account.
    type: person.role === "PARENT" ? "Parent" : "Daycare",
  };
}

function mapTicketMessage(message) {
  const stamp = splitTimestamp(message.created_at);
  const agent = message.author_role === "agent";
  return {
    id: message.id,
    body: message.body,
    role: message.author_role,
    author: message.author_name || (agent ? "Kribble" : "Requester"),
    initials: initialsOf(message.author_name || (agent ? "Kribble" : "?")),
    tone: agent ? "brand" : "info",
    // Only ever true on the ops endpoints — the requester's thread is
    // filtered in SQL, so this field cannot arrive set for them.
    isInternal: Boolean(message.is_internal),
    date: stamp.date,
    time: stamp.time,
  };
}

/** One row of GET /ops/tickets, and the drawer's full record. */
export function mapTicket(ticket) {
  const created = splitTimestamp(ticket.created_at);
  return {
    id: ticket.id,
    publicId: ticket.public_id,
    subject: ticket.subject,
    category: TICKET_CATEGORY_LABELS[ticket.category] || humanEnum(ticket.category),
    categoryValue: ticket.category,
    priority: TICKET_PRIORITY_LABELS[ticket.priority] || humanEnum(ticket.priority),
    priorityValue: ticket.priority,
    status: TICKET_STATUS_LABELS[ticket.status] || humanEnum(ticket.status),
    statusValue: ticket.status,

    requester: mapTicketPerson(ticket.requester),
    assignee: mapTicketPerson(ticket.assignee),

    centerId: ticket.daycare_id,
    centerName: ticket.daycare_name || "—",
    centerPublicId: ticket.daycare_public_id,

    createdOn: created,
    lastActivity: relativeLabel(ticket.last_activity_at),
    // Null means nobody has replied yet — the number the support screen is
    // really about, so it is surfaced rather than formatted away.
    firstResponse: ticket.first_response_at ? relativeLabel(ticket.first_response_at) : null,
    resolvedOn: ticket.resolved_at ? formatIso(ticket.resolved_at) : null,
    closedOn: ticket.closed_at ? formatIso(ticket.closed_at) : null,

    messages: (ticket.messages || []).map(mapTicketMessage),
  };
}
