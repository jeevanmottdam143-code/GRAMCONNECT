import React, { useState } from "react";
import {
  LayoutDashboard, Inbox, Wrench, AlertTriangle, CheckCircle2, History, Bell, User as UserIcon, LogOut, Clock3, ClipboardList
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import Shell from "../components/Shell";
import { Alert, Card, EmptyState, SkeletonRows, StatCard, StatusBadge } from "../components/ui";
import { CATEGORY, DEPARTMENT, formatDate, isOverdue, pick } from "../i18n/labels";
import {
  ComplaintModal, ComplaintTable, DueBadge, NotificationsView, ProfileView, matchesQuery, useOfficialData
} from "./common";

export default function DepartmentDashboard() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { inbox, all, loading, error, setError, reload } = useOfficialData();
  const [view, setView] = useState("board");
  const [selected, setSelected] = useState(null);
  const [q, setQ] = useState("");

  const assigned = inbox.filter((c) => ["FORWARDED_TO_OFFICIAL", "DEPARTMENT_ASSIGNED"].includes(c.status));
  const working = inbox.filter((c) => c.status === "IN_PROGRESS");
  const overdue = inbox.filter(isOverdue);
  const resolved = all.filter((c) => c.status === "RESOLVED");
  const pendingWork = assigned.length + working.length;

  const nav = [
    { id: "board", label: t("Work Board", "పని బోర్డ్"), icon: LayoutDashboard },
    { id: "assigned", label: t("Assigned", "కేటాయించినవి"), icon: Inbox, badge: assigned.length || null },
    { id: "progress", label: t("In Progress", "పురోగతిలో"), icon: Wrench },
    { id: "overdue", label: t("Overdue Tasks", "గడువు దాటినవి"), icon: AlertTriangle, badge: overdue.length || null },
    { id: "resolved", label: t("Resolved", "పరిష్కరించినవి"), icon: CheckCircle2 },
    { id: "history", label: t("History", "చరిత్ర"), icon: History },
    { id: "notifications", label: t("Notifications", "నోటిఫికేషన్లు"), icon: Bell },
    { id: "profile", label: t("Profile", "ప్రొఫైల్"), icon: UserIcon },
    { id: "logout", label: t("Logout", "లాగ్ అవుట్"), icon: LogOut }
  ];
  const filter = (rows) => rows.filter((c) => matchesQuery(c, q));
  const searchable = view !== "board" && view !== "notifications" && view !== "profile";

  const column = (title, rows, tone) => (
    <div className={`kan-col tone-${tone}`}>
      <header><b>{title}</b><span>{rows.length}</span></header>
      <div className="kan-list">
        {loading ? <SkeletonRows rows={2} /> : rows.length === 0 ? <p className="muted pad small">{t("Nothing here", "ఇక్కడ ఏమీ లేదు")}</p> :
          rows.map((c) => (
            <button type="button" key={c._id} className="kan-card" onClick={() => setSelected(c)}>
              <div className="kan-top"><b>{c.complaintId}</b>{isOverdue(c) && <span className="pill-over">{t("Overdue", "గడువు దాటింది")}</span>}</div>
              <strong>{pick(CATEGORY, c.category, language)}</strong>
              <small>{c.village} · {c.location}</small>
              <DueBadge complaint={c} />
            </button>
          ))}
      </div>
    </div>
  );

  return (
    <Shell nav={nav} active={view} onNavigate={setView} accent="department"
      crumbs={[t("Department Officer", "శాఖ అధికారి"), nav.find((n) => n.id === view)?.label]}
      search={searchable ? q : undefined} onSearch={searchable ? setQ : undefined}>
      <Alert onClose={() => setError("")}>{error}</Alert>

      {view === "board" && (
        <>
          <div className="page-head">
            <div>
              <h1>{t("My work board", "నా పని బోర్డ్")}</h1>
              <p className="muted">{user.department ? pick(DEPARTMENT, user.department, language) : ""}</p>
            </div>
          </div>
          <div className="stat-grid">
            <StatCard icon={ClipboardList} label={t("Assigned complaints", "కేటాయించిన ఫిర్యాదులు")} value={assigned.length} tone="blue" onClick={() => setView("assigned")} />
            <StatCard icon={Clock3} label={t("Pending work", "పెండింగ్ పని")} value={pendingWork} tone="amber" />
            <StatCard icon={AlertTriangle} label={t("Overdue tasks", "గడువు దాటిన పనులు")} value={overdue.length} tone="red" onClick={() => setView("overdue")} />
            <StatCard icon={CheckCircle2} label={t("Resolved", "పరిష్కరించినవి")} value={resolved.length} tone="green" onClick={() => setView("resolved")} />
          </div>
          <div className="kanban">
            {column(t("New assignments", "కొత్త కేటాయింపులు"), assigned, "blue")}
            {column(t("Work in progress", "పని జరుగుతోంది"), working, "amber")}
            {column(t("Overdue", "గడువు దాటినవి"), overdue, "red")}
            {column(t("Resolved", "పరిష్కరించినవి"), resolved.slice(0, 8), "green")}
          </div>
        </>
      )}

      {view === "assigned" && <Card title={t("Assigned complaints", "కేటాయించిన ఫిర్యాదులు")}><ComplaintTable rows={filter(assigned)} onView={setSelected} showCitizen showAuthority={false} /></Card>}
      {view === "progress" && <Card title={t("Work in progress", "పురోగతిలో ఉన్న పనులు")}><ComplaintTable rows={filter(working)} onView={setSelected} showCitizen showAuthority={false} /></Card>}
      {view === "overdue" && <Card title={t("Overdue tasks", "గడువు దాటిన పనులు")}><ComplaintTable rows={filter(overdue)} onView={setSelected} showCitizen showAuthority={false} empty={t("No overdue tasks", "గడువు దాటిన పనులు లేవు")} /></Card>}
      {view === "resolved" && <Card title={t("Resolved complaints", "పరిష్కరించిన ఫిర్యాదులు")}><ComplaintTable rows={filter(resolved)} onView={setSelected} showCitizen showAuthority={false} /></Card>}
      {view === "history" && <Card title={t("Complete history", "పూర్తి చరిత్ర")}><ComplaintTable rows={filter(all)} onView={setSelected} showCitizen /></Card>}
      {view === "notifications" && <NotificationsView />}
      {view === "profile" && <ProfileView />}

      <ComplaintModal complaint={selected} onClose={() => setSelected(null)} onDone={reload} />
    </Shell>
  );
}
