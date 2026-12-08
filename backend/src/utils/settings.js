import Setting from "../models/Setting.js";

export async function getSettings() {
  let doc = await Setting.findOne({ key: "system" });
  if (!doc) doc = await Setting.create({ key: "system" });
  return doc;
}

// Deadline for the stage a complaint has just entered
export async function deadlineForRole(role, from = new Date()) {
  const s = await getSettings();
  const hours =
    role === "WARD_MEMBER" ? s.wardDeadlineHours
    : role === "DEPARTMENT_OFFICER" ? s.departmentDeadlineHours
    : s.panchayatDeadlineHours;
  return new Date(from.getTime() + hours * 3600 * 1000);
}
