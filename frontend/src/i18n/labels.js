// Bilingual labels used across every dashboard.
// Each entry: [English, Telugu]

export const STATUS = {
  SUBMITTED: ["Submitted", "సమర్పించబడింది", "info"],
  PENDING_WARD_REVIEW: ["Pending Ward Review", "వార్డు సమీక్ష పెండింగ్", "warn"],
  FORWARDED_TO_PANCHAYAT: ["Forwarded to Panchayat", "పంచాయతీకి పంపబడింది", "info"],
  PENDING_PANCHAYAT_REVIEW: ["Pending Panchayat Review", "పంచాయతీ సమీక్ష పెండింగ్", "warn"],
  FORWARDED_TO_OFFICIAL: ["With Department", "శాఖ వద్ద ఉంది", "violet"],
  DEPARTMENT_ASSIGNED: ["Department Assigned", "శాఖకు కేటాయించబడింది", "violet"],
  IN_PROGRESS: ["In Progress", "పురోగతిలో ఉంది", "blue"],
  PENDING_VERIFICATION: ["Pending Verification", "ధృవీకరణ పెండింగ్", "warn"],
  RESOLVED: ["Resolved", "పరిష్కరించబడింది", "success"],
  REJECTED: ["Rejected", "తిరస్కరించబడింది", "danger"]
};

export const ROLE = {
  CITIZEN: ["Citizen", "పౌరుడు"],
  WARD_MEMBER: ["Ward Member", "వార్డు సభ్యుడు"],
  PANCHAYAT_SECRETARY: ["Panchayat Secretary", "పంచాయతీ కార్యదర్శి"],
  SARPANCH: ["Sarpanch", "సర్పంచ్"],
  DEPARTMENT_OFFICER: ["Department Officer", "శాఖ అధికారి"],
  SUPER_ADMIN: ["Super Admin", "సూపర్ అడ్మిన్"]
};

export const CATEGORY = {
  Road: ["Road", "రోడ్డు"],
  Water: ["Water Supply", "తాగునీరు"],
  Electricity: ["Electricity", "విద్యుత్"],
  Drainage: ["Drainage", "డ్రైనేజీ"],
  Sanitation: ["Sanitation", "పారిశుధ్యం"],
  "Street Lights": ["Street Lights", "వీధి దీపాలు"],
  Other: ["Other", "ఇతర సమస్యలు"]
};

export const DEPARTMENT = {
  "Panchayat Raj Department": ["Panchayat Raj Department", "పంచాయతీ రాజ్ శాఖ"],
  "Rural Water Supply Department": ["Rural Water Supply Department", "గ్రామీణ నీటి సరఫరా శాఖ"],
  "Electricity Department": ["Electricity Department", "విద్యుత్ శాఖ"]
};

export const ACTION = {
  COMPLAINT_SUBMITTED: ["Complaint submitted", "ఫిర్యాదు సమర్పించబడింది"],
  FORWARDED: ["Forwarded", "ఫార్వర్డ్ చేయబడింది"],
  AUTO_ESCALATED: ["Auto-escalated (deadline missed)", "గడువు దాటడంతో స్వయంగా ఎస్కలేట్ అయింది"],
  ESCALATION_FAILED: ["Deadline missed, no authority available", "గడువు దాటింది, అధికారి అందుబాటులో లేరు"],
  PROGRESS_UPDATED: ["Work progress updated", "పని పురోగతి నవీకరించబడింది"],
  COMPLAINT_RESOLVED: ["Complaint resolved", "ఫిర్యాదు పరిష్కరించబడింది"],
  COMPLAINT_REJECTED: ["Complaint rejected", "ఫిర్యాదు తిరస్కరించబడింది"],
  FEEDBACK_SUBMITTED: ["Citizen feedback", "పౌరుని అభిప్రాయం"]
};

// Notification events. Each: (id) => [English, Telugu]
export const NOTIFICATION = {
  NEW_COMPLAINT: (id) => [`New complaint ${id} needs your verification.`, `కొత్త ఫిర్యాదు ${id} మీ ధృవీకరణ కోసం ఉంది.`],
  COMPLAINT_RECEIVED: (id) => [`Your complaint ${id} was submitted.`, `మీ ఫిర్యాదు ${id} సమర్పించబడింది.`],
  COMPLAINT_FORWARDED_TO_YOU: (id) => [`Complaint ${id} was forwarded to you.`, `ఫిర్యాదు ${id} మీకు ఫార్వర్డ్ చేయబడింది.`],
  COMPLAINT_FORWARDED: (id) => [`Your complaint ${id} moved to the next authority.`, `మీ ఫిర్యాదు ${id} తదుపరి అధికారికి వెళ్లింది.`],
  WORK_STARTED: (id) => [`Work is in progress on your complaint ${id}.`, `మీ ఫిర్యాదు ${id} పై పని జరుగుతోంది.`],
  COMPLAINT_RESOLVED: (id) => [`Your complaint ${id} was resolved. Please share feedback.`, `మీ ఫిర్యాదు ${id} పరిష్కరించబడింది. దయచేసి అభిప్రాయం తెలపండి.`],
  COMPLAINT_REJECTED: (id) => [`Your complaint ${id} was rejected.`, `మీ ఫిర్యాదు ${id} తిరస్కరించబడింది.`],
  ESCALATED_TO_YOU: (id) => [`Complaint ${id} was escalated to you (deadline missed).`, `గడువు దాటడంతో ఫిర్యాదు ${id} మీకు ఎస్కలేట్ అయింది.`],
  DEADLINE_MISSED: (id) => [`Deadline missed: complaint ${id} was escalated.`, `గడువు దాటింది: ఫిర్యాదు ${id} ఎస్కలేట్ చేయబడింది.`],
  COMPLAINT_ESCALATED: (id) => [`Your complaint ${id} was escalated to a higher authority.`, `మీ ఫిర్యాదు ${id} ఉన్నత అధికారికి ఎస్కలేట్ చేయబడింది.`],
  ACCOUNT_APPROVED: () => ["Your account was approved.", "మీ ఖాతా ఆమోదించబడింది."],
  ACCOUNT_REJECTED: () => ["Your account was rejected.", "మీ ఖాతా తిరస్కరించబడింది."]
};

export const OPEN_STATUSES_EXCLUDED = ["RESOLVED", "REJECTED"];

export const isOpen = (c) => !OPEN_STATUSES_EXCLUDED.includes(c.status);

export const isOverdue = (c) =>
  isOpen(c) && c.deadlineAt && new Date(c.deadlineAt).getTime() < Date.now();

// Safe lookup helper: pick(map, key, language)
export function pick(map, key, language) {
  const entry = map[key];
  if (!entry) return key || "";
  return language === "te" ? entry[1] : entry[0];
}

export function formatDate(value, language, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const locale = language === "te" ? "te-IN" : "en-IN";
  return withTime
    ? date.toLocaleString(locale, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString(locale, { day: "2-digit", month: "short", year: "numeric" });
}

export function monthName(month, language) {
  return new Date(2000, month - 1, 1).toLocaleString(language === "te" ? "te-IN" : "en-IN", { month: "short" });
}
