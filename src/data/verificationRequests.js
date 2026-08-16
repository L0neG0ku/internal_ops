import { TODAY, addDays, formatDate, formatTime } from "../utils/date.js";
import { documentTypes, photoLabels, reviewers } from "./pools.js";
import { daycareCenters } from "./daycareCenters.js";

/**
 * A verification request is an onboarding form submitted from the daycare web
 * app. Open requests (pending / in review / changes requested) plus everything
 * decided today land in the Verification Center.
 */
const OPEN_STATUSES = ["Pending", "In Review", "Changes Requested"];
const DECIDED_TODAY = { Approved: 18, Rejected: 4 };

/** Submission times for the records that appear in the reference screens. */
const featuredTimes = {
  "DC-1254": [10, 30],
  "DC-1253": [9, 15],
  "DC-1252": [16, 45],
  "DC-1251": [11, 20],
  "DC-1250": [14, 10],
};

/** Open work sorts above anything already decided. */
const groupWeight = (status) => (OPEN_STATUSES.includes(status) ? 0 : 1);

function buildDocuments(status, index) {
  const missing = status === "Changes Requested" ? 2 : index % 7 === 0 ? 1 : 0;

  return documentTypes.map((name, position) => ({
    id: `doc-${position}`,
    name,
    verified: position < documentTypes.length - missing,
    note: position < documentTypes.length - missing ? "Verified" : "Needs re-upload",
  }));
}

function buildPhotos(index) {
  return photoLabels.map((label, position) => ({
    id: `photo-${position}`,
    label,
    hue: (index * 47 + position * 63) % 360,
  }));
}

function buildTimeline(status, submitted, reviewer) {
  const entries = [
    { id: "submitted", label: "Application Submitted", at: submitted },
    { id: "documents", label: "Documents Uploaded", at: addMinutes(submitted, 5) },
  ];

  if (reviewer) {
    entries.push({
      id: "assigned",
      label: `Assigned to ${reviewer.short}`,
      at: addMinutes(submitted, 10),
    });
  }

  if (status === "In Review") {
    entries.push({ id: "review", label: "Review Started", at: addMinutes(submitted, 90) });
  }
  if (status === "Changes Requested") {
    entries.push({ id: "changes", label: "Changes Requested", at: addMinutes(submitted, 140) });
  }
  if (status === "Approved") {
    entries.push({ id: "approved", label: "Application Approved", at: addMinutes(submitted, 160) });
  }
  if (status === "Rejected") {
    entries.push({ id: "rejected", label: "Application Rejected", at: addMinutes(submitted, 150) });
  }

  return entries.map((entry) => ({
    id: entry.id,
    label: entry.label,
    date: formatDate(entry.at),
    time: formatTime(entry.at),
    tone: entry.id === "rejected" ? "danger" : entry.id === "approved" ? "success" : "brand",
  }));
}

function addMinutes(date, minutes) {
  const next = new Date(date);
  next.setMinutes(next.getMinutes() + minutes);
  return next;
}

function buildRequest(center, index) {
  const status = center.verification.status;
  const submitted = addDays(TODAY, -center.verification.days);
  const [hour, minute] = featuredTimes[center.centerId || center.id] || [
    9 + (index % 8),
    (index * 17) % 60,
  ];
  submitted.setHours(hour, minute, 0, 0);

  // Freshly submitted applications sit unassigned until an admin picks them up.
  const reviewer = status === "Pending" && index % 5 === 0 ? null : reviewers[index % reviewers.length];
  const documents = buildDocuments(status, index);

  return {
    id: `VR-${center.id.split("-")[1]}`,
    centerId: center.id,
    name: center.name,
    logo: center.logo,
    owner: center.owner,
    city: center.city,
    state: center.state,
    address: center.address,
    plan: center.plan.name,
    status,
    submittedOn: {
      date: formatDate(submitted),
      time: formatTime(submitted),
      sortKey: submitted.getTime(),
    },
    reviewer,
    documents,
    documentsVerified: documents.filter((doc) => doc.verified).length,
    documentsTotal: documents.length,
    photos: buildPhotos(index),
    timeline: buildTimeline(status, submitted, reviewer),
    notes: "",
  };
}

function collect() {
  const open = daycareCenters.filter((center) => OPEN_STATUSES.includes(center.verification.status));

  const decided = Object.entries(DECIDED_TODAY).flatMap(([status, count]) =>
    daycareCenters
      .filter((center) => center.verification.status === status)
      .slice(0, count)
      .map((center) => ({
        ...center,
        verification: { ...center.verification, days: Math.max(0, center.verification.days % 2) },
      }))
  );

  return [...open, ...decided]
    .map(buildRequest)
    .sort(
      (a, b) =>
        groupWeight(a.status) - groupWeight(b.status) ||
        b.submittedOn.sortKey - a.submittedOn.sortKey
    );
}

export const verificationRequests = collect();

const countBy = (status) => verificationRequests.filter((item) => item.status === status).length;

export const verificationStats = [
  {
    id: "pending",
    label: "Pending Reviews",
    value: String(countBy("Pending")),
    note: "6 today",
    direction: "down",
    tone: "warning",
    icon: "clock",
  },
  {
    id: "approved",
    label: "Approved Today",
    value: String(countBy("Approved")),
    note: "12 today",
    direction: "up",
    tone: "success",
    icon: "shieldCheck",
  },
  {
    id: "rejected",
    label: "Rejected Today",
    value: String(countBy("Rejected")),
    note: "2 today",
    direction: "down",
    tone: "danger",
    icon: "xCircle",
  },
  {
    id: "changes",
    label: "Changes Requested",
    value: String(countBy("Changes Requested")),
    note: "3 today",
    direction: "up",
    tone: "brand",
    icon: "message",
  },
  {
    id: "time",
    label: "Avg. Review Time",
    value: "2.4 hrs",
    note: "0.6 hrs",
    direction: "down",
    tone: "info",
    icon: "clock",
  },
];

export const verificationStatusFilter = [
  "All Status",
  "Pending",
  "In Review",
  "Changes Requested",
  "Approved",
  "Rejected",
];

export const reviewerOptions = ["All Reviewers", ...reviewers.map((item) => item.name), "Unassigned"];
export const dateRangeOptions = ["Date Range", "Today", "Last 7 days", "Last 30 days", "This month"];
export { reviewers };
