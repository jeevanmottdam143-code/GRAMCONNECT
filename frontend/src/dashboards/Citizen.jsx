import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard, FilePlus2, ListChecks, Route as RouteIcon, History, Bell, User as UserIcon, MessageSquareHeart, LogOut,
  Eye, ImagePlus, X, Loader2, Send, CheckCircle2, Clock3, Hourglass, FileText
} from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import Shell from "../components/Shell";
import { VillageIllustration } from "../components/Brand";
import {
  Alert, Card, EmptyState, Field, Modal, SkeletonRows, StatCard, StatusBadge, Stars, StageTracker, Timeline, responsibleLabel
} from "../components/ui";
import { CATEGORY, formatDate, pick, isOverdue } from "../i18n/labels";
import { ComplaintInfo, DueBadge, NotificationsView, ProfileView, errMsg } from "./common";

const MAX_FILES = 5;
const MAX_SIZE = 50 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime", "video/webm"];

function ComplaintCard({ c, onView }) {
  const { t, language } = useLanguage();
  return (
    <article className="c-card">
      <header>
        <b>{c.complaintId}</b>
        <StatusBadge status={c.status} />
      </header>
      <h4>{pick(CATEGORY, c.category, language)}</h4>
      <p className="c-desc">{c.description}</p>
      <dl>
        <div><dt>{t("Submitted", "సమర్పించిన తేదీ")}</dt><dd>{formatDate(c.createdAt, language)}</dd></div>
        <div><dt>{t("Responsible authority", "బాధ్యులైన అధికారి")}</dt><dd>{responsibleLabel(c, language)}</dd></div>
        <div>
          <dt>{t("Expected by", "ఆశించిన తేదీ")}</dt>
          <dd>{c.deadlineAt && !["RESOLVED", "REJECTED"].includes(c.status) ? formatDate(c.deadlineAt, language) : "—"}</dd>
        </div>
      </dl>
      <StageTracker status={c.status} />
      <footer>
        <DueBadge complaint={c} />
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onView(c)}><Eye size={14} /> {t("View details", "వివరాలు చూడండి")}</button>
      </footer>
    </article>
  );
}

function FeedbackForm({ complaint, onSaved }) {
  const { t } = useLanguage();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!rating) return setError(t("Please choose a rating.", "దయచేసి రేటింగ్ ఎంచుకోండి."));
    setBusy(true);
    setError("");
    try {
      await api.patch(`/complaints/${complaint._id}/feedback`, { rating, comment });
      onSaved();
    } catch (err) {
      setError(errMsg(err, t("Unable to save feedback.", "అభిప్రాయం సేవ్ కాలేదు.")));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="action-panel">
      <h5>{t("How was the resolution?", "పరిష్కారం ఎలా ఉంది?")}</h5>
      <Alert>{error}</Alert>
      <Stars value={rating} onChange={setRating} />
      <Field label={t("Comments (optional)", "వ్యాఖ్యలు (ఐచ్ఛికం)")}>
        <textarea rows={2} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} />
      </Field>
      <button type="button" className="btn btn-primary" disabled={busy} onClick={submit}>
        {busy ? <Loader2 className="spin" size={16} /> : <Send size={16} />} {t("Submit feedback", "అభిప్రాయం పంపండి")}
      </button>
    </div>
  );
}

function NewComplaint({ user, onCreated }) {
  const { t, language } = useLanguage();
  const [form, setForm] = useState({
    phone: user.mobileNumber || "", category: "", village: user.village || "", panchayat: user.panchayat || "",
    wardNumber: user.wardNumber || "", location: "", description: ""
  });
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const urls = useRef(new Set());

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    const next = [...files];
    for (const file of picked) {
      if (next.length >= MAX_FILES) { setError(t("Maximum 5 attachments allowed.", "గరిష్టంగా 5 అటాచ్‌మెంట్లు మాత్రమే.")); break; }
      if (!TYPES.includes(file.type)) { setError(t("Only JPEG, PNG, WebP, MP4, MOV and WEBM files are allowed.", "JPEG, PNG, WebP, MP4, MOV, WEBM ఫైళ్లు మాత్రమే అనుమతించబడతాయి.")); continue; }
      if (file.size > MAX_SIZE) { setError(t("Each file must be 50 MB or smaller.", "ప్రతి ఫైల్ 50 MB లేదా తక్కువ ఉండాలి.")); continue; }
      const preview = URL.createObjectURL(file);
      urls.current.add(preview);
      next.push({ file, preview });
    }
    setFiles(next);
  };

  const removeFile = (i) => {
    URL.revokeObjectURL(files[i].preview);
    setFiles(files.filter((_, idx) => idx !== i));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (Object.values(form).some((v) => !String(v).trim())) {
      return setError(t("Please fill all required fields.", "దయచేసి అన్ని అవసరమైన వివరాలు నమోదు చేయండి."));
    }
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, String(v).trim()));
      files.forEach((f) => body.append("attachments", f.file));
      const res = await api.post("/complaints", body);
      onCreated(res.data.complaint, res.data.message);
    } catch (err) {
      setError(errMsg(err, t("Unable to submit complaint.", "ఫిర్యాదు సమర్పించలేకపోయాము.")));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title={t("Register a new complaint", "కొత్త ఫిర్యాదు నమోదు")}>
      <form onSubmit={submit} className="form-grid">
        <div className="span-2"><Alert onClose={() => setError("")}>{error}</Alert></div>
        <Field label={t("Category", "విభాగం")}>
          <select name="category" value={form.category} onChange={set} required>
            <option value="">{t("Select category", "విభాగాన్ని ఎంచుకోండి")}</option>
            {Object.keys(CATEGORY).map((k) => <option key={k} value={k}>{pick(CATEGORY, k, language)}</option>)}
          </select>
        </Field>
        <Field label={t("Mobile number", "మొబైల్ నంబర్")}><input name="phone" value={form.phone} onChange={set} inputMode="tel" required /></Field>
        <Field label={t("Village", "గ్రామం")}><input name="village" value={form.village} onChange={set} required /></Field>
        <Field label={t("Panchayat", "పంచాయతీ")}><input name="panchayat" value={form.panchayat} onChange={set} required /></Field>
        <Field label={t("Ward number", "వార్డు నంబర్")}><input name="wardNumber" value={form.wardNumber} onChange={set} required /></Field>
        <Field label={t("Exact location / landmark", "ఖచ్చితమైన ప్రదేశం / గుర్తు")}><input name="location" value={form.location} onChange={set} required /></Field>
        <div className="span-2">
          <Field label={t("Describe the problem", "సమస్యను వివరించండి")}>
            <textarea name="description" rows={4} value={form.description} onChange={set} required />
          </Field>
        </div>
        <div className="span-2">
          <span className="field-title">{t("Photos or videos (optional, up to 5)", "ఫోటోలు లేదా వీడియోలు (ఐచ్ఛికం, 5 వరకు)")}</span>
          <div className="upload">
            {files.map((f, i) => (
              <div className="thumb" key={f.preview}>
                {f.file.type.startsWith("video/") ? <video src={f.preview} muted /> : <img src={f.preview} alt="" />}
                <button type="button" onClick={() => removeFile(i)} aria-label="Remove"><X size={14} /></button>
              </div>
            ))}
            {files.length < MAX_FILES && (
              <label className="upload-add">
                <ImagePlus size={22} />
                <span>{t("Add", "జోడించు")}</span>
                <input type="file" accept={TYPES.join(",")} multiple onChange={addFiles} hidden />
              </label>
            )}
          </div>
        </div>
        <button className="btn btn-primary btn-lg span-2" disabled={busy}>
          {busy ? <Loader2 className="spin" size={18} /> : <Send size={18} />} {t("Submit complaint", "ఫిర్యాదు సమర్పించండి")}
        </button>
      </form>
    </Card>
  );
}

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [view, setView] = useState("overview");
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState(null);
  const [trackId, setTrackId] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("ALL");

  const load = useCallback(async () => {
    try {
      const res = await api.get("/complaints/mine");
      setComplaints(res.data.complaints || []);
      setError("");
    } catch (err) {
      setError(errMsg(err, t("Unable to load your complaints.", "మీ ఫిర్యాదులను లోడ్ చేయలేకపోయాము.")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { load(); }, [load]);

  // Keep the open modal in sync after reload
  useEffect(() => {
    if (selected) setSelected(complaints.find((c) => c._id === selected._id) || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complaints]);

  const open = complaints.filter((c) => !["RESOLVED", "REJECTED"].includes(c.status));
  const resolved = complaints.filter((c) => c.status === "RESOLVED");
  const awaitingFeedback = resolved.filter((c) => !c.feedback?.rating);
  const closed = complaints.filter((c) => ["RESOLVED", "REJECTED"].includes(c.status));

  const filtered = useMemo(() => complaints.filter((c) => {
    const text = `${c.complaintId} ${c.category} ${c.description}`.toLowerCase();
    if (q && !text.includes(q.trim().toLowerCase())) return false;
    if (filter === "OPEN") return !["RESOLVED", "REJECTED"].includes(c.status);
    if (filter === "RESOLVED") return c.status === "RESOLVED";
    if (filter === "REJECTED") return c.status === "REJECTED";
    return true;
  }), [complaints, q, filter]);

  const nav = [
    { id: "overview", label: t("Dashboard", "డ్యాష్‌బోర్డ్"), icon: LayoutDashboard },
    { id: "new", label: t("Register Complaint", "ఫిర్యాదు నమోదు"), icon: FilePlus2 },
    { id: "complaints", label: t("My Complaints", "నా ఫిర్యాదులు"), icon: ListChecks },
    { id: "tracking", label: t("Track Complaint", "ఫిర్యాదు ట్రాకింగ్"), icon: RouteIcon },
    { id: "history", label: t("History", "చరిత్ర"), icon: History },
    { id: "feedback", label: t("Feedback", "అభిప్రాయం"), icon: MessageSquareHeart, badge: awaitingFeedback.length || null },
    { id: "notifications", label: t("Notifications", "నోటిఫికేషన్లు"), icon: Bell },
    { id: "profile", label: t("Profile", "ప్రొఫైల్"), icon: UserIcon },
    { id: "logout", label: t("Logout", "లాగ్ అవుట్"), icon: LogOut }
  ];

  const trackTarget = complaints.find((c) => c._id === trackId) || complaints[0];

  const detail = selected && (
    <Modal title={t("Complaint details", "ఫిర్యాదు వివరాలు")} onClose={() => setSelected(null)} wide>
      <StageTracker status={selected.status} />
      <ComplaintInfo complaint={selected} />
      {selected.status === "RESOLVED" && !selected.feedback?.rating && (
        <FeedbackForm complaint={selected} onSaved={() => { setNotice(t("Thank you for your feedback.", "మీ అభిప్రాయానికి ధన్యవాదాలు.")); load(); }} />
      )}
    </Modal>
  );

  const list = (items, empty) => (
    loading ? <SkeletonRows /> :
    items.length === 0 ? <EmptyState icon={FileText} title={empty} text={t("Register a complaint to get started.", "ప్రారంభించడానికి ఫిర్యాదు నమోదు చేయండి.")} /> :
    <div className="c-grid">{items.map((c) => <ComplaintCard key={c._id} c={c} onView={setSelected} />)}</div>
  );

  return (
    <Shell
      nav={nav}
      active={view}
      onNavigate={setView}
      accent="citizen"
      crumbs={[t("Citizen", "పౌరుడు"), nav.find((n) => n.id === view)?.label]}
      search={view === "complaints" ? q : undefined}
      onSearch={view === "complaints" ? setQ : undefined}
    >
      <Alert onClose={() => setError("")}>{error}</Alert>
      <Alert tone="success" onClose={() => setNotice("")}>{notice}</Alert>

      {view === "overview" && (
        <>
          <section className="welcome">
            <VillageIllustration className="welcome-art" />
            <div className="welcome-copy">
              <h1>{t("Welcome", "స్వాగతం")}, {user.fullName.split(" ")[0]}!</h1>
              <p>{t("Together for a better village.", "మెరుగైన గ్రామం కోసం కలిసి.")}</p>
              <button type="button" className="btn btn-gold" onClick={() => setView("new")}><FilePlus2 size={16} /> {t("Register New Complaint", "కొత్త ఫిర్యాదు నమోదు")}</button>
            </div>
          </section>
          <div className="stat-grid">
            <StatCard icon={FileText} label={t("Total complaints", "మొత్తం ఫిర్యాదులు")} value={complaints.length} tone="green" />
            <StatCard icon={Hourglass} label={t("In process", "ప్రక్రియలో")} value={open.length} tone="amber" onClick={() => { setFilter("OPEN"); setView("complaints"); }} />
            <StatCard icon={CheckCircle2} label={t("Resolved", "పరిష్కరించినవి")} value={resolved.length} tone="blue" onClick={() => { setFilter("RESOLVED"); setView("complaints"); }} />
            <StatCard icon={MessageSquareHeart} label={t("Awaiting your feedback", "మీ అభిప్రాయం కోసం")} value={awaitingFeedback.length} tone="brown" onClick={() => setView("feedback")} />
          </div>
          <Card title={t("Recent complaints", "ఇటీవలి ఫిర్యాదులు")} action={<button type="button" className="link-btn" onClick={() => { setFilter("ALL"); setView("complaints"); }}>{t("View all", "అన్నీ చూడండి")} →</button>}>
            {list(complaints.slice(0, 3), t("No complaints yet", "ఇంకా ఫిర్యాదులు లేవు"))}
          </Card>
        </>
      )}

      {view === "new" && (
        <NewComplaint
          user={user}
          onCreated={(complaint, message) => {
            setNotice(`${message || t("Complaint submitted.", "ఫిర్యాదు సమర్పించబడింది.")} ${t("Complaint ID", "ఫిర్యాదు ఐడీ")}: ${complaint.complaintId}`);
            load();
            setView("complaints");
          }}
        />
      )}

      {view === "complaints" && (
        <>
          <div className="toolbar">
            <div className="chips">
              {[["ALL", t("All", "అన్నీ")], ["OPEN", t("In process", "ప్రక్రియలో")], ["RESOLVED", t("Resolved", "పరిష్కరించినవి")], ["REJECTED", t("Rejected", "తిరస్కరించినవి")]].map(([k, label]) => (
                <button type="button" key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{label}</button>
              ))}
            </div>
          </div>
          {list(filtered, t("No complaints match", "సరిపోలే ఫిర్యాదులు లేవు"))}
        </>
      )}

      {view === "tracking" && (
        loading ? <SkeletonRows /> :
        !trackTarget ? <EmptyState icon={RouteIcon} title={t("Nothing to track yet", "ట్రాక్ చేయడానికి ఏమీ లేదు")} /> :
        <div className="track-layout">
          <Card title={t("Select complaint", "ఫిర్యాదును ఎంచుకోండి")} className="track-list">
            {complaints.map((c) => (
              <button type="button" key={c._id} className={`track-item ${trackTarget._id === c._id ? "on" : ""}`} onClick={() => setTrackId(c._id)}>
                <b>{c.complaintId}</b>
                <span>{pick(CATEGORY, c.category, language)}</span>
                <StatusBadge status={c.status} />
              </button>
            ))}
          </Card>
          <Card title={`${trackTarget.complaintId} · ${t("Status timeline", "స్థితి టైమ్‌లైన్")}`}>
            <StageTracker status={trackTarget.status} />
            <p className="muted"><Clock3 size={14} /> {t("Currently with", "ప్రస్తుతం")}: <b>{responsibleLabel(trackTarget, language)}</b></p>
            <Timeline complaint={trackTarget} />
          </Card>
        </div>
      )}

      {view === "history" && (
        <Card title={t("Complaint history", "ఫిర్యాదుల చరిత్ర")}>
          {closed.length === 0 ? <EmptyState title={t("No closed complaints yet", "ముగిసిన ఫిర్యాదులు ఇంకా లేవు")} /> : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>{t("ID", "ఐడీ")}</th><th>{t("Category", "విభాగం")}</th><th>{t("Submitted", "సమర్పించినది")}</th><th>{t("Closed", "ముగిసినది")}</th><th>{t("Status", "స్థితి")}</th><th /></tr></thead>
                <tbody>
                  {closed.map((c) => (
                    <tr key={c._id}>
                      <td data-label={t("ID", "ఐడీ")}><b>{c.complaintId}</b></td>
                      <td data-label={t("Category", "విభాగం")}>{pick(CATEGORY, c.category, language)}</td>
                      <td data-label={t("Submitted", "సమర్పించినది")}>{formatDate(c.createdAt, language)}</td>
                      <td data-label={t("Closed", "ముగిసినది")}>{formatDate(c.resolvedAt || c.updatedAt, language)}</td>
                      <td data-label={t("Status", "స్థితి")}><StatusBadge status={c.status} /></td>
                      <td className="actions"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelected(c)}><Eye size={14} /> {t("View", "చూడండి")}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {view === "feedback" && (
        <Card title={t("Share your feedback", "మీ అభిప్రాయం తెలపండి")}>
          {awaitingFeedback.length === 0
            ? <EmptyState icon={MessageSquareHeart} title={t("No feedback pending", "అభిప్రాయం ఏదీ పెండింగ్‌లో లేదు")} text={t("Resolved complaints will appear here for rating.", "పరిష్కరించిన ఫిర్యాదులు రేటింగ్ కోసం ఇక్కడ కనిపిస్తాయి.")} />
            : awaitingFeedback.map((c) => (
              <div className="feedback-item" key={c._id}>
                <div><b>{c.complaintId}</b> · {pick(CATEGORY, c.category, language)}<p className="muted">{c.resolutionRemarks}</p></div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setSelected(c)}>{t("Rate now", "ఇప్పుడే రేటింగ్ ఇవ్వండి")}</button>
              </div>
            ))}
        </Card>
      )}

      {view === "notifications" && <NotificationsView />}
      {view === "profile" && <ProfileView />}
      {detail}
    </Shell>
  );
}
