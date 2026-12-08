import React, { useMemo, useState } from "react";
import {
  LayoutDashboard, ShieldCheck, Send, CheckCircle2, History, Bell, User as UserIcon, LogOut, Inbox, Clock3, FileCheck2
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import Shell from "../components/Shell";
import { Alert, Card, EmptyState, SkeletonRows, StatCard, StatusBadge } from "../components/ui";
import { CATEGORY, formatDate, pick } from "../i18n/labels";
import {
  ComplaintModal, ComplaintTable, DueBadge, NotificationsView, ProfileView, matchesQuery, useOfficialData
} from "./common";

const PENDING = ["SUBMITTED", "PENDING_WARD_REVIEW"];

export default function WardDashboard() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { inbox, all, loading, error, setError, reload } = useOfficialData();
  const [view, setView] = useState("overview");
  const [selected, setSelected] = useState(null);
  const [q, setQ] = useState("");

  const mineId = String(user.id);
  const pending = inbox.filter((c) => PENDING.includes(c.status));
  const forwarded = all.filter((c) => String(c.assignedTo?._id) !== mineId && !["RESOLVED", "REJECTED"].includes(c.status));
  const resolved = all.filter((c) => c.status === "RESOLVED");
  const received = all.length;

  const nav = [
    { id: "overview", label: t("Overview", "అవలోకనం"), icon: LayoutDashboard },
    { id: "verify", label: t("Verify Complaints", "ఫిర్యాదుల ధృవీకరణ"), icon: ShieldCheck, badge: pending.length || null },
    { id: "forwarded", label: t("Forwarded", "ఫార్వర్డ్ చేసినవి"), icon: Send },
    { id: "resolved", label: t("Resolved", "పరిష్కరించినవి"), icon: CheckCircle2 },
    { id: "history", label: t("History", "చరిత్ర"), icon: History },
    { id: "notifications", label: t("Notifications", "నోటిఫికేషన్లు"), icon: Bell },
    { id: "profile", label: t("Profile", "ప్రొఫైల్"), icon: UserIcon },
    { id: "logout", label: t("Logout", "లాగ్ అవుట్"), icon: LogOut }
  ];

  const filter = (rows) => rows.filter((c) => matchesQuery(c, q));
  const searchable = ["verify", "forwarded", "resolved", "history"].includes(view);

  const queue = (rows) => (
    loading ? <SkeletonRows /> :
    rows.length === 0 ? <EmptyState icon={Inbox} title={t("No complaints waiting", "వేచి ఉన్న ఫిర్యాదులు లేవు")} text={t("New complaints from your ward appear here.", "మీ వార్డు నుండి కొత్త ఫిర్యాదులు ఇక్కడ కనిపిస్తాయి.")} /> :
    <div className="queue">
      {rows.map((c) => (
        <article key={c._id} className="queue-item">
          <div className="queue-id"><b>{c.complaintId}</b><StatusBadge status={c.status} /></div>
          <div className="queue-main">
            <strong>{pick(CATEGORY, c.category, language)}</strong>
            <p>{c.description}</p>
            <small>{c.citizen?.fullName || c.name} · {c.location} · {formatDate(c.createdAt, language)}</small>
          </div>
          <div className="queue-actions">
            <DueBadge complaint={c} />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setSelected(c)}><FileCheck2 size={14} /> {t("Review", "సమీక్షించు")}</button>
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <Shell nav={nav} active={view} onNavigate={setView} accent="ward"
      crumbs={[t("Ward Member", "వార్డు సభ్యుడు"), nav.find((n) => n.id === view)?.label]}
      search={searchable ? q : undefined} onSearch={searchable ? setQ : undefined}>
      <Alert onClose={() => setError("")}>{error}</Alert>

      {view === "overview" && (
        <>
          <div className="page-head">
            <div>
              <h1>{t("Ward overview", "వార్డు అవలోకనం")}</h1>
              <p className="muted">{user.village} · {t("Ward", "వార్డు")} {user.wardNumber} · {user.panchayat}</p>
            </div>
          </div>
          <div className="stat-grid">
            <StatCard icon={Inbox} label={t("Complaints received", "అందిన ఫిర్యాదులు")} value={received} tone="green" />
            <StatCard icon={Clock3} label={t("Pending verification", "ధృవీకరణ పెండింగ్")} value={pending.length} tone="amber" onClick={() => setView("verify")} />
            <StatCard icon={Send} label={t("Forwarded", "ఫార్వర్డ్ చేసినవి")} value={forwarded.length} tone="blue" onClick={() => setView("forwarded")} />
            <StatCard icon={CheckCircle2} label={t("Resolved", "పరిష్కరించినవి")} value={resolved.length} tone="brown" onClick={() => setView("resolved")} />
          </div>
          <Card title={t("Waiting for your verification", "మీ ధృవీకరణ కోసం వేచి ఉన్నవి")}>{queue(pending)}</Card>
        </>
      )}

      {view === "verify" && <Card title={t("Verify complaints", "ఫిర్యాదులను ధృవీకరించండి")}>{queue(filter(pending))}</Card>}
      {view === "forwarded" && <Card title={t("Forwarded complaints", "ఫార్వర్డ్ చేసిన ఫిర్యాదులు")}><ComplaintTable rows={filter(forwarded)} onView={setSelected} showCitizen /></Card>}
      {view === "resolved" && <Card title={t("Resolved complaints", "పరిష్కరించిన ఫిర్యాదులు")}><ComplaintTable rows={filter(resolved)} onView={setSelected} showCitizen /></Card>}
      {view === "history" && <Card title={t("Complete history", "పూర్తి చరిత్ర")}><ComplaintTable rows={filter(all)} onView={setSelected} showCitizen /></Card>}
      {view === "notifications" && <NotificationsView />}
      {view === "profile" && <ProfileView />}

      <ComplaintModal complaint={selected} onClose={() => setSelected(null)} onDone={reload} allowReject />
    </Shell>
  );
}
