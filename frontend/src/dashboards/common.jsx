import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Send, XCircle, Wrench, CheckCircle2, Clock3, AlertTriangle, Mail, Phone, MapPin, Bell } from "lucide-react";
import api from "../api";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import {
  Alert, Card, EmptyState, Field, Modal, StatusBadge, Timeline, Stars, responsibleLabel, SkeletonRows
} from "../components/ui";
import { CATEGORY, DEPARTMENT, ROLE, NOTIFICATION, pick, formatDate, isOverdue } from "../i18n/labels";

export const errMsg = (err, fallback) => err?.response?.data?.message || fallback;

// ---------- data hook for Ward / Panchayat / Department dashboards ----------
export function useOfficialData() {
  const { t } = useLanguage();
  const [inbox, setInbox] = useState([]);
  const [handled, setHandled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([api.get("/complaints/inbox"), api.get("/complaints/history")]);
      setInbox(a.data.complaints || []);
      setHandled(b.data.complaints || []);
      setError("");
    } catch (err) {
      setError(errMsg(err, t("Unable to load complaints.", "ఫిర్యాదులను లోడ్ చేయలేకపోయాము.")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { load(); }, [load]);

  // Everything this official has ever held, de-duplicated
  const all = useMemo(() => {
    const map = new Map();
    [...handled, ...inbox].forEach((c) => map.set(c._id, c));
    return [...map.values()].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, [inbox, handled]);

  return { inbox, handled, all, loading, error, setError, reload: load };
}

export function matchesQuery(c, q) {
  if (!q) return true;
  const hay = `${c.complaintId} ${c.category} ${c.village} ${c.panchayat} ${c.name} ${c.location} ${c.description}`.toLowerCase();
  return hay.includes(q.trim().toLowerCase());
}

export function DueBadge({ complaint }) {
  const { t, language } = useLanguage();
  if (!complaint.deadlineAt || ["RESOLVED", "REJECTED"].includes(complaint.status)) return null;
  const over = isOverdue(complaint);
  return (
    <span className={`due ${over ? "over" : ""}`} title={t("Action due by", "చర్య గడువు")}>
      {over ? <AlertTriangle size={13} /> : <Clock3 size={13} />}
      {over ? t("Overdue", "గడువు దాటింది") : t("Due", "గడువు")} {formatDate(complaint.deadlineAt, language)}
    </span>
  );
}

// ---------- compact table of complaints ----------
export function ComplaintTable({ rows, onView, showCitizen = false, showAuthority = true, empty }) {
  const { t, language } = useLanguage();
  if (!rows.length) {
    return <EmptyState title={empty || t("No complaints found", "ఫిర్యాదులు లేవు")} text={t("Complaints will appear here.", "ఫిర్యాదులు ఇక్కడ కనిపిస్తాయి.")} />;
  }
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>{t("ID", "ఐడీ")}</th>
            <th>{t("Category", "విభాగం")}</th>
            {showCitizen && <th>{t("Citizen", "పౌరుడు")}</th>}
            <th>{t("Village / Ward", "గ్రామం / వార్డు")}</th>
            {showAuthority && <th>{t("With", "ప్రస్తుతం")}</th>}
            <th>{t("Status", "స్థితి")}</th>
            <th>{t("Date", "తేదీ")}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c._id}>
              <td data-label={t("ID", "ఐడీ")}><b>{c.complaintId}</b></td>
              <td data-label={t("Category", "విభాగం")}>{pick(CATEGORY, c.category, language)}</td>
              {showCitizen && <td data-label={t("Citizen", "పౌరుడు")}>{c.citizen?.fullName || c.name}</td>}
              <td data-label={t("Village / Ward", "గ్రామం / వార్డు")}>{c.village} · {c.wardNumber}</td>
              {showAuthority && <td data-label={t("With", "ప్రస్తుతం")}>{responsibleLabel(c, language)}</td>}
              <td data-label={t("Status", "స్థితి")}><StatusBadge status={c.status} /> {isOverdue(c) && <span className="pill-over">{t("Overdue", "గడువు దాటింది")}</span>}</td>
              <td data-label={t("Date", "తేదీ")}>{formatDate(c.createdAt, language)}</td>
              <td className="actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onView(c)}><Eye size={14} /> {t("View", "చూడండి")}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------- complaint details (read-only block) ----------
export function ComplaintInfo({ complaint: c }) {
  const { t, language } = useLanguage();
  return (
    <div className="detail">
      <div className="detail-head">
        <div>
          <h4>{c.complaintId}</h4>
          <span className="muted">{pick(CATEGORY, c.category, language)} · {formatDate(c.createdAt, language, true)}</span>
        </div>
        <StatusBadge status={c.status} />
      </div>
      <dl className="detail-grid">
        <div><dt>{t("Citizen", "పౌరుడు")}</dt><dd>{c.citizen?.fullName || c.name}</dd></div>
        <div><dt><Phone size={12} /> {t("Phone", "ఫోన్")}</dt><dd>{c.phone}</dd></div>
        <div><dt><MapPin size={12} /> {t("Location", "ప్రదేశం")}</dt><dd>{c.location}, {c.village}, {c.panchayat} ({t("Ward", "వార్డు")} {c.wardNumber})</dd></div>
        <div><dt>{t("Responsible now", "ప్రస్తుత బాధ్యులు")}</dt><dd>{responsibleLabel(c, language)}</dd></div>
        {c.department ? <div><dt>{t("Department", "శాఖ")}</dt><dd>{pick(DEPARTMENT, c.department, language)}</dd></div> : null}
        {c.deadlineAt ? <div><dt>{t("Action due by", "చర్య గడువు")}</dt><dd>{formatDate(c.deadlineAt, language)}</dd></div> : null}
        {c.escalationLevel > 0 ? <div><dt>{t("Escalations", "ఎస్కలేషన్లు")}</dt><dd>{c.escalationLevel}</dd></div> : null}
      </dl>
      <p className="detail-desc">{c.description}</p>

      {c.attachments?.length > 0 && (
        <div className="attach-grid">
          {c.attachments.map((a) => (
            <a key={a._id || a.publicId} href={a.url} target="_blank" rel="noreferrer" className="attach">
              {a.resourceType === "video" ? <video src={a.url} muted /> : <img src={a.url} alt={a.originalName || "attachment"} loading="lazy" />}
            </a>
          ))}
        </div>
      )}

      {c.resolutionRemarks ? (
        <div className="resolution">
          <CheckCircle2 size={16} />
          <div>
            <strong>{t("Resolution", "పరిష్కారం")}</strong>
            <p>{c.resolutionRemarks}</p>
            {c.resolutionEvidence ? <small>{t("Evidence:", "ఆధారం:")} {c.resolutionEvidence}</small> : null}
          </div>
        </div>
      ) : null}

      {c.feedback?.rating ? (
        <div className="resolution feedback">
          <Stars value={c.feedback.rating} size={16} />
          {c.feedback.comment ? <p>{c.feedback.comment}</p> : null}
        </div>
      ) : null}

      <h5 className="detail-sub">{t("Complaint history", "ఫిర్యాదు చరిత్ర")}</h5>
      <Timeline complaint={c} />
    </div>
  );
}

// ---------- action panel for officials ----------
export function ActionPanel({ complaint: c, onDone, allowReject = false }) {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [targets, setTargets] = useState(null);
  const [targetUserId, setTarget] = useState("");
  const [remarks, setRemarks] = useState("");
  const [evidence, setEvidence] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const mine = String(c.assignedTo?._id || c.assignedTo) === String(user.id);
  const closed = ["RESOLVED", "REJECTED"].includes(c.status);
  const canForward = ["WARD_MEMBER", "PANCHAYAT_SECRETARY", "SARPANCH"].includes(user.role);
  const isDept = user.role === "DEPARTMENT_OFFICER";

  useEffect(() => {
    if (!mine || closed || !canForward) return;
    api.get(`/complaints/${c._id}/forward-targets`)
      .then((r) => setTargets(r.data.users || []))
      .catch((err) => setError(errMsg(err, t("Unable to load officers.", "అధికారులను లోడ్ చేయలేకపోయాము."))));
  }, [c._id, mine, closed, canForward, t]);

  if (!mine || closed) return null;

  const run = async (fn, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError("");
    try {
      await fn();
      onDone();
    } catch (err) {
      setError(errMsg(err, t("Action failed. Please try again.", "చర్య విఫలమైంది. మళ్లీ ప్రయత్నించండి.")));
    } finally {
      setBusy(false);
    }
  };

  const needRemarks = () => {
    if (remarks.trim()) return true;
    setError(t("Please enter remarks.", "దయచేసి వ్యాఖ్యలు నమోదు చేయండి."));
    return false;
  };

  const forwardLabel = user.role === "WARD_MEMBER"
    ? t("Verify & forward to Panchayat", "ధృవీకరించి పంచాయతీకి పంపండి")
    : t("Assign department officer", "శాఖ అధికారికి కేటాయించండి");

  return (
    <div className="action-panel">
      <h5>{t("Take action", "చర్య తీసుకోండి")}</h5>
      <Alert>{error}</Alert>

      {canForward && (
        <Field label={user.role === "WARD_MEMBER" ? t("Panchayat Secretary / Sarpanch", "పంచాయతీ కార్యదర్శి / సర్పంచ్") : t("Department officer", "శాఖ అధికారి")}>
          <select value={targetUserId} onChange={(e) => setTarget(e.target.value)}>
            <option value="">{targets === null ? t("Loading…", "లోడ్ అవుతోంది…") : t("Select", "ఎంచుకోండి")}</option>
            {(targets || []).map((u) => (
              <option key={u._id} value={u._id}>
                {u.fullName} — {pick(ROLE, u.role, language)}{u.department ? ` · ${pick(DEPARTMENT, u.department, language)}` : ""}
              </option>
            ))}
          </select>
          {targets && targets.length === 0 && (
            <small className="warn-text">{t("No approved officer is available for this step yet.", "ఈ దశకు ఆమోదిత అధికారి ఇంకా అందుబాటులో లేరు.")}</small>
          )}
        </Field>
      )}

      <Field label={isDept ? t("Work remarks / resolution notes", "పని వ్యాఖ్యలు / పరిష్కార గమనికలు") : t("Remarks", "వ్యాఖ్యలు")}>
        <textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
      </Field>

      {isDept && (
        <Field label={t("Supporting evidence (description or link, optional)", "సహాయక ఆధారం (వివరణ లేదా లింక్, ఐచ్ఛికం)")}>
          <input value={evidence} onChange={(e) => setEvidence(e.target.value)} />
        </Field>
      )}

      <div className="btn-row">
        {canForward && (
          <button type="button" className="btn btn-primary" disabled={busy || !targetUserId} onClick={() => {
            if (!needRemarks()) return;
            run(() => api.patch(`/complaints/${c._id}/forward`, { targetUserId, remarks }));
          }}>
            <Send size={16} /> {forwardLabel}
          </button>
        )}
        {canForward && allowReject && (
          <button type="button" className="btn btn-danger" disabled={busy} onClick={() => {
            if (!needRemarks()) return;
            run(() => api.patch(`/complaints/${c._id}/reject`, { remarks }), t("Reject this complaint?", "ఈ ఫిర్యాదును తిరస్కరించాలా?"));
          }}>
            <XCircle size={16} /> {t("Reject", "తిరస్కరించు")}
          </button>
        )}
        {isDept && (
          <>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => {
              if (!needRemarks()) return;
              run(() => api.patch(`/complaints/${c._id}/progress`, { remarks }));
            }}>
              <Wrench size={16} /> {t("Update progress", "పురోగతి నవీకరించు")}
            </button>
            <button type="button" className="btn btn-gold" disabled={busy || c.status !== "IN_PROGRESS"} title={c.status !== "IN_PROGRESS" ? t("Start work first", "ముందు పని ప్రారంభించండి") : ""} onClick={() => {
              if (!needRemarks()) return;
              run(() => api.patch(`/complaints/${c._id}/resolve`, { resolutionRemarks: remarks, resolutionEvidence: evidence }),
                t("Confirm complaint resolution?", "ఫిర్యాదు పరిష్కారాన్ని నిర్ధారిస్తున్నారా?"));
            }}>
              <CheckCircle2 size={16} /> {t("Mark resolved", "పరిష్కరించినట్లు గుర్తించు")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function ComplaintModal({ complaint, onClose, onDone, allowReject, children }) {
  const { t } = useLanguage();
  if (!complaint) return null;
  return (
    <Modal title={t("Complaint details", "ఫిర్యాదు వివరాలు")} onClose={onClose} wide>
      <ComplaintInfo complaint={complaint} />
      {children}
      <ActionPanel complaint={complaint} allowReject={allowReject} onDone={() => { onDone(); onClose(); }} />
    </Modal>
  );
}

// ---------- profile ----------
export function ProfileView() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const rows = [
    [t("Full name", "పూర్తి పేరు"), user.fullName],
    [t("Role", "పాత్ర"), pick(ROLE, user.role, language)],
    [<><Mail size={12} /> {t("Email", "ఈమెయిల్")}</>, user.email],
    [<><Phone size={12} /> {t("Mobile", "మొబైల్")}</>, user.mobileNumber],
    [t("Department", "శాఖ"), user.department && pick(DEPARTMENT, user.department, language)],
    [t("Village", "గ్రామం"), user.village],
    [t("Panchayat", "పంచాయతీ"), user.panchayat],
    [t("Ward", "వార్డు"), user.wardNumber],
    [t("District", "జిల్లా"), user.district]
  ].filter(([, v]) => v);
  return (
    <Card title={t("My profile", "నా ప్రొఫైల్")}>
      <dl className="detail-grid profile-grid">
        {rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="muted small">{t("Profile details are managed by the administration. Contact the Super Admin to correct them.", "ప్రొఫైల్ వివరాలను పరిపాలన నిర్వహిస్తుంది. సరిచేయడానికి సూపర్ అడ్మిన్‌ను సంప్రదించండి.")}</p>
    </Card>
  );
}

// ---------- full notifications page ----------
export function NotificationsView() {
  const { t, language } = useLanguage();
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.get("/notifications")
      .then((r) => setItems(r.data.notifications || []))
      .catch((e) => setError(errMsg(e, t("Unable to load notifications.", "నోటిఫికేషన్లు లోడ్ కాలేదు."))));
  }, [t]);
  useEffect(load, [load]);

  const markAll = async () => { try { await api.patch("/notifications/read-all"); load(); } catch { /* ignore */ } };

  return (
    <Card title={t("Notifications", "నోటిఫికేషన్లు")} action={<button type="button" className="btn btn-ghost btn-sm" onClick={markAll}>{t("Mark all read", "అన్నీ చదివినవిగా గుర్తించు")}</button>}>
      <Alert>{error}</Alert>
      {items === null && !error ? <SkeletonRows /> : null}
      {items && items.length === 0 && <EmptyState icon={Bell} title={t("No notifications yet", "ఇంకా నోటిఫికేషన్లు లేవు")} />}
      <ul className="notif-full">
        {(items || []).map((n) => {
          const fn = NOTIFICATION[n.event];
          const text = fn ? fn(n.complaintId)[language === "te" ? 1 : 0] : n.message;
          return (
            <li key={n._id} className={n.read ? "" : "unread"}>
              <span>{text}</span>
              <small>{formatDate(n.createdAt, language, true)}</small>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
