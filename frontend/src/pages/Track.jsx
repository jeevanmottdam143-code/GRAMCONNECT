import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Loader2 } from "lucide-react";
import api from "../api";
import { useLanguage } from "../context/LanguageContext";
import { Brand, LanguageSwitch } from "../components/Brand";
import { Alert, StatusBadge, StageTracker } from "../components/ui";
import { ACTION, CATEGORY, ROLE, pick, formatDate } from "../i18n/labels";

export default function Track() {
  const { t, language } = useLanguage();
  const [id, setId] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setData(null);
    setBusy(true);
    try {
      const res = await api.get(`/complaints/track/${encodeURIComponent(id.trim())}`);
      setData(res.data.complaint);
    } catch (err) {
      setError(err.response?.data?.message || t("Unable to track this complaint.", "ఈ ఫిర్యాదును ట్రాక్ చేయలేకపోయాము."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="track-page">
      <header className="site-header">
        <div className="container header-row">
          <Brand />
          <div className="header-actions">
            <LanguageSwitch />
            <Link to="/login" className="btn btn-outline">{t("Login", "లాగిన్")}</Link>
          </div>
        </div>
      </header>
      <main className="container track-main">
        <h1>{t("Track your complaint", "మీ ఫిర్యాదును ట్రాక్ చేయండి")}</h1>
        <p className="muted">{t("Enter your complaint ID (for example GC12345678). No login is needed.", "మీ ఫిర్యాదు ఐడీ నమోదు చేయండి (ఉదా. GC12345678). లాగిన్ అవసరం లేదు.")}</p>
        <form className="track-form" onSubmit={submit}>
          <input value={id} onChange={(e) => setId(e.target.value)} placeholder="GC12345678" required aria-label="Complaint ID" />
          <button className="btn btn-primary" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : <Search size={18} />} {t("Track", "ట్రాక్")}</button>
        </form>
        <Alert>{error}</Alert>
        {data && (
          <section className="card track-result">
            <header className="card-head">
              <div>
                <h3>{data.complaintId}</h3>
                <span className="muted">{pick(CATEGORY, data.category, language)} · {formatDate(data.createdAt, language)}</span>
              </div>
              <StatusBadge status={data.status} />
            </header>
            <StageTracker status={data.status} />
            <p><b>{t("Currently with:", "ప్రస్తుతం:")}</b> {["RESOLVED", "REJECTED"].includes(data.status) ? t("Closed", "ముగిసింది") : pick(ROLE, data.assignedRole, language)}</p>
            <ol className="timeline">
              {data.history.map((h, i) => (
                <li key={i} className={i === data.history.length - 1 ? "current" : ""}>
                  <span className="tl-dot" />
                  <div className="tl-body">
                    <strong>{pick(ACTION, h.action, language)}</strong>
                    <span className="tl-meta">{formatDate(h.changedAt, language, true)}</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </main>
    </div>
  );
}
