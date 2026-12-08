import React, { useEffect } from "react";
import { X, Inbox, Loader2, Star, CheckCircle2, AlertCircle } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { STATUS, pick, formatDate, ACTION, ROLE } from "../i18n/labels";

export function StatusBadge({ status }) {
  const { language } = useLanguage();
  const entry = STATUS[status];
  const tone = entry ? entry[2] : "info";
  return <span className={`badge badge-${tone}`}>{pick(STATUS, status, language)}</span>;
}

export function StatCard({ icon: Icon, label, value, tone = "green", hint, onClick }) {
  return (
    <button type="button" className={`stat-card tone-${tone}`} onClick={onClick} disabled={!onClick}>
      <span className="stat-icon">{Icon ? <Icon size={20} /> : null}</span>
      <span className="stat-body">
        <span className="stat-value">{value}</span>
        <span className="stat-label">{label}</span>
        {hint ? <span className="stat-hint">{hint}</span> : null}
      </span>
    </button>
  );
}

export function Card({ title, action, children, className = "" }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="card-head">
          <h3>{title}</h3>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ title, text, icon: Icon = Inbox }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon size={26} /></div>
      <strong>{title}</strong>
      {text ? <p>{text}</p> : null}
    </div>
  );
}

export function Loading({ label }) {
  const { t } = useLanguage();
  return (
    <div className="loading-box" role="status">
      <Loader2 className="spin" size={22} />
      <span>{label || t("Loading…", "లోడ్ అవుతోంది…")}</span>
    </div>
  );
}

export function SkeletonRows({ rows = 4 }) {
  return (
    <div className="skeleton-list" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton" />)}
    </div>
  );
}

export function Alert({ tone = "danger", children, onClose }) {
  if (!children) return null;
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div className={`alert alert-${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <Icon size={18} />
      <span>{children}</span>
      {onClose ? <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button> : null}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? "modal-wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

export function Stars({ value = 0, onChange, size = 22 }) {
  return (
    <div className="stars" role={onChange ? "radiogroup" : "img"} aria-label={`${value}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? "on" : ""}
          onClick={() => onChange && onChange(n)}
          disabled={!onChange}
          aria-label={`${n}`}
        >
          <Star size={size} fill={n <= value ? "currentColor" : "none"} />
        </button>
      ))}
    </div>
  );
}

// Who is responsible right now
export function responsibleLabel(c, language) {
  if (["RESOLVED", "REJECTED"].includes(c.status)) {
    return language === "te" ? "ముగిసింది" : "Closed";
  }
  const role = pick(ROLE, c.assignedRole, language);
  const name = c.assignedTo?.fullName;
  return name ? `${name} (${role})` : role;
}

// Complaint history timeline, shows every forwarding action
export function Timeline({ complaint }) {
  const { language, t } = useLanguage();
  const history = complaint.history || [];

  const who = (user, role) => {
    const r = role ? pick(ROLE, role, language) : "";
    return user?.fullName ? `${user.fullName}${r ? ` · ${r}` : ""}` : r;
  };

  if (!history.length) {
    return <p className="muted">{t("No history yet.", "చరిత్ర ఇంకా లేదు.")}</p>;
  }

  return (
    <ol className="timeline">
      {history.map((h, i) => {
        const last = i === history.length - 1;
        const done = ["COMPLAINT_RESOLVED", "FEEDBACK_SUBMITTED"].includes(h.action);
        const bad = ["COMPLAINT_REJECTED", "AUTO_ESCALATED", "ESCALATION_FAILED"].includes(h.action);
        return (
          <li key={h._id || i} className={`${last ? "current" : ""} ${done ? "done" : ""} ${bad ? "alert" : ""}`}>
            <span className="tl-dot" />
            <div className="tl-body">
              <strong>{pick(ACTION, h.action, language)}</strong>
              <span className="tl-meta">{formatDate(h.changedAt, language, true)}</span>
              {(h.fromRole || h.toRole) && h.action !== "COMPLAINT_SUBMITTED" && h.action !== "FEEDBACK_SUBMITTED" ? (
                <span className="tl-route">
                  {who(h.fromUser, h.fromRole) || "—"} → {who(h.toUser, h.toRole) || "—"}
                </span>
              ) : null}
              {h.remarks ? <p>{h.remarks}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// Compact 5-step progress for citizens
const STAGES = [
  { key: "ward", en: "Ward Member", te: "వార్డు సభ్యుడు" },
  { key: "panchayat", en: "Panchayat", te: "పంచాయతీ" },
  { key: "dept", en: "Department", te: "శాఖ" },
  { key: "work", en: "Work", te: "పని" },
  { key: "done", en: "Resolved", te: "పరిష్కారం" }
];

export function stageIndex(status) {
  switch (status) {
    case "SUBMITTED":
    case "PENDING_WARD_REVIEW": return 0;
    case "FORWARDED_TO_PANCHAYAT":
    case "PENDING_PANCHAYAT_REVIEW": return 1;
    case "FORWARDED_TO_OFFICIAL":
    case "DEPARTMENT_ASSIGNED": return 2;
    case "IN_PROGRESS":
    case "PENDING_VERIFICATION": return 3;
    case "RESOLVED": return 4;
    default: return -1;
  }
}

export function StageTracker({ status }) {
  const { language } = useLanguage();
  const idx = stageIndex(status);
  return (
    <ol className="stages">
      {STAGES.map((s, i) => (
        <li key={s.key} className={i < idx || (i === idx && status === "RESOLVED") ? "done" : i === idx ? "active" : ""}>
          <span className="stage-dot">{i + 1}</span>
          <span className="stage-label">{language === "te" ? s.te : s.en}</span>
        </li>
      ))}
    </ol>
  );
}

export { formatDate };
