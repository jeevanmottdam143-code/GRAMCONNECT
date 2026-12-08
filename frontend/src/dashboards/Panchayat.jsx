import React, { useMemo, useState } from "react";
import {
  LayoutDashboard, ClipboardCheck, AlertTriangle, History, Bell, User as UserIcon, LogOut, Inbox, Clock3, CheckCircle2, Layers, Siren
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import Shell from "../components/Shell";
import { Alert, Card, EmptyState, SkeletonRows, StatCard } from "../components/ui";
import { Donut, ProgressRow, PALETTE } from "../components/charts";
import { CATEGORY, DEPARTMENT, isOverdue, pick } from "../i18n/labels";
import {
  ComplaintModal, ComplaintTable, NotificationsView, ProfileView, matchesQuery, useOfficialData
} from "./common";

export default function PanchayatDashboard() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { inbox, all, loading, error, setError, reload } = useOfficialData();
  const [view, setView] = useState("overview");
  const [selected, setSelected] = useState(null);
  const [q, setQ] = useState("");

  const mineId = String(user.id);
  const open = (c) => !["RESOLVED", "REJECTED"].includes(c.status);
  const needsReview = inbox.filter((c) => ["FORWARDED_TO_PANCHAYAT", "PENDING_PANCHAYAT_REVIEW", "SUBMITTED", "PENDING_WARD_REVIEW"].includes(c.status));
  const newOnes = needsReview.filter((c) => (Date.now() - new Date(c.updatedAt)) < 48 * 3600 * 1000);
  const pending = all.filter(open);
  const overdue = all.filter(isOverdue);
  const resolved = all.filter((c) => c.status === "RESOLVED");
  const escalated = all.filter((c) => c.escalationLevel > 0 || c.history?.some((h) => h.action === "AUTO_ESCALATED"));

  const byDept = useMemo(() => {
    const map = {};
    all.forEach((c) => { if (c.department) map[c.department] = (map[c.department] || 0) + 1; });
    return Object.entries(map).map(([d, value], i) => ({ label: pick(DEPARTMENT, d, language), value, color: PALETTE[i % PALETTE.length] }));
  }, [all, language]);

  const byCategory = useMemo(() => {
    const map = {};
    pending.forEach((c) => { map[c.category] = (map[c.category] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [pending]);

  const nav = [
    { id: "overview", label: t("Overview", "అవలోకనం"), icon: LayoutDashboard },
    { id: "review", label: t("Review & Assign", "సమీక్ష & కేటాయింపు"), icon: ClipboardCheck, badge: needsReview.length || null },
    { id: "monitor", label: t("Escalation Monitor", "ఎస్కలేషన్ పర్యవేక్షణ"), icon: AlertTriangle, badge: overdue.length || null },
    { id: "history", label: t("Complaint History", "ఫిర్యాదుల చరిత్ర"), icon: History },
    { id: "notifications", label: t("Notifications", "నోటిఫికేషన్లు"), icon: Bell },
    { id: "profile", label: t("Profile", "ప్రొఫైల్"), icon: UserIcon },
    { id: "logout", label: t("Logout", "లాగ్ అవుట్"), icon: LogOut }
  ];
  const filter = (rows) => rows.filter((c) => matchesQuery(c, q));
  const searchable = ["review", "monitor", "history"].includes(view);

  return (
    <Shell nav={nav} active={view} onNavigate={setView} accent="panchayat"
      crumbs={[t("Panchayat", "పంచాయతీ"), nav.find((n) => n.id === view)?.label]}
      search={searchable ? q : undefined} onSearch={searchable ? setQ : undefined}>
      <Alert onClose={() => setError("")}>{error}</Alert>

      {view === "overview" && (
        <>
          <div className="page-head">
            <div>
              <h1>{user.role === "SARPANCH" ? t("Sarpanch dashboard", "సర్పంచ్ డ్యాష్‌బోర్డ్") : t("Panchayat Secretary dashboard", "పంచాయతీ కార్యదర్శి డ్యాష్‌బోర్డ్")}</h1>
              <p className="muted">{user.panchayat} · {user.village}. {t("Figures cover complaints that passed through you.", "ఈ సంఖ్యలు మీ వద్దకు వచ్చిన ఫిర్యాదులకు సంబంధించినవి.")}</p>
            </div>
          </div>
          <div className="stat-grid six">
            <StatCard icon={Layers} label={t("Total handled", "మొత్తం నిర్వహించినవి")} value={all.length} tone="green" />
            <StatCard icon={Inbox} label={t("New (48h)", "కొత్తవి (48గం)")} value={newOnes.length} tone="blue" onClick={() => setView("review")} />
            <StatCard icon={Clock3} label={t("Pending", "పెండింగ్")} value={pending.length} tone="amber" />
            <StatCard icon={Siren} label={t("Overdue", "గడువు దాటినవి")} value={overdue.length} tone="red" onClick={() => setView("monitor")} />
            <StatCard icon={CheckCircle2} label={t("Resolved", "పరిష్కరించినవి")} value={resolved.length} tone="brown" />
            <StatCard icon={AlertTriangle} label={t("Escalated", "ఎస్కలేట్ అయినవి")} value={escalated.length} tone="violet" onClick={() => setView("monitor")} />
          </div>
          <div className="grid-2">
            <Card title={t("Complaints by department", "శాఖల వారీగా ఫిర్యాదులు")}>
              {byDept.length === 0 ? <EmptyState title={t("No department assignments yet", "ఇంకా శాఖ కేటాయింపులు లేవు")} /> :
                <Donut items={byDept} centerValue={byDept.reduce((a, b) => a + b.value, 0)} centerLabel={t("assigned", "కేటాయించినవి")} />}
            </Card>
            <Card title={t("Pending by category", "వర్గాల వారీగా పెండింగ్")}>
              {byCategory.length === 0 ? <EmptyState title={t("Nothing pending", "పెండింగ్ ఏమీ లేదు")} /> :
                byCategory.map(([cat, n]) => <ProgressRow key={cat} label={pick(CATEGORY, cat, language)} value={n} total={pending.length} right={n} />)}
            </Card>
          </div>
          <Card title={t("Awaiting your review", "మీ సమీక్ష కోసం వేచి ఉన్నవి")}>
            {loading ? <SkeletonRows /> : <ComplaintTable rows={needsReview.slice(0, 6)} onView={setSelected} showCitizen showAuthority={false} />}
          </Card>
        </>
      )}

      {view === "review" && <Card title={t("Review & assign department", "సమీక్ష & శాఖ కేటాయింపు")}><ComplaintTable rows={filter(needsReview)} onView={setSelected} showCitizen showAuthority={false} /></Card>}
      {view === "monitor" && (
        <>
          <Card title={t("Overdue complaints", "గడువు దాటిన ఫిర్యాదులు")}><ComplaintTable rows={filter(overdue)} onView={setSelected} showCitizen /></Card>
          <Card title={t("Escalated complaints", "ఎస్కలేట్ అయిన ఫిర్యాదులు")}><ComplaintTable rows={filter(escalated)} onView={setSelected} showCitizen /></Card>
        </>
      )}
      {view === "history" && <Card title={t("Complete complaint history", "పూర్తి ఫిర్యాదు చరిత్ర")}><ComplaintTable rows={filter(all)} onView={setSelected} showCitizen /></Card>}
      {view === "notifications" && <NotificationsView />}
      {view === "profile" && <ProfileView />}

      <ComplaintModal complaint={selected} onClose={() => setSelected(null)} onDone={reload} allowReject />
    </Shell>
  );
}
