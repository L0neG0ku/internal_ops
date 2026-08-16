import { TODAY, addDays, formatDate, formatTime } from "../utils/date.js";
import { createRandom } from "./pools.js";
import { daycareCenters } from "./daycareCenters.js";
import { parentSubscriptions } from "./parentSubscriptions.js";
import { assignableAgents } from "./adminUsers.js";

/** Both daycare centers and parents can raise tickets. */
export const ticketCategories = [
  "Verification",
  "Payments",
  "Account",
  "Technical",
  "Parent Complaint",
  "Other",
];

export const ticketPriorities = ["Urgent", "High", "Medium", "Low"];

/** A parent would never raise a verification ticket, and vice versa. */
const categoriesByRequester = {
  Daycare: ["Verification", "Payments", "Account", "Technical", "Other"],
  Parent: ["Payments", "Account", "Technical", "Parent Complaint", "Other"],
};

const subjectsByCategory = {
  Verification: [
    "Verification pending for more than 48 hours",
    "Documents rejected without a reason",
    "Need help re-uploading the fire safety certificate",
    "Trade license expired — how do I update it?",
  ],
  Payments: [
    "Payment deducted but subscription still inactive",
    "Refund not received for a cancelled month",
    "Invoice shows the wrong amount",
    "Payout not credited to our bank account",
  ],
  Account: [
    "Unable to log in to the daycare dashboard",
    "Change the registered mobile number",
    "Add a second admin to our center",
    "Update center address after relocation",
  ],
  Technical: [
    "App crashes when opening attendance",
    "Photos are not uploading from the dashboard",
    "Not receiving push notifications",
    "Fee structure page keeps loading",
  ],
  "Parent Complaint": [
    "Daycare is not responding to messages",
    "Requested slot change was denied",
    "Concern about staff behaviour",
    "Meal plan does not match what was listed",
  ],
  Other: [
    "Feature request: weekly summary email",
    "How do I update our fee structure?",
    "Request for a GST invoice copy",
    "Partnership enquiry",
  ],
};

const firstReply = {
  Verification: "Thanks for reaching out — I can see your application in the queue. A reviewer has been assigned and you'll hear back within our 24 hour window.",
  Payments: "Sorry about that. I've pulled up the transaction and I'm checking it with our payments team now. I'll update you shortly.",
  Account: "Happy to help with this. I've verified your identity from the registered email, so I can make that change for you.",
  Technical: "Thanks for reporting this. Could you tell me which device and app version you're on? I've logged it with our engineering team in the meantime.",
  "Parent Complaint": "I'm sorry you've had this experience. I've reached out to the center for their side and will get back to you within 24 hours.",
  Other: "Thanks for writing in! Sharing this with the product team — I'll let you know as soon as there's an update.",
};

const openingLine = {
  Verification: "We submitted our documents a few days ago and the status still shows pending. Could someone take a look?",
  Payments: "The amount has been debited from my account but nothing has updated on my side. Please check.",
  Account: "I've been trying since this morning and it isn't working. Can you help me sort this out?",
  Technical: "This has happened three times today. It was working fine last week.",
  "Parent Complaint": "I've tried contacting them twice this week with no reply. Hoping you can help.",
  Other: "Wanted to check with the team about this — let me know what's possible.",
};

const TICKET_COUNT = 240;
const statusBagCounts = {
  Open: 32,
  "In Progress": 8,
  "Waiting for Response": 6,
  Resolved: 12,
  Closed: TICKET_COUNT - 58,
};

function buildBag(random) {
  const bag = Object.entries(statusBagCounts).flatMap(([status, count]) => Array(count).fill(status));
  // Keep the open work at the front, shuffle only what's already been closed.
  const head = bag.slice(0, 58);
  const tail = bag.slice(58);
  for (let i = tail.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [tail[i], tail[j]] = [tail[j], tail[i]];
  }
  return [...head, ...tail];
}

function generate() {
  const random = createRandom(880011);
  const statuses = buildBag(random);
  const liveCenters = daycareCenters.filter((center) => center.status === "Active");

  return Array.from({ length: TICKET_COUNT }, (_, index) => {
    const isParent = index % 5 < 2;
    const requesterType = isParent ? "Parent" : "Daycare";
    const options = categoriesByRequester[requesterType];
    const category = options[index % options.length];
    const center = liveCenters[index % liveCenters.length];
    const sub = parentSubscriptions[index % parentSubscriptions.length];
    const status = statuses[index];
    const agent = assignableAgents[index % assignableAgents.length];

    const requester = isParent
      ? {
          name: sub.parent.name,
          email: sub.parent.email,
          initials: sub.parent.initials,
          tone: sub.parent.tone,
          type: "Parent",
        }
      : {
          name: center.owner.name,
          email: center.owner.email,
          initials: center.owner.initials,
          tone: center.owner.tone,
          type: "Daycare",
        };

    const createdAt = addDays(TODAY, -Math.floor(index / 4));
    createdAt.setHours(9 + (index % 9), (index * 13) % 60, 0, 0);

    const subject = subjectsByCategory[category][index % subjectsByCategory[category].length];

    const messages = [
      {
        id: "m-1",
        author: requester.name,
        initials: requester.initials,
        tone: requester.tone,
        role: "requester",
        body: `${subject}. ${openingLine[category]}`,
        date: formatDate(createdAt),
        time: formatTime(createdAt),
      },
    ];

    if (status !== "Open") {
      const replyAt = new Date(createdAt.getTime() + 55 * 60000);
      messages.push({
        id: "m-2",
        author: agent.name,
        initials: agent.initials,
        tone: "brand",
        role: "agent",
        body: firstReply[category],
        date: formatDate(replyAt),
        time: formatTime(replyAt),
      });
    }

    if (status === "Resolved" || status === "Closed") {
      const closeAt = new Date(createdAt.getTime() + 200 * 60000);
      messages.push({
        id: "m-3",
        author: agent.name,
        initials: agent.initials,
        tone: "brand",
        role: "agent",
        body: "This has now been sorted at our end. I'm marking the ticket as resolved — reply here any time if it comes back.",
        date: formatDate(closeAt),
        time: formatTime(closeAt),
      });
    }

    return {
      id: `TKT-${1400 - index}`,
      subject,
      category,
      priority:
        status === "Open" && index % 5 === 0
          ? "Urgent"
          : ticketPriorities[index % ticketPriorities.length],
      status,
      requester,
      centerId: center.id,
      centerName: isParent ? sub.centerName : center.name,
      logo: isParent ? sub.logo : center.logo,
      assignee: status === "Open" && index % 4 === 0 ? null : agent,
      createdOn: { date: formatDate(createdAt), time: formatTime(createdAt), sortKey: createdAt.getTime() },
      lastActivity: messages[messages.length - 1].date,
      messages,
    };
  });
}

export const tickets = generate();

const countBy = (status) => tickets.filter((ticket) => ticket.status === status).length;

export const ticketCounts = {
  total: tickets.length,
  open: countBy("Open"),
  inProgress: countBy("In Progress"),
  waiting: countBy("Waiting for Response"),
  resolvedToday: countBy("Resolved"),
};

export const ticketStatusOptions = [
  "All Status",
  "Open",
  "In Progress",
  "Waiting for Response",
  "Resolved",
  "Closed",
];
export const ticketCategoryOptions = ["All Categories", ...ticketCategories];
export const ticketPriorityOptions = ["All Priorities", ...ticketPriorities];
export const requesterTypeOptions = ["All Requesters", "Daycare", "Parent"];
export const assigneeOptions = [
  "All Assignees",
  ...assignableAgents.map((agent) => agent.name),
  "Unassigned",
];
