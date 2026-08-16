import { TODAY, addDays, daysAgoLabel, formatDate } from "../utils/date.js";
import {
  createRandom,
  firstNames,
  lastNames,
  locations,
  logoIcons,
  logoTones,
  namePrefixes,
  nameSuffixes,
  pick,
  plans,
  streets,
} from "./pools.js";

/**
 * 1,248 centers — the same number the KPI tiles report, so pagination,
 * filters and percentages all stay honest.
 *
 * Verification split: 1,102 approved · 56 pending · 65 in review
 *                     · 7 changes requested · 18 rejected
 * Account split:      1,158 active · 90 inactive
 */
export const TOTAL_CENTERS = 1248;

const verificationNotes = {
  Approved: (days) => `Approved ${daysAgoLabel(days)}`,
  Pending: (days) => `Submitted ${daysAgoLabel(days)}`,
  "In Review": (days) => `In review since ${daysAgoLabel(days)}`,
  "Changes Requested": (days) => `Requested ${daysAgoLabel(days)}`,
  Rejected: (days) => `Rejected ${daysAgoLabel(days)}`,
};

const activityNote = (status, days) =>
  status === "Active"
    ? days === 0
      ? "Last active today"
      : days === 1
        ? "Last active yesterday"
        : `Last active ${daysAgoLabel(days)}`
    : `No activity for ${15 + days} days`;

/** The seven records that appear in the reference screens, kept verbatim. */
const featured = [
  {
    id: "DC-1254",
    name: "Little Stars Daycare",
    owner: { name: "Priya Shah", email: "priya@gmail.com", phone: "+91 98765 43210" },
    location: locations[0],
    street: "12, 5th Cross, Koramangala",
    pincode: "560034",
    plan: plans[0],
    verificationStatus: "Pending",
    verificationDays: 2,
    status: "Active",
    activityDays: 0,
    children: 114,
    joinedDaysAgo: 0,
    logo: { icon: "star", tone: "brand" },
  },
  {
    id: "DC-1253",
    name: "Bright Minds Playhouse",
    owner: { name: "Amit Gupta", email: "amit@gmail.com", phone: "+91 91234 56789" },
    location: locations[1],
    street: "402, Linking Road, Bandra West",
    pincode: "400050",
    plan: plans[1],
    verificationStatus: "Approved",
    verificationDays: 1,
    status: "Active",
    activityDays: 0,
    children: 78,
    joinedDaysAgo: 0,
    logo: { icon: "heart", tone: "success" },
  },
  {
    id: "DC-1252",
    name: "Happy Tots Center",
    owner: { name: "Neha Das", email: "neha@gmail.com", phone: "+91 99876 54321" },
    location: locations[2],
    street: "8, Baner Road",
    pincode: "411045",
    plan: plans[0],
    verificationStatus: "Pending",
    verificationDays: 3,
    status: "Active",
    activityDays: 0,
    children: 96,
    joinedDaysAgo: 1,
    logo: { icon: "sun", tone: "warning" },
  },
  {
    id: "DC-1251",
    name: "Bloom Kids Academy",
    owner: { name: "Arjun Roy", email: "arjun@gmail.com", phone: "+91 98711 23456" },
    location: locations[3],
    street: "21, Jubilee Hills",
    pincode: "500033",
    plan: plans[1],
    verificationStatus: "Changes Requested",
    verificationDays: 1,
    status: "Active",
    activityDays: 1,
    children: 132,
    joinedDaysAgo: 1,
    logo: { icon: "home", tone: "info" },
  },
  {
    id: "DC-1250",
    name: "Sunshine Daycare",
    owner: { name: "Karan Jain", email: "karan@gmail.com", phone: "+91 90123 45678" },
    location: locations[4],
    street: "45, Anna Nagar",
    pincode: "600040",
    plan: plans[0],
    verificationStatus: "Pending",
    verificationDays: 4,
    status: "Active",
    activityDays: 0,
    children: 88,
    joinedDaysAgo: 2,
    logo: { icon: "sun", tone: "danger" },
  },
  {
    id: "DC-1249",
    name: "Rainbow Kids",
    owner: { name: "Sneha Mehta", email: "sneha@gmail.com", phone: "+91 93456 78901" },
    location: locations[5],
    street: "7, Satellite Road",
    pincode: "380015",
    plan: plans[1],
    verificationStatus: "Approved",
    verificationDays: 5,
    status: "Inactive",
    activityDays: 0,
    children: 0,
    joinedDaysAgo: 3,
    logo: { icon: "building", tone: "info" },
  },
  {
    id: "DC-1248",
    name: "Tiny Treasures",
    owner: { name: "Vikram Patil", email: "vikram@gmail.com", phone: "+91 90987 65432" },
    location: locations[6],
    street: "19, Salt Lake Sector V",
    pincode: "700091",
    plan: plans[1],
    verificationStatus: "Rejected",
    verificationDays: 2,
    status: "Inactive",
    activityDays: 15,
    children: 0,
    joinedDaysAgo: 4,
    logo: { icon: "building", tone: "danger" },
  },
];

/** Builds a bag of values in exact quantities, then deals them out. */
function buildBag(counts, random) {
  const bag = Object.entries(counts).flatMap(([value, count]) => Array(count).fill(value));
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function buildCenter(raw, index) {
  const joinedOn = addDays(TODAY, -raw.joinedDaysAgo);

  return {
    id: raw.id,
    name: raw.name,
    logo: raw.logo,
    owner: {
      ...raw.owner,
      initials: raw.owner.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      tone: logoTones[index % logoTones.length],
    },
    city: raw.location.city,
    state: raw.location.state,
    address: `${raw.street}, ${raw.location.city} - ${raw.pincode}`,
    plan: raw.plan,
    verification: {
      status: raw.verificationStatus,
      days: raw.verificationDays,
      note: verificationNotes[raw.verificationStatus](raw.verificationDays),
    },
    status: raw.status,
    activity: activityNote(raw.status, raw.activityDays),
    children: raw.children,
    joinedOn: formatDate(joinedOn),
    joinedDaysAgo: raw.joinedDaysAgo,
  };
}

function generate() {
  const random = createRandom(20260724);
  const remaining = TOTAL_CENTERS - featured.length;

  const verificationBag = buildBag(
    { Approved: 1100, Pending: 53, "In Review": 65, "Changes Requested": 6, Rejected: 17 },
    random
  );
  const statusBag = buildBag({ Active: 1153, Inactive: 88 }, random);

  const generated = Array.from({ length: remaining }, (_, index) => {
    const location = pick(random, locations);
    const owner = `${pick(random, firstNames)} ${pick(random, lastNames)}`;
    const handle = owner.toLowerCase().replace(/[^a-z]/g, "").slice(0, 9);
    const verificationStatus = verificationBag[index];
    const status = statusBag[index];
    const isLive = status === "Active" && verificationStatus === "Approved";

    return {
      id: `DC-${1247 - index}`,
      name: `${pick(random, namePrefixes)} ${pick(random, nameSuffixes)}`,
      owner: {
        name: owner,
        email: `${handle}@gmail.com`,
        phone: `+91 ${90 + Math.floor(random() * 9)}${Math.floor(random() * 900 + 100)} ${Math.floor(
          random() * 90000 + 10000
        )}`,
      },
      location,
      street: pick(random, streets),
      pincode: String(Math.floor(random() * 800000 + 110000)),
      plan: pick(random, plans),
      verificationStatus,
      // Older than the seven featured records so the queue keeps a stable top.
      verificationDays: 5 + Math.floor(random() * 10),
      status,
      activityDays: Math.floor(random() * 6),
      children: isLive ? 24 + Math.floor(random() * 120) : 0,
      joinedDaysAgo: 4 + Math.floor(index / 6),
      logo: { icon: pick(random, logoIcons), tone: pick(random, logoTones) },
    };
  });

  return [...featured, ...generated].map(buildCenter);
}

export const daycareCenters = generate();

const countBy = (predicate) => daycareCenters.filter(predicate).length;

export const centerCounts = {
  total: daycareCenters.length,
  verified: countBy((c) => c.verification.status === "Approved"),
  pending: countBy((c) => c.verification.status === "Pending"),
  inactive: countBy((c) => c.status === "Inactive"),
  rejected: countBy((c) => c.verification.status === "Rejected"),
};

const share = (value) => `${((value / centerCounts.total) * 100).toFixed(1)}% of total`;

export const centerStats = [
  {
    id: "total",
    label: "Total Centers",
    value: centerCounts.total.toLocaleString("en-IN"),
    note: "28 this week",
    direction: "up",
    tone: "brand",
    icon: "building",
  },
  {
    id: "verified",
    label: "Verified Centers",
    value: centerCounts.verified.toLocaleString("en-IN"),
    note: share(centerCounts.verified),
    tone: "success",
    icon: "shieldCheck",
  },
  {
    id: "pending",
    label: "Pending Verification",
    value: centerCounts.pending.toLocaleString("en-IN"),
    note: share(centerCounts.pending),
    tone: "warning",
    icon: "clock",
  },
  {
    id: "inactive",
    label: "Inactive Centers",
    value: centerCounts.inactive.toLocaleString("en-IN"),
    note: share(centerCounts.inactive),
    tone: "info",
    icon: "pauseCircle",
  },
  {
    id: "rejected",
    label: "Rejected Centers",
    value: centerCounts.rejected.toLocaleString("en-IN"),
    note: share(centerCounts.rejected),
    tone: "danger",
    icon: "xCircle",
  },
];

/** Filter option lists, derived so they never drift from the data. */
export const cityOptions = ["All Cities", ...locations.map((item) => item.city)];
export const planOptions = ["All Plans", "Premium", "Basic"];
export const centerStatusOptions = ["All Status", "Active", "Inactive"];
export const verificationStatusOptions = [
  "All Verification",
  "Approved",
  "Pending",
  "In Review",
  "Changes Requested",
  "Rejected",
];
