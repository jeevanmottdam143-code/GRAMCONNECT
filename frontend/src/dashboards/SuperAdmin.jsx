import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Users, UserRound, UserCheck, Landmark, Building2, Building, ListTree, AlertTriangle, BarChart3,
  FileDown, Bell, Settings, User as UserIcon, LogOut, Check, X, Siren, FileText, Hourglass, Wrench, CheckCircle2, Save, Loader2,
  Eye, UserX, UserPlus, Star
} from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import Shell from "../components/Shell";
import { Alert, Card, EmptyState, Field, Modal, SkeletonRows, StatCard, Stars } from "../components/ui";
import { BarChart, Donut, ProgressRow, PALETTE } from "../components/charts";
import { CATEGORY, DEPARTMENT, ROLE, formatDate, isOverdue, monthName, pick } from "../i18n/labels";
import { ComplaintInfo, ComplaintTable, NotificationsView, ProfileView, errMsg, matchesQuery } from "./common";

function csvEscape(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function downloadCsv(filename, rows) {
  const text = rows.map((r) => r.map(csvEscape).join(",")).join("\n");
  const blob = new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function UserTable({ rows, onActive, onApprove, onReject, empty, q }) {
  const { t, language } = useLanguage();
  const list = rows.filter((u) => !q || `${u.fullName} ${u.email} ${u.village} ${u.panchayat} ${u.department}`.toLowerCase().includes(q.trim().toLowerCase()));
  if (!list.length) return <EmptyState title={empty || t("No records found", "రికార్డులు లేవు")} />;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>{t("Name", "పేరు")}</th><th>{t("Role", "పాత్ర")}</th><th>{t("Area / Department", "ప్రాంతం / శాఖ")}</th>
            <th>{t("Approval", "ఆమోదం")}</th><th>{t("Registered", "నమోదు")}</th><th />
          </tr>
        </thead>
        <tbody>
          {list.map((u) => (
            <tr key={u._id}>
              <td data-label={t("Name", "పేరు")}><b>{u.fullName}</b><br /><small className="muted">{u.email}</small></td>
              <td data-label={t("Role", "పాత్ర")}>{pick(ROLE, u.role, language)}</td>
              <td data-label={t("Area / Department", "ప్రాంతం / శాఖ")}>
                {u.department ? pick(DEPARTMENT, u.department, language) : [u.village, u.panchayat, u.wardNumber && `${t("Ward", "వార్డు")} ${u.wardNumber}`].filter(Boolean).join(" · ") || "—"}
              </td>
              <td data-label={t("Approval", "ఆమోదం")}>
                <span className={`badge badge-${u.approvalStatus === "APPROVED" ? "success" : u.approvalStatus === "REJECTED" ? "danger" : "warn"}`}>
                  {u.approvalStatus === "APPROVED" ? t("Approved", "ఆమోదించబడింది") : u.approvalStatus === "REJECTED" ? t("Rejected", "తిరస్కరించబడింది") : t("Pending", "పెండింగ్")}
                </span>
                {!u.isActive && <span className="pill-over">{t("Disabled", "నిలిపివేయబడింది")}</span>}
              </td>
              <td data-label={t("Registered", "నమోదు")}>{formatDate(u.createdAt, language)}</td>
              <td className="actions">
                {onApprove && u.approvalStatus === "PENDING" && (
                  <>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => onApprove(u)}><Check size={14} /> {t("Approve", "ఆమోదించు")}</button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => onReject(u)}><X size={14} /> {t("Reject", "తిరస్కరించు")}</button>
                  </>
                )}
                {onActive && u.approvalStatus !== "PENDING" && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => onActive(u)}>
                    {u.isActive ? <><UserX size={14} /> {t("Disable", "నిలిపివేయి")}</> : <><UserPlus size={14} /> {t("Enable", "ప్రారంభించు")}</>}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [view, setView] = useState("overview");
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [officials, setOfficials] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [o, a, off, cit, comp, set] = await Promise.all([
        api.get("/admin/overview"), api.get("/admin/analytics"), api.get("/admin/officers"),
        api.get("/admin/citizens"), api.get("/complaints"), api.get("/admin/settings")
      ]);
      setStats(o.data.stats);
      setAnalytics(a.data);
      setOfficials(off.data.users || []);
      setCitizens(cit.data.users || []);
      setComplaints(comp.data.complaints || []);
      setSettings(set.data.settings);
      setError("");
    } catch (err) {
      setError(errMsg(err, t("Unable to load the Super Admin dashboard.", "సూపర్ అడ్మిన్ డ్యాష్‌బోర్డ్ లోడ్ కాలేదు.")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { load(); }, [load]);

  const pending = officials.filter((u) => u.approvalStatus === "PENDING");
  const overdue = complaints.filter(isOverdue);
  const escalated = complaints.filter((c) => c.escalationLevel > 0 || c.history?.some((h) => h.action === "AUTO_ESCALATED"));

  const decide = async (u, decision, rejectionReason = "") => {
    try {
      await api.patch(`/admin/officers/${u._id}/approval`, { decision, rejectionReason });
      setNotice(decision === "APPROVED" ? t("Account approved.", "ఖాతా ఆమోదించబడింది.") : t("Account rejected.", "ఖాతా తిరస్కరించబడింది."));
      setRejecting(null);
      setReason("");
      load();
    } catch (err) {
      setError(errMsg(err, t("Unable to update the account.", "ఖాతాను నవీకరించలేకపోయాము.")));
    }
  };

  const approve = (u) => {
    if (window.confirm(t(`Approve ${u.fullName}?`, `${u.fullName} ను ఆమోదించాలా?`))) decide(u, "APPROVED");
  };

  const toggleActive = async (u) => {
    try {
      await api.patch(`/admin/users/${u._id}/active`, { isActive: !u.isActive });
      load();
    } catch (err) {
      setError(errMsg(err, t("Unable to update the account.", "ఖాతాను నవీకరించలేకపోయాము.")));
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put("/admin/settings", settings);
      setSettings(res.data.settings);
      setNotice(t("Settings saved. New deadlines apply to complaints from now on.", "సెట్టింగ్‌లు సేవ్ అయ్యాయి. కొత్త గడువులు ఇకపై వచ్చే ఫిర్యాదులకు వర్తిస్తాయి."));
    } catch (err) {
      setError(errMsg(err, t("Unable to save settings.", "సెట్టింగ్‌లు సేవ్ కాలేదు.")));
    } finally {
      setSaving(false);
    }
  };

  const nav = [
    { id: "overview", label: t("Overview", "అవలోకనం"), icon: LayoutDashboard },
    { id: "users", label: t("User Management", "వినియోగదారుల నిర్వహణ"), icon: Users },
    { id: "citizens", label: t("Citizen Management", "పౌరుల నిర్వహణ"), icon: UserRound },
    { id: "approvals", label: t("Officer Approvals", "అధికారుల ఆమోదాలు"), icon: UserCheck, badge: pending.length || null },
    { id: "wards", label: t("Ward Members", "వార్డు సభ్యులు"), icon: Building },
    { id: "panchayats", label: t("Panchayat Management", "పంచాయతీ నిర్వహణ"), icon: Landmark },
    { id: "departments", label: t("Department Management", "శాఖల నిర్వహణ"), icon: Building2 },
    { id: "monitoring", label: t("Complaint Monitoring", "ఫిర్యాదుల పర్యవేక్షణ"), icon: ListTree },
    { id: "escalations", label: t("Complaint Escalations", "ఫిర్యాదు ఎస్కలేషన్లు"), icon: AlertTriangle, badge: overdue.length || null },
    { id: "analytics", label: t("Resolution Analytics", "పరిష్కార విశ్లేషణ"), icon: BarChart3 },
    { id: "reports", label: t("Reports", "నివేదికలు"), icon: FileDown },
    { id: "notifications", label: t("Notifications", "నోటిఫికేషన్లు"), icon: Bell },
    { id: "settings", label: t("System Settings", "సిస్టమ్ సెట్టింగ్‌లు"), icon: Settings },
    { id: "profile", label: t("Profile", "ప్రొఫైల్"), icon: UserIcon },
    { id: "logout", label: t("Logout", "లాగ్ అవుట్"), icon: LogOut }
  ];

  const filteredComplaints = useMemo(() => complaints.filter((c) => {
    if (!matchesQuery(c, q) && !(c.citizen?.fullName || "").toLowerCase().includes(q.trim().toLowerCase())) return false;
    if (statusFilter === "OPEN") return !["RESOLVED", "REJECTED"].includes(c.status);
    if (statusFilter === "OVERDUE") return isOverdue(c);
    if (statusFilter !== "ALL") return c.status === statusFilter;
    return true;
  }), [complaints, q, statusFilter]);

  const searchable = !["overview", "analytics", "reports", "settings", "notifications", "profile"].includes(view);

  // ----- derived chart data (from real API data) -----
  const monthly = (analytics?.months || []).map((m) => ({
    label: monthName(m.month, language), received: m.received, resolved: m.resolved
  }));
  const categoryItems = (analytics?.categories || []).map((c, i) => ({
    label: pick(CATEGORY, c.category, language), value: c.count, color: PALETTE[i % PALETTE.length]
  }));
  const resolutionRate = stats && stats.complaints ? Math.round((stats.resolved / stats.complaints) * 100) : 0;

  const crumbs = [t("Super Admin", "సూపర్ అడ్మిన్"), nav.find((n) => n.id === view)?.label];

  const recent = (rows, n = 5) => rows.slice(0, n);

  return (
    <Shell nav={nav} active={view} onNavigate={setView} accent="admin" crumbs={crumbs}
      search={searchable ? q : undefined} onSearch={searchable ? setQ : undefined}>
      <Alert onClose={() => setError("")}>{error}</Alert>
      <Alert tone="success" onClose={() => setNotice("")}>{notice}</Alert>

      {view === "overview" && (
        <>
          <div className="page-head">
            <div>
              <h1>{t("Dashboard overview", "డ్యాష్‌బోర్డ్ అవలోకనం")}</h1>
              <p className="muted">{t("Welcome back", "తిరిగి స్వాగతం")}, {user.fullName}</p>
            </div>
            <div className="quick-actions">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setView("approvals")}><UserCheck size={14} /> {t("Approve Officer", "అధికారిని ఆమోదించు")}</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setView("departments")}><Building2 size={14} /> {t("Manage Departments", "శాఖలను నిర్వహించు")}</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setView("monitoring")}><ListTree size={14} /> {t("View Complaints", "ఫిర్యాదులు చూడండి")}</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setView("settings")}><Settings size={14} /> {t("Configure Deadlines", "గడువులను సెట్ చేయండి")}</button>
            </div>
          </div>

          {loading || !stats ? <SkeletonRows /> : (
            <div className="stat-grid eight">
              <StatCard icon={Users} label={t("Total citizens", "మొత్తం పౌరులు")} value={stats.citizens} tone="green" onClick={() => setView("citizens")} />
              <StatCard icon={Building2} label={t("Total officers", "మొత్తం అధికారులు")} value={stats.officials} tone="blue" onClick={() => setView("users")} />
              <StatCard icon={UserCheck} label={t("Pending approvals", "పెండింగ్ ఆమోదాలు")} value={stats.pending} tone="amber" onClick={() => setView("approvals")} />
              <StatCard icon={FileText} label={t("Total complaints", "మొత్తం ఫిర్యాదులు")} value={stats.complaints} tone="brown" onClick={() => setView("monitoring")} />
              <StatCard icon={Hourglass} label={t("Pending complaints", "పెండింగ్ ఫిర్యాదులు")} value={stats.open} tone="amber" />
              <StatCard icon={Wrench} label={t("In progress", "పురోగతిలో")} value={stats.inProgress} tone="blue" />
              <StatCard icon={CheckCircle2} label={t("Resolved", "పరిష్కరించినవి")} value={stats.resolved} tone="green" />
              <StatCard icon={Siren} label={t("Overdue", "గడువు దాటినవి")} value={stats.overdue} tone="red" onClick={() => setView("escalations")} />
            </div>
          )}

          <div className="grid-2">
            <Card title={t("Monthly complaint statistics", "నెలవారీ ఫిర్యాదుల గణాంకాలు")}>
              {analytics ? <BarChart data={monthly} series={[
                { key: "received", label: t("Received", "అందినవి"), color: "#237A50" },
                { key: "resolved", label: t("Resolved", "పరిష్కరించినవి"), color: "#C9A24B" }
              ]} /> : <SkeletonRows rows={3} />}
            </Card>
            <Card title={t("Complaint categories", "ఫిర్యాదు వర్గాలు")}>
              {categoryItems.length ? <Donut items={categoryItems} centerValue={stats?.complaints ?? 0} centerLabel={t("complaints", "ఫిర్యాదులు")} /> : <EmptyState title={t("No complaints yet", "ఇంకా ఫిర్యాదులు లేవు")} />}
            </Card>
          </div>

          <div className="grid-3">
            <Card title={t("Department performance", "శాఖల పనితీరు")}>
              {analytics?.departments?.length ? analytics.departments.map((d) => (
                <ProgressRow key={d.department} label={pick(DEPARTMENT, d.department, language)} value={d.resolved} total={d.total} right={`${d.resolved}/${d.total}`} />
              )) : <EmptyState title={t("No department data yet", "శాఖల డేటా ఇంకా లేదు")} />}
            </Card>
            <Card title={t("Resolution rate", "పరిష్కార రేటు")}>
              <Donut size={150} items={[
                { label: t("Resolved", "పరిష్కరించినవి"), value: stats?.resolved || 0, color: "#237A50" },
                { label: t("Pending", "పెండింగ్"), value: stats?.open || 0, color: "#C9A24B" },
                { label: t("Rejected", "తిరస్కరించినవి"), value: stats?.rejected || 0, color: "#B5543F" }
              ]} centerValue={`${resolutionRate}%`} centerLabel={t("resolved", "పరిష్కారం")} />
            </Card>
            <Card title={t("Pending vs resolved", "పెండింగ్ vs పరిష్కారం")}>
              <ProgressRow label={t("Resolved", "పరిష్కరించినవి")} value={stats?.resolved || 0} total={stats?.complaints || 0} right={stats?.resolved || 0} />
              <ProgressRow label={t("Pending", "పెండింగ్")} value={stats?.open || 0} total={stats?.complaints || 0} tone="amber" right={stats?.open || 0} />
              <ProgressRow label={t("Overdue", "గడువు దాటినవి")} value={stats?.overdue || 0} total={stats?.complaints || 0} tone="red" right={stats?.overdue || 0} />
              {analytics?.feedback?.count > 0 && (
                <div className="rating-line"><Stars value={Math.round(analytics.feedback.average)} size={16} /> <b>{analytics.feedback.average.toFixed(1)}</b> <span className="muted">({analytics.feedback.count})</span></div>
              )}
            </Card>
          </div>

          <div className="stack">
            <Card title={t("Recent complaints", "ఇటీవలి ఫిర్యాదులు")} action={<button type="button" className="link-btn" onClick={() => setView("monitoring")}>{t("View all", "అన్నీ చూడండి")} →</button>}>
              <ComplaintTable rows={recent(complaints)} onView={setSelected} showCitizen showAuthority={false} />
            </Card>
            <Card title={t("Pending officer approvals", "పెండింగ్ అధికారుల ఆమోదాలు")} action={<button type="button" className="link-btn" onClick={() => setView("approvals")}>{t("Manage", "నిర్వహించు")} →</button>}>
              <UserTable rows={recent(pending)} onApprove={approve} onReject={setRejecting} empty={t("No pending approvals", "పెండింగ్ ఆమోదాలు లేవు")} />
            </Card>
          </div>
          <div className="stack">
            <Card title={t("Recent officer registrations", "ఇటీవలి అధికారుల నమోదులు")}>
              <UserTable rows={recent(officials)} empty={t("No officer registrations yet", "అధికారుల నమోదులు ఇంకా లేవు")} />
            </Card>
            <Card title={t("Recent escalations", "ఇటీవలి ఎస్కలేషన్లు")}>
              <ComplaintTable rows={recent(escalated)} onView={setSelected} empty={t("No escalations", "ఎస్కలేషన్లు లేవు")} />
            </Card>
          </div>
        </>
      )}

      {view === "users" && <Card title={t("All official accounts", "అన్ని అధికారిక ఖాతాలు")}><UserTable rows={officials} q={q} onActive={toggleActive} onApprove={approve} onReject={setRejecting} /></Card>}
      {view === "citizens" && <Card title={`${t("Citizens", "పౌరులు")} (${citizens.length})`}><UserTable rows={citizens} q={q} onActive={toggleActive} /></Card>}
      {view === "approvals" && <Card title={t("Officer approvals", "అధికారుల ఆమోదాలు")}><UserTable rows={pending} q={q} onApprove={approve} onReject={setRejecting} empty={t("No pending approvals", "పెండింగ్ ఆమోదాలు లేవు")} /></Card>}
      {view === "wards" && <Card title={t("Ward members", "వార్డు సభ్యులు")}><UserTable rows={officials.filter((u) => u.role === "WARD_MEMBER")} q={q} onActive={toggleActive} onApprove={approve} onReject={setRejecting} /></Card>}

      {view === "panchayats" && (() => {
        const rows = officials.filter((u) => ["PANCHAYAT_SECRETARY", "SARPANCH"].includes(u.role));
        const groups = {};
        rows.forEach((u) => { const k = `${u.panchayat || "—"}${u.village ? ` · ${u.village}` : ""}`; (groups[k] = groups[k] || []).push(u); });
        return Object.keys(groups).length === 0 ? <Card><EmptyState title={t("No Panchayat officials yet", "పంచాయతీ అధికారులు ఇంకా లేరు")} /></Card> :
          Object.entries(groups).map(([name, list]) => (
            <Card key={name} title={name}><UserTable rows={list} q={q} onActive={toggleActive} onApprove={approve} onReject={setRejecting} /></Card>
          ));
      })()}

      {view === "departments" && (
        <>
          <Card title={t("Department performance", "శాఖల పనితీరు")}>
            {analytics?.departments?.length ? (
              <div className="table-wrap"><table className="table"><thead><tr><th>{t("Department", "శాఖ")}</th><th>{t("Assigned", "కేటాయించినవి")}</th><th>{t("Resolved", "పరిష్కరించినవి")}</th><th>{t("Overdue", "గడువు దాటినవి")}</th><th>{t("Rate", "రేటు")}</th></tr></thead>
                <tbody>{analytics.departments.map((d) => (
                  <tr key={d.department}>
                    <td data-label={t("Department", "శాఖ")}><b>{pick(DEPARTMENT, d.department, language)}</b></td>
                    <td data-label={t("Assigned", "కేటాయించినవి")}>{d.total}</td>
                    <td data-label={t("Resolved", "పరిష్కరించినవి")}>{d.resolved}</td>
                    <td data-label={t("Overdue", "గడువు దాటినవి")}>{d.overdue}</td>
                    <td data-label={t("Rate", "రేటు")}>{d.total ? Math.round((d.resolved / d.total) * 100) : 0}%</td>
                  </tr>))}</tbody></table></div>
            ) : <EmptyState title={t("No department assignments yet", "ఇంకా శాఖ కేటాయింపులు లేవు")} />}
          </Card>
          <Card title={t("Department officers", "శాఖ అధికారులు")}><UserTable rows={officials.filter((u) => u.role === "DEPARTMENT_OFFICER")} q={q} onActive={toggleActive} onApprove={approve} onReject={setRejecting} /></Card>
        </>
      )}

      {view === "monitoring" && (
        <Card title={t("All complaints", "అన్ని ఫిర్యాదులు")}
          action={<select className="select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter">
            <option value="ALL">{t("All", "అన్నీ")}</option>
            <option value="OPEN">{t("Open", "తెరిచినవి")}</option>
            <option value="OVERDUE">{t("Overdue", "గడువు దాటినవి")}</option>
            <option value="IN_PROGRESS">{t("In progress", "పురోగతిలో")}</option>
            <option value="RESOLVED">{t("Resolved", "పరిష్కరించినవి")}</option>
            <option value="REJECTED">{t("Rejected", "తిరస్కరించినవి")}</option>
          </select>}>
          <ComplaintTable rows={filteredComplaints} onView={setSelected} showCitizen />
        </Card>
      )}

      {view === "escalations" && (
        <>
          <Card title={t("Overdue complaints", "గడువు దాటిన ఫిర్యాదులు")}><ComplaintTable rows={overdue.filter((c) => matchesQuery(c, q))} onView={setSelected} showCitizen empty={t("No overdue complaints", "గడువు దాటిన ఫిర్యాదులు లేవు")} /></Card>
          <Card title={t("Escalated complaints", "ఎస్కలేట్ అయిన ఫిర్యాదులు")}><ComplaintTable rows={escalated.filter((c) => matchesQuery(c, q))} onView={setSelected} showCitizen empty={t("No escalations", "ఎస్కలేషన్లు లేవు")} /></Card>
        </>
      )}

      {view === "analytics" && (
        <>
          <div className="grid-2">
            <Card title={t("Monthly trend (last 6 months)", "నెలవారీ ధోరణి (గత 6 నెలలు)")}>
              {analytics && <BarChart data={monthly} series={[{ key: "received", label: t("Received", "అందినవి"), color: "#237A50" }, { key: "resolved", label: t("Resolved", "పరిష్కరించినవి"), color: "#C9A24B" }]} />}
            </Card>
            <Card title={t("Complaint categories", "ఫిర్యాదు వర్గాలు")}>
              {categoryItems.length ? <Donut items={categoryItems} centerValue={stats?.complaints ?? 0} centerLabel={t("complaints", "ఫిర్యాదులు")} /> : <EmptyState title={t("No data yet", "డేటా ఇంకా లేదు")} />}
            </Card>
          </div>
          <div className="grid-2">
            <Card title={t("Status breakdown", "స్థితుల వివరాలు")}>
              {(analytics?.statuses || []).map((s) => <ProgressRow key={s.status} label={s.status.replace(/_/g, " ")} value={s.count} total={stats?.complaints || 0} right={s.count} />)}
            </Card>
            <Card title={t("Citizen satisfaction", "పౌరుల సంతృప్తి")}>
              {analytics?.feedback?.count ? (
                <div className="big-rating"><b>{analytics.feedback.average.toFixed(1)}</b><Stars value={Math.round(analytics.feedback.average)} /><span className="muted">{analytics.feedback.count} {t("ratings", "రేటింగ్‌లు")}</span></div>
              ) : <EmptyState icon={Star} title={t("No feedback yet", "అభిప్రాయం ఇంకా లేదు")} />}
            </Card>
          </div>
        </>
      )}

      {view === "reports" && (
        <Card title={t("Download reports", "నివేదికలు డౌన్‌లోడ్")}>
          <p className="muted">{t("Reports are generated from live database records (CSV, opens in Excel).", "నివేదికలు ప్రత్యక్ష డేటాబేస్ రికార్డుల నుండి తయారవుతాయి (CSV, Excel లో తెరవబడుతుంది).")}</p>
          <div className="btn-row">
            <button type="button" className="btn btn-primary" disabled={!complaints.length} onClick={() => downloadCsv("gram-connect-complaints.csv", [
              ["Complaint ID", "Category", "Status", "Village", "Panchayat", "Ward", "Department", "Current authority", "Escalations", "Submitted", "Resolved", "Rating"],
              ...complaints.map((c) => [c.complaintId, c.category, c.status, c.village, c.panchayat, c.wardNumber, c.department, c.assignedTo?.fullName || c.assignedRole, c.escalationLevel, c.createdAt, c.resolvedAt || "", c.feedback?.rating || ""])
            ])}><FileDown size={16} /> {t("Complaints report", "ఫిర్యాదుల నివేదిక")}</button>
            <button type="button" className="btn btn-outline" disabled={!officials.length} onClick={() => downloadCsv("gram-connect-officials.csv", [
              ["Name", "Email", "Role", "Department", "Village", "Panchayat", "Ward", "Approval", "Active"],
              ...officials.map((u) => [u.fullName, u.email, u.role, u.department, u.village, u.panchayat, u.wardNumber, u.approvalStatus, u.isActive])
            ])}><FileDown size={16} /> {t("Officials report", "అధికారుల నివేదిక")}</button>
          </div>
        </Card>
      )}

      {view === "notifications" && <NotificationsView />}
      {view === "profile" && <ProfileView />}

      {view === "settings" && (
        <Card title={t("Complaint deadlines & escalation", "ఫిర్యాదు గడువులు & ఎస్కలేషన్")}>
          {!settings ? <SkeletonRows rows={3} /> : (
            <form onSubmit={saveSettings} className="form-grid">
              <p className="muted span-2">{t("When an authority does not act within its deadline, the complaint is escalated automatically (checked every 15 minutes). Changes apply to complaints from now on.", "అధికారి గడువులోగా చర్య తీసుకోకపోతే ఫిర్యాదు స్వయంగా ఎస్కలేట్ అవుతుంది (ప్రతి 15 నిమిషాలకు తనిఖీ). మార్పులు ఇకపై వచ్చే ఫిర్యాదులకు వర్తిస్తాయి.")}</p>
              {[["wardDeadlineHours", t("Ward Member deadline (hours)", "వార్డు సభ్యుని గడువు (గంటలు)")], ["panchayatDeadlineHours", t("Panchayat deadline (hours)", "పంచాయతీ గడువు (గంటలు)")], ["departmentDeadlineHours", t("Department deadline (hours)", "శాఖ గడువు (గంటలు)")]].map(([key, label]) => (
                <Field key={key} label={label}>
                  <input type="number" min="1" value={settings[key]} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} required />
                </Field>
              ))}
              <label className="check span-2">
                <input type="checkbox" checked={!!settings.autoEscalation} onChange={(e) => setSettings({ ...settings, autoEscalation: e.target.checked })} />
                <span>{t("Enable automatic escalation", "ఆటోమేటిక్ ఎస్కలేషన్ ప్రారంభించు")}</span>
              </label>
              <button className="btn btn-primary" disabled={saving}>{saving ? <Loader2 className="spin" size={16} /> : <Save size={16} />} {t("Save settings", "సెట్టింగ్‌లు సేవ్ చేయండి")}</button>
            </form>
          )}
        </Card>
      )}

      {selected && (
        <Modal title={t("Complaint details", "ఫిర్యాదు వివరాలు")} onClose={() => setSelected(null)} wide>
          <ComplaintInfo complaint={selected} />
        </Modal>
      )}

      {rejecting && (
        <Modal title={t("Reject account", "ఖాతాను తిరస్కరించండి")} onClose={() => setRejecting(null)}>
          <p>{rejecting.fullName}</p>
          <Field label={t("Reason (shown to the applicant)", "కారణం (దరఖాస్తుదారునికి చూపబడుతుంది)")}>
            <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <div className="btn-row">
            <button type="button" className="btn btn-danger" onClick={() => decide(rejecting, "REJECTED", reason || "Registration request rejected by Super Admin")}>{t("Reject", "తిరస్కరించు")}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setRejecting(null)}>{t("Cancel", "రద్దు")}</button>
          </div>
        </Modal>
      )}
    </Shell>
  );
}
