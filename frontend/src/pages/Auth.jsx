import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, LogIn, UserPlus, ShieldCheck, Loader2 } from "lucide-react";
import api from "../api";
import { useAuth, dashboardPath } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { Brand, LanguageSwitch, VillageIllustration } from "../components/Brand";
import { Alert, Field } from "../components/ui";
import { DEPARTMENT, ROLE, pick } from "../i18n/labels";

function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-shell">
      <aside className="auth-art">
        <VillageIllustration className="auth-art-svg" />
        <div className="auth-art-copy">
          <Brand light />
        </div>
      </aside>
      <main className="auth-panel">
        <div className="auth-top">
          <Link to="/" className="link-btn">← {" "}Home</Link>
          <LanguageSwitch />
        </div>
        <div className="auth-card">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
          <div className="auth-footer">{footer}</div>
        </div>
      </main>
    </div>
  );
}

export function Login() {
  const { t } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(form);
      navigate(dashboardPath(user), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || t("Login failed. Please try again.", "లాగిన్ విఫలమైంది. మళ్లీ ప్రయత్నించండి."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title={t("Welcome back", "తిరిగి స్వాగతం")}
      subtitle={t("Login to your Gram Connect account", "మీ గ్రామ్ కనెక్ట్ ఖాతాలోకి లాగిన్ అవ్వండి")}
      footer={
        <>
          <span>{t("New citizen?", "కొత్త పౌరుడా?")} <Link to="/register">{t("Create an account", "ఖాతా సృష్టించండి")}</Link></span>
          <span>{t("Government official?", "ప్రభుత్వ అధికారా?")} <Link to="/register?official=1">{t("Request an account", "ఖాతా కోసం అభ్యర్థించండి")}</Link></span>
        </>
      }
    >
      <form onSubmit={submit} className="form-grid one">
        <Alert>{error}</Alert>
        <Field label={t("Email", "ఈమెయిల్")}>
          <input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label={t("Password", "పాస్‌వర్డ్")}>
          <div className="pw">
            <input type={show ? "text" : "password"} autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label="Toggle password">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
        </Field>
        <button className="btn btn-primary btn-lg" disabled={busy}>
          {busy ? <Loader2 className="spin" size={18} /> : <LogIn size={18} />} {t("Login", "లాగిన్")}
        </button>
      </form>
    </AuthLayout>
  );
}

const OFFICIAL_ROLES = ["WARD_MEMBER", "PANCHAYAT_SECRETARY", "SARPANCH", "DEPARTMENT_OFFICER"];

export function Register() {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [official, setOfficial] = useState(params.get("official") === "1");
  const [form, setForm] = useState({
    fullName: "", email: "", mobileNumber: "", password: "", role: "CITIZEN",
    department: "", village: "", mandal: "", panchayat: "", wardNumber: "", district: ""
  });
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  const role = official ? (form.role === "CITIZEN" ? "WARD_MEMBER" : form.role) : "CITIZEN";
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const isWard = role === "WARD_MEMBER";
  const isPanchayat = ["PANCHAYAT_SECRETARY", "SARPANCH"].includes(role);
  const isDept = role === "DEPARTMENT_OFFICER";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");
    setBusy(true);
    try {
      const res = await api.post("/auth/register", { ...form, role });
      setOk(res.data.message || t("Registration successful", "నమోదు విజయవంతమైంది"));
      setTimeout(() => navigate("/login"), 2200);
    } catch (err) {
      setError(err.response?.data?.message || t("Registration failed", "నమోదు విఫలమైంది"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title={official ? t("Official account request", "అధికారిక ఖాతా అభ్యర్థన") : t("Create citizen account", "పౌర ఖాతా సృష్టించండి")}
      subtitle={official
        ? t("Official accounts are activated only after Super Admin approval.", "అధికారిక ఖాతాలు సూపర్ అడ్మిన్ ఆమోదం తర్వాత మాత్రమే యాక్టివ్ అవుతాయి.")
        : t("Register to raise and track complaints in your village.", "మీ గ్రామంలో ఫిర్యాదులు నమోదు చేసి ట్రాక్ చేయడానికి నమోదు అవ్వండి.")}
      footer={
        <>
          <span>{t("Already registered?", "ఇప్పటికే నమోదయ్యారా?")} <Link to="/login">{t("Login", "లాగిన్")}</Link></span>
          <button type="button" className="link-btn" onClick={() => setOfficial(!official)}>
            <ShieldCheck size={14} /> {official ? t("Register as Citizen instead", "బదులుగా పౌరుడిగా నమోదు") : t("I am a government official", "నేను ప్రభుత్వ అధికారిని")}
          </button>
        </>
      }
    >
      <form onSubmit={submit} className="form-grid">
        <div className="span-2"><Alert>{error}</Alert><Alert tone="success">{ok}</Alert></div>

        {official && (
          <Field label={t("Role", "పాత్ర")}>
            <select name="role" value={role} onChange={set}>
              {OFFICIAL_ROLES.map((r) => <option key={r} value={r}>{pick(ROLE, r, language)}</option>)}
            </select>
          </Field>
        )}
        <Field label={t("Full name", "పూర్తి పేరు")}><input name="fullName" value={form.fullName} onChange={set} required /></Field>
        <Field label={t("Email", "ఈమెయిల్")}><input name="email" type="email" value={form.email} onChange={set} required /></Field>
        <Field label={t("Mobile number", "మొబైల్ నంబర్")}><input name="mobileNumber" inputMode="tel" value={form.mobileNumber} onChange={set} /></Field>
        <Field label={t("Password (min 8 characters)", "పాస్‌వర్డ్ (కనీసం 8 అక్షరాలు)")}>
          <input name="password" type="password" minLength={8} value={form.password} onChange={set} required autoComplete="new-password" />
        </Field>

        {official && isDept && (
          <Field label={t("Department", "శాఖ")}>
            <select name="department" value={form.department} onChange={set} required>
              <option value="">{t("Select department", "శాఖను ఎంచుకోండి")}</option>
              {Object.keys(DEPARTMENT).map((d) => <option key={d} value={d}>{pick(DEPARTMENT, d, language)}</option>)}
            </select>
          </Field>
        )}
        {official && (isWard || isPanchayat) && (
          <>
            <Field label={t("Village", "గ్రామం")}><input name="village" value={form.village} onChange={set} required /></Field>
            <Field label={t("Panchayat", "పంచాయతీ")}><input name="panchayat" value={form.panchayat} onChange={set} required /></Field>
            {isWard && <Field label={t("Ward number", "వార్డు నంబర్")}><input name="wardNumber" value={form.wardNumber} onChange={set} required /></Field>}
            <Field label={t("Mandal", "మండలం")}><input name="mandal" value={form.mandal} onChange={set} /></Field>
            <Field label={t("District", "జిల్లా")}><input name="district" value={form.district} onChange={set} /></Field>
          </>
        )}

        <button className="btn btn-primary btn-lg span-2" disabled={busy}>
          {busy ? <Loader2 className="spin" size={18} /> : <UserPlus size={18} />}
          {official ? t("Submit for approval", "ఆమోదం కోసం సమర్పించండి") : t("Create account", "ఖాతా సృష్టించండి")}
        </button>
      </form>
    </AuthLayout>
  );
}
