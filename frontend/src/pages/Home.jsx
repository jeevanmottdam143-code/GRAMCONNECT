import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, Users, CheckCircle2, Landmark, ClipboardEdit, UserCheck, Building2, Wrench, Star,
  Route, Droplets, Zap, Waves, Trash2, Lightbulb, ShieldCheck, Bell, Languages, Eye, Clock3, Menu, X,
  Gavel, MapPin
} from "lucide-react";
import api from "../api";
import { useAuth, dashboardPath } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { Brand, LanguageSwitch, VillageIllustration } from "../components/Brand";

const fmt = (n) => (typeof n === "number" ? n.toLocaleString("en-IN") : "—");

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api.get("/public/stats").then((r) => setStats(r.data)).catch(() => setStats({}));
  }, []);

  const scrollTo = (id) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const links = [
    ["home", t("Home", "హోమ్")],
    ["about", t("About", "మా గురించి")],
    ["how", t("How It Works", "ఎలా పనిచేస్తుంది")],
    ["services", t("Services", "సేవలు")],
    ["contact", t("Contact", "సంప్రదించండి")]
  ];

  const steps = [
    [ClipboardEdit, t("Register your complaint", "ఫిర్యాదు నమోదు చేయండి"), t("Describe the issue with photos or video.", "సమస్యను ఫోటో లేదా వీడియోతో వివరించండి.")],
    [UserCheck, t("Verified by Ward Member", "వార్డు సభ్యుడు ధృవీకరిస్తారు"), t("Your ward member checks and forwards it.", "మీ వార్డు సభ్యుడు పరిశీలించి ముందుకు పంపుతారు.")],
    [Landmark, t("Reviewed by Panchayat", "పంచాయతీ సమీక్ష"), t("Secretary or Sarpanch picks the right department.", "కార్యదర్శి లేదా సర్పంచ్ సరైన శాఖను ఎంచుకుంటారు.")],
    [Wrench, t("Resolved by Department", "శాఖ పరిష్కారం"), t("The department officer completes the work.", "శాఖ అధికారి పనిని పూర్తి చేస్తారు.")],
    [Star, t("Rate & feedback", "రేటింగ్ & అభిప్రాయం"), t("Confirm the result and rate the service.", "ఫలితాన్ని నిర్ధారించి సేవకు రేటింగ్ ఇవ్వండి.")]
  ];

  const services = [
    [Route, t("Roads", "రోడ్లు"), t("Potholes, damaged village roads", "గుంతలు, దెబ్బతిన్న గ్రామ రోడ్లు")],
    [Droplets, t("Drinking water", "తాగునీరు"), t("Supply, pipeline and tank issues", "సరఫరా, పైప్‌లైన్, ట్యాంక్ సమస్యలు")],
    [Zap, t("Electricity", "విద్యుత్"), t("Outages, poles and wiring", "అంతరాయాలు, స్తంభాలు, వైరింగ్")],
    [Waves, t("Drainage", "డ్రైనేజీ"), t("Blocked or overflowing drains", "మూసుకుపోయిన లేదా పొంగే కాలువలు")],
    [Trash2, t("Sanitation", "పారిశుధ్యం"), t("Garbage and cleanliness", "చెత్త, పరిశుభ్రత")],
    [Lightbulb, t("Street lights", "వీధి దీపాలు"), t("Faulty or missing lights", "పనిచేయని లేదా లేని దీపాలు")]
  ];

  const roles = [
    [Users, t("Citizen", "పౌరుడు"), t("Raise and track complaints, give feedback.", "ఫిర్యాదులు నమోదు, ట్రాక్, అభిప్రాయం.")],
    [UserCheck, t("Ward Member", "వార్డు సభ్యుడు"), t("Verify local complaints and forward them.", "స్థానిక ఫిర్యాదులను ధృవీకరించి పంపడం.")],
    [Landmark, t("Panchayat", "పంచాయతీ"), t("Review, assign departments, monitor deadlines.", "సమీక్ష, శాఖ కేటాయింపు, గడువుల పర్యవేక్షణ.")],
    [Building2, t("Department Officer", "శాఖ అధికారి"), t("Execute work and update progress.", "పని అమలు, పురోగతి నవీకరణ.")],
    [ShieldCheck, t("Super Admin", "సూపర్ అడ్మిన్"), t("Approve officials, set deadlines, see analytics.", "అధికారుల ఆమోదం, గడువులు, విశ్లేషణలు.")]
  ];

  const why = [
    [Eye, t("Full transparency", "పూర్తి పారదర్శకత"), t("See who is responsible at every stage.", "ప్రతి దశలో బాధ్యులు ఎవరో చూడండి.")],
    [Clock3, t("Deadlines & auto-escalation", "గడువులు & ఆటో-ఎస్కలేషన్"), t("Delayed complaints move up automatically.", "ఆలస్యమైన ఫిర్యాదులు స్వయంగా పై అధికారికి వెళ్తాయి.")],
    [Bell, t("Instant notifications", "తక్షణ నోటిఫికేషన్లు"), t("Everyone is informed when status changes.", "స్థితి మారినప్పుడు అందరికీ సమాచారం.")],
    [Languages, t("Telugu and English", "తెలుగు & ఇంగ్లీష్"), t("Use the platform in your own language.", "మీ భాషలో వేదికను ఉపయోగించండి.")]
  ];

  return (
    <div className="home" id="home">
      <header className="site-header">
        <div className="container header-row">
          <Brand />
          <nav className={`site-nav ${open ? "open" : ""}`}>
            {links.map(([id, label]) => (
              <button type="button" key={id} onClick={() => scrollTo(id)}>{label}</button>
            ))}
            <div className="nav-actions-mobile">
              <LanguageSwitch />
            </div>
          </nav>
          <div className="header-actions">
            <LanguageSwitch className="hide-mobile" />
            {user ? (
              <button type="button" className="btn btn-primary" onClick={() => navigate(dashboardPath(user))}>
                {t("My Dashboard", "నా డ్యాష్‌బోర్డ్")}
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">{t("Login", "లాగిన్")}</Link>
                <Link to="/register" className="btn btn-primary hide-mobile">{t("Register as Citizen", "పౌరుడిగా నమోదు")}</Link>
              </>
            )}
            <button type="button" className="icon-btn nav-toggle" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <section className="hero">
        <VillageIllustration className="hero-art" />
        <div className="hero-fade" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><Landmark size={14} /> {t("Digital Gram Panchayat Platform", "డిజిటల్ గ్రామ పంచాయతీ వేదిక")}</span>
            <h1>{t("Connecting Villages. Empowering Citizens.", "గ్రామాలను కలుపుతూ. పౌరులను శక్తివంతం చేస్తూ.")}</h1>
            <p>
              {t(
                "A transparent grievance redressal platform that takes every complaint from the citizen to the right authority, with deadlines, escalation and full tracking.",
                "ప్రతి ఫిర్యాదును పౌరుని నుండి సరైన అధికారికి చేర్చే పారదర్శక వేదిక. గడువులు, ఎస్కలేషన్, పూర్తి ట్రాకింగ్‌తో."
              )}
            </p>
            <div className="hero-cta">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate(user ? dashboardPath(user) : "/register")}>
                {t("Get Started", "ప్రారంభించండి")} <ArrowRight size={18} />
              </button>
              <Link to="/track" className="btn btn-outline btn-lg">{t("Track Complaint", "ఫిర్యాదును ట్రాక్ చేయండి")}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container stats-strip" aria-label="Platform statistics">
        {[
          [Users, stats?.citizens, t("Registered citizens", "నమోదైన పౌరులు")],
          [ClipboardEdit, stats?.complaints, t("Complaints received", "అందిన ఫిర్యాదులు")],
          [CheckCircle2, stats?.resolved, t("Complaints resolved", "పరిష్కరించిన ఫిర్యాదులు")],
          [MapPin, stats?.panchayats, t("Active Panchayats", "క్రియాశీల పంచాయతీలు")]
        ].map(([Icon, value, label], i) => (
          <div className="strip-card" key={i}>
            <span className="strip-icon"><Icon size={22} /></span>
            <div>
              <b>{stats === null ? "…" : fmt(value)}</b>
              <small>{label}</small>
            </div>
          </div>
        ))}
      </section>

      <section className="section" id="about">
        <div className="container two-col">
          <div>
            <span className="eyebrow dark">{t("About", "మా గురించి")}</span>
            <h2>{t("A digital Panchayat that answers back", "స్పందించే డిజిటల్ పంచాయతీ")}</h2>
            <p className="lead">
              {t(
                "Gram Connect brings the Gram Panchayat online. Citizens raise issues, ward members verify, the Panchayat assigns the right department and the officer completes the work, all in one traceable flow.",
                "గ్రామ్ కనెక్ట్ గ్రామ పంచాయతీని ఆన్‌లైన్‌కి తెస్తుంది. పౌరులు సమస్యలు నమోదు చేస్తారు, వార్డు సభ్యులు ధృవీకరిస్తారు, పంచాయతీ శాఖను కేటాయిస్తుంది, అధికారి పని పూర్తి చేస్తారు. అంతా ఒకే ట్రాక్ చేయగల ప్రక్రియలో."
              )}
            </p>
          </div>
          <ul className="benefit-list">
            {why.map(([Icon, title, text]) => (
              <li key={title}>
                <span className="b-icon"><Icon size={20} /></span>
                <div><strong>{title}</strong><p>{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section alt" id="how">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow dark">{t("How It Works", "ఎలా పనిచేస్తుంది")}</span>
            <h2>{t("Five simple steps from complaint to feedback", "ఫిర్యాదు నుండి అభిప్రాయం వరకు ఐదు సులభ దశలు")}</h2>
          </div>
          <ol className="steps">
            {steps.map(([Icon, title, text], i) => (
              <li key={i}>
                <span className="step-num">{i + 1}</span>
                <span className="step-icon"><Icon size={24} /></span>
                <strong>{title}</strong>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="flow-note">
            <Gavel size={18} />
            <span>
              {t(
                "If an authority misses the deadline, the complaint is escalated automatically and the citizen is notified.",
                "ఏ అధికారి అయినా గడువు దాటితే ఫిర్యాదు స్వయంగా ఎస్కలేట్ అవుతుంది, పౌరునికి సమాచారం వెళ్తుంది."
              )}
            </span>
          </div>
        </div>
      </section>

      <section className="section" id="services">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow dark">{t("Citizen Services", "పౌర సేవలు")}</span>
            <h2>{t("Report issues that affect your village", "మీ గ్రామాన్ని ప్రభావితం చేసే సమస్యలను నివేదించండి")}</h2>
          </div>
          <div className="service-grid">
            {services.map(([Icon, title, text]) => (
              <div className="service-card" key={title}>
                <span className="b-icon"><Icon size={22} /></span>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow dark">{t("Platform Roles", "వేదికలోని పాత్రలు")}</span>
            <h2>{t("A dedicated workspace for everyone", "ప్రతి ఒక్కరికీ ప్రత్యేక వర్క్‌స్పేస్")}</h2>
          </div>
          <div className="role-grid">
            {roles.map(([Icon, title, text]) => (
              <div className="role-card" key={title}>
                <span className="b-icon"><Icon size={22} /></span>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-row">
          <div>
            <h2>{t("Your village, your voice.", "మీ గ్రామం, మీ గొంతు.")}</h2>
            <p>{t("Create a free citizen account and raise your first complaint today.", "ఉచిత పౌర ఖాతా సృష్టించి ఈ రోజే మొదటి ఫిర్యాదు నమోదు చేయండి.")}</p>
          </div>
          <Link to="/register" className="btn btn-gold btn-lg">{t("Register as Citizen", "పౌరుడిగా నమోదు")} <ArrowRight size={18} /></Link>
        </div>
      </section>

      <footer className="site-footer" id="contact">
        <div className="container footer-grid">
          <div>
            <Brand light />
            <p>{t("Smart Governance · Transparent Process · Empowered Citizens · Developed Villages", "స్మార్ట్ పాలన · పారదర్శక ప్రక్రియ · శక్తివంతమైన పౌరులు · అభివృద్ధి చెందిన గ్రామాలు")}</p>
          </div>
          <div>
            <h4>{t("Quick links", "త్వరిత లింకులు")}</h4>
            <Link to="/login">{t("Login", "లాగిన్")}</Link>
            <Link to="/register">{t("Register as Citizen", "పౌరుడిగా నమోదు")}</Link>
            <Link to="/track">{t("Track Complaint", "ఫిర్యాదును ట్రాక్ చేయండి")}</Link>
            <Link to="/register?official=1">{t("Official registration", "అధికారుల నమోదు")}</Link>
          </div>
          <div>
            <h4>{t("Contact", "సంప్రదించండి")}</h4>
            <p>{t("For help with a complaint, contact your Ward Member or visit your Gram Panchayat office.", "ఫిర్యాదు విషయంలో సహాయానికి మీ వార్డు సభ్యుడిని సంప్రదించండి లేదా గ్రామ పంచాయతీ కార్యాలయానికి వెళ్లండి.")}</p>
          </div>
        </div>
        <div className="container footer-bottom">© {new Date().getFullYear()} GRAM CONNECT</div>
      </footer>
    </div>
  );
}
