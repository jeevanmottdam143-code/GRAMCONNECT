import React, { useEffect, useMemo, useRef, useState } from "react";
import api from "./api";
import { useLanguage } from "./context/LanguageContext";
import "./styles.css";
const translations = {
  en: {
    brand: "GRAM CONNECT",
    subtitle: "Village Digital Governance",
    portal: "CITIZEN PORTAL",
    dashboard: "Dashboard",
    newComplaint: "Register Complaint",
    myComplaints: "My Complaints",
    services: "Village Services",
    help: "Help & Support",
    logout: "Logout",
    welcome: "Your Village, Your Voice.",
    welcomeText:
      "Report local problems, follow official action and stay connected with your Gram Panchayat.",
    report: "Register a Complaint",
    total: "Total Complaints",
    pending: "Pending",
    progress: "In Progress",
    resolved: "Resolved",
    actions: "Quick Actions",
    track: "Track Complaint",
    viewServices: "Village Services",
    formTitle: "Register a New Complaint",
    formText: "Your complaint will enter the official grievance workflow.",
    phone: "Mobile Number",
    category: "Complaint Category",
    selectCategory: "Select category",
    road: "Road Problems",
    water: "Water Supply",
    electricity: "Electricity",
    drainage: "Drainage",
    sanitation: "Sanitation",
    streetlight: "Street Lights",
    other: "Other",
    village: "Village Name",
    panchayat: "Gram Panchayat",
    ward: "Ward Number",
    location: "Problem Location / Landmark",
    description: "Describe Your Problem",
    descriptionPlaceholder: "Explain your problem in detail...",
    submit: "Submit Complaint",
    submitting: "Submitting...",
    recent: "My Complaints",
    noComplaints: "No complaints found. Register your first complaint.",
    refresh: "Refresh",
    complaintId: "Complaint ID",
    date: "Submitted",
    status: "Status",
    assigned: "Currently Assigned To",
    journey: "Complaint Journey",
    history: "Official Activity History",
    noHistory: "No additional workflow updates yet.",
    servicesTitle: "Village Departments",
    videoTitle: "Know Your Village",
    videoText: "Village introduction and information.",
    helpTitle: "Need Assistance?",
    helpText: "For portal assistance, contact your Gram Panchayat.",
    helpline: "Emergency Helpline",
    footer: "GRAM CONNECT | Connecting Villages, Empowering Citizens.",
    online: "Connected",
    all: "All",
    submitted: "Submitted",
    inReview: "Pending Ward Review",
    wardReview: "Ward Member Review",
    panchayatReview: "Panchayat Review",
    department: "Department Officer",
    completed: "Resolved",
    error: "Unable to load complaints.",
    required: "Please fill all required fields.",
    success: "Complaint submitted successfully.",
    search: "Search by complaint ID or category...",
    emptySearch: "No matching complaints found.",
    viewDetails: "View Journey",
    close: "Close",
    photoNote: "Photo and video uploads are not enabled in the current backend.",
    loggedIn: "Logged-in citizen",
    noAssignment: "Awaiting assignment",
    latest: "Latest update",
    categoryLabels: {
      Road: "Road Problems",
      Water: "Water Supply",
      Electricity: "Electricity",
      Drainage: "Drainage",
      Sanitation: "Sanitation",
      "Street Lights": "Street Lights",
      Other: "Other"
    }
  },

  te: {
    brand: "గ్రామ్ కనెక్ట్",
    subtitle: "గ్రామ డిజిటల్ పాలన",
    portal: "పౌరుల పోర్టల్",
    dashboard: "డాష్‌బోర్డ్",
    newComplaint: "ఫిర్యాదు నమోదు",
    myComplaints: "నా ఫిర్యాదులు",
    services: "గ్రామ సేవలు",
    help: "సహాయం",
    logout: "లాగ్ అవుట్",
    welcome: "మీ గ్రామం, మీ గొంతు.",
    welcomeText:
      "గ్రామ సమస్యలను తెలియజేయండి. అధికారుల చర్యలను తెలుసుకోండి. గ్రామ పంచాయతీతో అనుసంధానమై ఉండండి.",
    report: "ఫిర్యాదు నమోదు చేయండి",
    total: "మొత్తం ఫిర్యాదులు",
    pending: "పెండింగ్",
    progress: "పరిష్కారంలో",
    resolved: "పరిష్కరించబడినవి",
    actions: "త్వరిత సేవలు",
    track: "ఫిర్యాదు ట్రాక్",
    viewServices: "గ్రామ సేవలు",
    formTitle: "కొత్త ఫిర్యాదును నమోదు చేయండి",
    formText: "మీ ఫిర్యాదు అధికారిక పరిష్కార ప్రక్రియలోకి వెళ్తుంది.",
    phone: "మొబైల్ నంబర్",
    category: "ఫిర్యాదు విభాగం",
    selectCategory: "విభాగాన్ని ఎంచుకోండి",
    road: "రోడ్ల సమస్యలు",
    water: "నీటి సరఫరా",
    electricity: "విద్యుత్ సమస్యలు",
    drainage: "డ్రైనేజీ",
    sanitation: "పారిశుధ్యం",
    streetlight: "వీధి దీపాలు",
    other: "ఇతర సమస్యలు",
    village: "గ్రామం పేరు",
    panchayat: "గ్రామ పంచాయతీ",
    ward: "వార్డు నంబర్",
    location: "సమస్య ఉన్న ప్రాంతం / గుర్తింపు",
    description: "సమస్య వివరాలు",
    descriptionPlaceholder: "మీ సమస్యను వివరంగా తెలియజేయండి...",
    submit: "ఫిర్యాదు నమోదు చేయండి",
    submitting: "నమోదు అవుతోంది...",
    recent: "నా ఫిర్యాదులు",
    noComplaints: "ఇంకా ఫిర్యాదులు లేవు. మీ మొదటి ఫిర్యాదును నమోదు చేయండి.",
    refresh: "రిఫ్రెష్",
    complaintId: "ఫిర్యాదు ID",
    date: "నమోదు తేదీ",
    status: "స్థితి",
    assigned: "ప్రస్తుతం బాధ్యత వహిస్తున్నవారు",
    journey: "ఫిర్యాదు ప్రయాణం",
    history: "అధికారుల చర్యల చరిత్ర",
    noHistory: "ఇంకా కొత్త చర్యలు నమోదు కాలేదు.",
    servicesTitle: "గ్రామ శాఖలు",
    videoTitle: "మన గ్రామం గురించి తెలుసుకోండి",
    videoText: "గ్రామ పరిచయం మరియు సమాచారం.",
    helpTitle: "సహాయం కావాలా?",
    helpText: "పోర్టల్ సహాయం కోసం మీ గ్రామ పంచాయతీని సంప్రదించండి.",
    helpline: "అత్యవసర సహాయ నంబర్",
    footer: "గ్రామ్ కనెక్ట్ | గ్రామాలను అనుసంధానిస్తూ, పౌరులను శక్తివంతం చేస్తూ.",
    online: "అనుసంధానమైంది",
    all: "అన్నీ",
    submitted: "నమోదు చేయబడింది",
    inReview: "వార్డు పరిశీలన పెండింగ్",
    wardReview: "వార్డు సభ్యుని పరిశీలన",
    panchayatReview: "పంచాయతీ పరిశీలన",
    department: "శాఖ అధికారి",
    completed: "పరిష్కరించబడింది",
    error: "ఫిర్యాదులను పొందలేకపోయాము.",
    required: "దయచేసి అన్ని తప్పనిసరి వివరాలను నమోదు చేయండి.",
    success: "ఫిర్యాదు విజయవంతంగా నమోదు చేయబడింది.",
    search: "ఫిర్యాదు ID లేదా విభాగంతో వెతకండి...",
    emptySearch: "సరిపోలే ఫిర్యాదులు లేవు.",
    viewDetails: "పూర్తి వివరాలు",
    close: "మూసివేయి",
    photoNote: "ప్రస్తుతం బ్యాకెండ్‌లో ఫోటో మరియు వీడియో అప్‌లోడ్లు ప్రారంభించబడలేదు.",
    loggedIn: "లాగిన్ అయిన పౌరుడు",
    noAssignment: "అధికారి కేటాయింపు కోసం వేచి ఉంది",
    latest: "తాజా సమాచారం",
    categoryLabels: {
      Road: "రోడ్ల సమస్యలు",
      Water: "నీటి సరఫరా",
      Electricity: "విద్యుత్",
      Drainage: "డ్రైనేజీ",
      Sanitation: "పారిశుధ్యం",
      "Street Lights": "వీధి దీపాలు",
      Other: "ఇతర సమస్యలు"
    }
  }
};

const initialForm = {
  phone: "",
  category: "",
  village: "",
  panchayat: "",
  wardNumber: "",
  location: "",
  description: ""
};

const statusText = (status, t) => {
  const labels = {
    SUBMITTED: t.submitted,
    PENDING_WARD_REVIEW: t.inReview,
    WARD_REVIEW: t.wardReview,
    PENDING_PANCHAYAT_REVIEW: t.panchayatReview,
    PANCHAYAT_REVIEW: t.panchayatReview,
    PENDING_DEPARTMENT: t.department,
    ASSIGNED_TO_DEPARTMENT: t.department,
    IN_PROGRESS: t.progress,
    RESOLVED: t.completed
  };

  return labels[status] || (status || t.submitted).replaceAll("_", " ");
};

const getStatusClass = (status = "SUBMITTED") => {
  if (status === "RESOLVED") return "resolved";
  if (status === "IN_PROGRESS") return "progress";
  if (
    status.includes("PENDING") ||
    status === "SUBMITTED"
  ) return "pending";

  return "review";
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const getHistory = (complaint) => {
  return Array.isArray(complaint?.history)
    ? [...complaint.history].sort(
        (a, b) =>
          new Date(a.changedAt || 0) -
          new Date(b.changedAt || 0)
      )
    : [];
};

function CitizenDashboard({ onLogout }) {
  const { language, toggleLanguage } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [attachments, setAttachments] = useState([]);
const [attachmentError, setAttachmentError] = useState("");
const previewUrlsRef = useRef(new Set());

  const t = translations[language];
  const allowedFileTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/quicktime",
  "video/webm"
];

const handleAttachmentChange = (event) => {
  const selectedFiles = Array.from(event.target.files || []);

  setAttachmentError("");

  if (attachments.length + selectedFiles.length > 5) {
    setAttachmentError(
      language === "en"
        ? "You can upload a maximum of 5 files."
        : "గరిష్టంగా 5 ఫైళ్లను మాత్రమే అప్‌లోడ్ చేయవచ్చు."
    );

    event.target.value = "";
    return;
  }

  const validFiles = [];

  for (const file of selectedFiles) {
    if (!allowedFileTypes.includes(file.type)) {
      setAttachmentError(
        language === "en"
          ? "Unsupported file format."
          : "ఈ ఫైల్ ఫార్మాట్‌కు అనుమతి లేదు."
      );
      continue;
    }

    if (file.size > 50 * 1024 * 1024) {
      setAttachmentError(
        language === "en"
          ? `${file.name} exceeds the 50 MB limit.`
          : `${file.name} 50 MB పరిమితిని మించింది.`
      );
      continue;
    }

    const preview = URL.createObjectURL(file);

    previewUrlsRef.current.add(preview);

    validFiles.push({
      file,
      preview,
      id: `${Date.now()}-${Math.random()}`
    });
  }

  setAttachments((previous) => [...previous, ...validFiles]);

  event.target.value = "";
};

const removeAttachment = (id) => {
  setAttachments((previous) => {
    const item = previous.find((file) => file.id === id);

    if (item) {
      URL.revokeObjectURL(item.preview);
      previewUrlsRef.current.delete(item.preview);
    }

    return previous.filter((file) => file.id !== id);
  });
};

useEffect(() => {
  return () => {
    previewUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    previewUrlsRef.current.clear();
  };
}, []);

  // Fetch complaints from MongoDB
  const fetchComplaints = async (showLoader = true) => {
    if (showLoader) setLoading(true);

    try {
      const response = await api.get("/complaints/mine");

      const data = response.data?.complaints || [];

      setComplaints(data);

      // Keep selected complaint updated after refresh
      setSelectedComplaint((previous) => {
        if (!previous) return null;

        return data.find(
          (item) =>
            String(item._id) === String(previous._id)
        ) || previous;
      });
    } catch (error) {
      console.error(
        "Fetch complaints error:",
        error.response?.data || error.message
      );

      setMessage(
        error.response?.data?.message || t.error
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();

    // Refresh workflow information periodically
    const interval = setInterval(() => {
      fetchComplaints(false);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const total = complaints.length;

  const resolved = complaints.filter(
    (item) => item.status === "RESOLVED"
  ).length;

  const inProgress = complaints.filter(
    (item) => item.status === "IN_PROGRESS"
  ).length;

  const pending = complaints.filter(
    (item) =>
      item.status !== "RESOLVED" &&
      item.status !== "IN_PROGRESS"
  ).length;

  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) => {
      const matchesSearch =
        `${item.complaintId || ""} ${item.category || ""} ${item.description || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "ALL" ||
        (filter === "RESOLVED" && item.status === "RESOLVED") ||
        (filter === "IN_PROGRESS" && item.status === "IN_PROGRESS") ||
        (filter === "PENDING" &&
          item.status !== "RESOLVED" &&
          item.status !== "IN_PROGRESS");

      return matchesSearch && matchesFilter;
    });
  }, [complaints, search, filter]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };
const handleSubmit = async (event) => {
  event.preventDefault();

  if (submitting) return;

  const requiredFields = Object.values(form);

  if (requiredFields.some((value) => !String(value).trim())) {
    showMessage(t.required, "error");
    return;
  }

  setSubmitting(true);
  setMessage("");

  try {
    const payload = new FormData();

    payload.append("phone", form.phone.trim());
    payload.append("category", form.category);
    payload.append("village", form.village.trim());
    payload.append("panchayat", form.panchayat.trim());
    payload.append("wardNumber", form.wardNumber.trim());
    payload.append("location", form.location.trim());
    payload.append("description", form.description.trim());

    attachments.forEach((item) => {
      payload.append("attachments", item.file);
    });

    const response = await api.post("/complaints", payload);

    if (!response.data?.success) {
      throw new Error(response.data?.message || "Submission failed");
    }

    attachments.forEach((item) => {
      URL.revokeObjectURL(item.preview);
      previewUrlsRef.current.delete(item.preview);
    });

    setAttachments([]);
    setAttachmentError("");
    setForm(initialForm);

    await fetchComplaints(false);

    showMessage(
      `${t.success} ${
        response.data?.complaint?.complaintId
          ? "Complaint ID: " + response.data.complaint.complaintId
          : ""
      }`,
      "success"
    );

    document.getElementById("gc-my-complaints")
      ?.scrollIntoView({ behavior: "smooth" });

  } catch (error) {
    console.error(
      "Submit complaint error:",
      error.response?.data || error.message
    );

    showMessage(
      error.response?.data?.message ||
        (language === "en"
          ? "Unable to submit complaint. Please try again."
          : "ఫిర్యాదు నమోదు కాలేదు. మళ్లీ ప్రయత్నించండి."),
      "error"
    );

  } finally {
    setSubmitting(false);
  }
};
  const closeSidebar = () => setSidebarOpen(false);

  const openComplaint = (complaint) => {
    setSelectedComplaint(complaint);
  };

  const departmentName = (complaint) => {
    if (complaint?.assignedTo?.department) {
      return complaint.assignedTo.department;
    }

    if (complaint?.assignedTo?.fullName) {
      return complaint.assignedTo.fullName;
    }

    return t.noAssignment;
  };

  const departments = [
    { icon: "💧", en: "Water Supply", te: "నీటి సరఫరా" },
    { icon: "🛣️", en: "Roads & Buildings", te: "రోడ్లు మరియు భవనాలు" },
    { icon: "💡", en: "Electricity", te: "విద్యుత్" },
    { icon: "🧹", en: "Sanitation", te: "పారిశుధ్యం" },
    { icon: "🏥", en: "Public Health", te: "ప్రజారోగ్యం" },
    { icon: "🏘️", en: "Village Development", te: "గ్రామ అభివృద్ధి" }
  ];

  return (
    <div className="gc-citizen">

      {sidebarOpen && (
        <button
          className="gc-overlay"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      {/* SIDEBAR */}
      <aside className={`gc-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="gc-brand">
          <div className="gc-brand-icon">🏡</div>
          <div>
            <h2>{t.brand}</h2>
            <p>{t.subtitle}</p>
          </div>
          <button
            className="gc-close"
            onClick={closeSidebar}
          >
            ×
          </button>
        </div>

        <div className="gc-portal-label">
          {t.portal}
        </div>

        <nav className="gc-nav">
          <a href="#gc-dashboard" onClick={closeSidebar}>
            <span>⌂</span>{t.dashboard}
          </a>
          <a href="#gc-new-complaint" onClick={closeSidebar}>
            <span>＋</span>{t.newComplaint}
          </a>
          <a href="#gc-my-complaints" onClick={closeSidebar}>
            <span>▤</span>{t.myComplaints}
          </a>
          <a href="#gc-services" onClick={closeSidebar}>
            <span>▦</span>{t.services}
          </a>
          <a href="#gc-help" onClick={closeSidebar}>
            <span>ⓘ</span>{t.help}
          </a>
        </nav>

        <div className="gc-sidebar-bottom">
          <div className="gc-sidebar-plant">🌱</div>
          <strong>Digital Village Initiative</strong>
          <small>Transparent Governance</small>
        </div>
      </aside>

      {/* MAIN */}
      <main className="gc-main">
{/* TOPBAR */}
<header className="gc-topbar">
  <div className="gc-top-left">
    <button
      className="gc-menu-button"
      onClick={() => setSidebarOpen(true)}
      type="button"
    >
      ☰
    </button>

    <div>
      <div className="gc-breadcrumb">
        {t.dashboard} / Citizen
      </div>

      <div className="gc-top-subtitle">
        {t.portal}
      </div>
    </div>
  </div>

  <div className="gc-top-right">
    <button
  type="button"
  className="gc-language"
  onClick={onLogout}
>
  {t.logout}
</button>

    <span className="gc-online">
      <i /> {t.online}
    </span>

    {/* GLOBAL LANGUAGE SWITCH */}
    <button
      type="button"
      className="gc-language"
      onClick={toggleLanguage}
    >
      {language === "en" ? "తెలుగు" : "English"}
    </button>

    {/* CITIZEN PROFILE */}
    <div className="gc-profile">
      <div className="gc-avatar">
        👤
      </div>

      <div>
        <strong>Citizen</strong>
        <small>{t.loggedIn}</small>
      </div>
    </div>

  </div>
</header>

<div className="gc-content" id="gc-dashboard">
          {/* ALERT */}
          {message && (
            <div className={`gc-alert ${messageType}`}>
              <span>{messageType === "success" ? "✓" : "!"}</span>
              <p>{message}</p>
              <button onClick={() => setMessage("")}>×</button>
            </div>
          )}

          {/* HERO */}
          <section className="gc-hero">
            <div className="gc-hero-content">
              <span className="gc-hero-tag">
                {t.portal}
              </span>
              <h1>{t.welcome}</h1>
              <p>{t.welcomeText}</p>

              <a
                href="#gc-new-complaint"
                className="gc-primary-button"
              >
                <span>＋</span> {t.report}
              </a>
            </div>

            <div className="gc-hero-art">
              <div className="gc-art-sun" />
              <div className="gc-art-cloud cloud-one" />
              <div className="gc-art-cloud cloud-two" />
              <div className="gc-art-hill hill-one" />
              <div className="gc-art-hill hill-two" />
              <div className="gc-art-house">🏡</div>
              <div className="gc-art-tree">🌳</div>
              <div className="gc-art-field">🌾</div>
            </div>
          </section>

          {/* STATS */}
          <section className="gc-stats">
            <div className="gc-stat-card">
              <div className="gc-stat-icon green">▤</div>
              <div>
                <p>{t.total}</p>
                <h2>{total}</h2>
                <small>All registered complaints</small>
              </div>
            </div>

            <div className="gc-stat-card">
              <div className="gc-stat-icon orange">◷</div>
              <div>
                <p>{t.pending}</p>
                <h2>{pending}</h2>
                <small>Awaiting further action</small>
              </div>
            </div>

            <div className="gc-stat-card">
              <div className="gc-stat-icon blue">↻</div>
              <div>
                <p>{t.progress}</p>
                <h2>{inProgress}</h2>
                <small>Work currently in progress</small>
              </div>
            </div>

            <div className="gc-stat-card">
              <div className="gc-stat-icon purple">✓</div>
              <div>
                <p>{t.resolved}</p>
                <h2>{resolved}</h2>
                <small>Successfully resolved</small>
              </div>
            </div>
          </section>

          {/* QUICK ACTIONS */}
          <section className="gc-section">
            <div className="gc-section-heading">
              <div>
                <span className="gc-eyebrow">CITIZEN SERVICES</span>
                <h2>{t.actions}</h2>
              </div>
            </div>

            <div className="gc-action-grid">
              <a href="#gc-new-complaint" className="gc-action-card">
                <div className="gc-action-icon green">＋</div>
                <div>
                  <h3>{t.report}</h3>
                  <p>Submit a new village grievance</p>
                </div>
                <span className="gc-action-arrow">→</span>
              </a>

              <a href="#gc-my-complaints" className="gc-action-card">
                <div className="gc-action-icon blue">⌕</div>
                <div>
                  <h3>{t.track}</h3>
                  <p>View complaint journey and updates</p>
                </div>
                <span className="gc-action-arrow">→</span>
              </a>

              <a href="#gc-services" className="gc-action-card">
                <div className="gc-action-icon orange">▦</div>
                <div>
                  <h3>{t.viewServices}</h3>
                  <p>Explore village departments</p>
                </div>
                <span className="gc-action-arrow">→</span>
              </a>
            </div>
          </section>

          {/* REGISTER COMPLAINT */}
          <section className="gc-section" id="gc-new-complaint">
            <div className="gc-section-heading">
              <div>
                <span className="gc-eyebrow">GRIEVANCE REGISTRATION</span>
                <h2>{t.formTitle}</h2>
                <p>{t.formText}</p>
              </div>
            </div>

            <div className="gc-panel">
              <form onSubmit={handleSubmit} className="gc-form">

                <div className="gc-form-section-title">
                  <span>01</span>
                  <div>
                    <h3>Complaint Information</h3>
                    <p>Provide your contact and problem details.</p>
                  </div>
                </div>

                <div className="gc-form-grid">

                  <div className="gc-field">
                    <label>{t.phone} *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Enter 10-digit mobile number"
                      pattern="[6-9][0-9]{9}"
                      maxLength="10"
                      required
                    />
                  </div>

                  <div className="gc-field">
                    <label>{t.category} *</label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="">{t.selectCategory}</option>
                      <option value="Road">{t.road}</option>
                      <option value="Water">{t.water}</option>
                      <option value="Electricity">{t.electricity}</option>
                      <option value="Drainage">{t.drainage}</option>
                      <option value="Sanitation">{t.sanitation}</option>
                      <option value="Street Lights">{t.streetlight}</option>
                      <option value="Other">{t.other}</option>
                    </select>
                  </div>

                </div>

                <div className="gc-form-section-title">
                  <span>02</span>
                  <div>
                    <h3>Village Location</h3>
                    <p>Help the Ward Member identify the correct jurisdiction.</p>
                  </div>
                </div>

                <div className="gc-form-grid">

                  <div className="gc-field">
                    <label>{t.village} *</label>
                    <input
                      name="village"
                      value={form.village}
                      onChange={handleChange}
                      placeholder="Enter village name"
                      required
                    />
                  </div>

                  <div className="gc-field">
                    <label>{t.panchayat} *</label>
                    <input
                      name="panchayat"
                      value={form.panchayat}
                      onChange={handleChange}
                      placeholder="Enter Gram Panchayat name"
                      required
                    />
                  </div>

                  <div className="gc-field">
                    <label>{t.ward} *</label>
                    <input
                      name="wardNumber"
                      value={form.wardNumber}
                      onChange={handleChange}
                      placeholder="Enter ward number"
                      required
                    />
                  </div>

                  <div className="gc-field">
                    <label>{t.location} *</label>
                    <input
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="Street, landmark or area"
                      required
                    />
                  </div>

                </div>

                <div className="gc-form-section-title">
                  <span>03</span>
                  <div>
                    <h3>Problem Description</h3>
                    <p>Explain what happened and where assistance is needed.</p>
                  </div>
                </div>

                <div className="gc-field">
                  <label>{t.description} *</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder={t.descriptionPlaceholder}
                    rows="5"
                    maxLength="3000"
                    required
                  />
                  <small className="gc-character-count">
                    {form.description.length}/3000
                  </small>
                </div>
<div className="gc-attachment-section">
  <div className="gc-attachment-heading">
    <div>
      <h3>
        {language === "en" ? "Photos & Videos" : "ఫోటోలు మరియు వీడియోలు"}
      </h3>
      <p>
        {language === "en"
          ? "Attach evidence related to your complaint."
          : "మీ ఫిర్యాదుకు సంబంధించిన ఆధారాలను జతచేయండి."}
      </p>
    </div>
    <span>{attachments.length}/5</span>
  </div>

  <label className="gc-file-picker">
    <span>＋</span>
    {language === "en" ? "Choose Photos / Videos" : "ఫోటోలు / వీడియోలు ఎంచుకోండి"}

    <input
      type="file"
      accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
      multiple
      onChange={handleAttachmentChange}
      disabled={attachments.length >= 5 || submitting}
    />
  </label>

  <small className="gc-file-help">
    JPEG, PNG, WebP, MP4, MOV, WEBM · Maximum 5 files · 50 MB each
  </small>

  {attachmentError && (
    <p className="gc-attachment-error">{attachmentError}</p>
  )}

  {attachments.length > 0 && (
    <div className="gc-attachment-preview-grid">
      {attachments.map((item) => (
        <div className="gc-attachment-preview" key={item.id}>
          {item.file.type.startsWith("image/") ? (
            <img src={item.preview} alt={item.file.name} />
          ) : (
            <video src={item.preview} controls />
          )}

          <button
            type="button"
            onClick={() => removeAttachment(item.id)}
            disabled={submitting}
            aria-label="Remove attachment"
          >
            ×
          </button>

          <small title={item.file.name}>{item.file.name}</small>
        </div>
      ))}
    </div>
  )}
</div>

                <div className="gc-form-footer">
                  <p>Fields marked * are mandatory.</p>
                  <button
                    type="submit"
                    className="gc-submit-button"
                    disabled={submitting}
                  >
                    {submitting ? t.submitting : t.submit}
                    <span>→</span>
                  </button>
                </div>

              </form>
            </div>
          </section>

          {/* COMPLAINT LIST */}
          <section className="gc-section" id="gc-my-complaints">
            <div className="gc-section-heading gc-complaints-heading">
              <div>
                <span className="gc-eyebrow">GRIEVANCE TRACKING</span>
                <h2>{t.recent}</h2>
                <p>Monitor the official progress of your complaints.</p>
              </div>

              <button
                className="gc-refresh-button"
                onClick={() => fetchComplaints()}
                disabled={loading}
              >
                ↻ {t.refresh}
              </button>
            </div>

            <div className="gc-panel gc-complaints-panel">

              <div className="gc-complaint-toolbar">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.search}
                />

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="ALL">{t.all}</option>
                  <option value="PENDING">{t.pending}</option>
                  <option value="IN_PROGRESS">{t.progress}</option>
                  <option value="RESOLVED">{t.resolved}</option>
                </select>
              </div>

              {loading ? (
                <div className="gc-empty">
                  <div className="gc-loader" />
                  <p>Loading complaints...</p>
                </div>
              ) : filteredComplaints.length === 0 ? (
                <div className="gc-empty">
                  <div>📭</div>
                  <h3>{complaints.length ? t.emptySearch : t.noComplaints}</h3>
                </div>
              ) : (
                <div className="gc-complaint-list">
                  {filteredComplaints.map((item) => (
                    <article
                      className="gc-complaint-item"
                      key={item._id || item.complaintId}
                    >
                      <div className="gc-complaint-icon">▤</div>

                      <div className="gc-complaint-info">
                        <div className="gc-complaint-title">
                          <h3>
                            {t.categoryLabels[item.category] ||
                              item.category}
                          </h3>
                          <span className={`gc-status ${getStatusClass(item.status)}`}>
                            {statusText(item.status, t)}
                          </span>
                        </div>

                        <p>{item.description}</p>

                        <div className="gc-complaint-meta">
                          <span>
                            ID: {item.complaintId || "—"}
                          </span>
                          <span>
                            {formatDate(item.createdAt)}
                          </span>
                          <span>
                            {item.village || "—"}
                          </span>
                        </div>

                        <div className="gc-assigned-line">
                          <span>Assigned:</span>
                          <strong>{departmentName(item)}</strong>
                        </div>
                      </div>

                      <button
                        className="gc-view-button"
                        onClick={() => openComplaint(item)}
                      >
                        {t.viewDetails} →
                      </button>
                    </article>
                  ))}
                </div>
              )}

            </div>
          </section>

          {/* SERVICES */}
          <section className="gc-section" id="gc-services">
            <div className="gc-section-heading">
              <div>
                <span className="gc-eyebrow">PUBLIC SERVICES</span>
                <h2>{t.servicesTitle}</h2>
              </div>
            </div>

            <div className="gc-service-grid">
              {departments.map((department) => (
                <div className="gc-service-card" key={department.en}>
                  <span>{department.icon}</span>
                  <h3>
                    {language === "en"
                      ? department.en
                      : department.te}
                  </h3>
                </div>
              ))}
            </div>
          </section>

          {/* VILLAGE VIDEO */}
          <section className="gc-section">
            <div className="gc-section-heading">
              <div>
                <span className="gc-eyebrow">VILLAGE INFORMATION</span>
                <h2>{t.videoTitle}</h2>
              </div>
            </div>

            <div className="gc-panel gc-video-panel">
              <div className="gc-video-placeholder">
                <span>▶</span>
                <p>{t.videoText}</p>
              </div>
              <small>
                Add your video at frontend/public/village-intro.mp4
              </small>
            </div>
          </section>

          {/* HELP */}
          <section className="gc-section" id="gc-help">
            <div className="gc-help-panel">
              <div className="gc-help-icon">?</div>
              <div>
                <h2>{t.helpTitle}</h2>
                <p>{t.helpText}</p>
                <strong>{t.helpline}: 112</strong>
              </div>
            </div>
          </section>

          <footer className="gc-footer">
            <strong>{t.brand}</strong>
            <span>{t.footer}</span>
            <span>© 2026</span>
          </footer>

        </div>
      </main>

      {/* COMPLAINT DETAILS MODAL */}
      {selectedComplaint && (
        <div
          className="gc-modal-backdrop"
          onClick={() => setSelectedComplaint(null)}
        >
          <div
            className="gc-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gc-modal-header">
              <div>
                <span className="gc-eyebrow">COMPLAINT DETAILS</span>
                <h2>{selectedComplaint.complaintId}</h2>
              </div>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="gc-modal-close"
              >
                ×
              </button>
            </div>

            <div className="gc-modal-content">
              <div className="gc-detail-summary">
                <span className={`gc-status ${getStatusClass(selectedComplaint.status)}`}>
                  {statusText(selectedComplaint.status, t)}
                </span>
                <h3>
                  {t.categoryLabels[selectedComplaint.category] ||
                    selectedComplaint.category}
                </h3>
                <p>{selectedComplaint.description}</p>
                <small>
                  {selectedComplaint.village} · Ward {selectedComplaint.wardNumber}
                </small>
              </div>

              <div className="gc-detail-grid">
                <div>
                  <small>{t.date}</small>
                  <strong>{formatDate(selectedComplaint.createdAt)}</strong>
                </div>

{Array.isArray(selectedComplaint.attachments) &&
  selectedComplaint.attachments.length > 0 && (
    <div className="gc-saved-attachments">
      <h3>
        {language === "en"
          ? "Uploaded Photos & Videos"
          : "అప్‌లోడ్ చేసిన ఫోటోలు మరియు వీడియోలు"}
      </h3>

      <div className="gc-attachment-preview-grid">
        {selectedComplaint.attachments.map((file) => (
          <div
            className="gc-attachment-preview"
            key={file._id || file.publicId}
          >
            {file.resourceType === "video" ? (
              <video
                src={file.url}
                controls
                preload="metadata"
              />
            ) : (
              <a
                href={file.url}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={file.url}
                  alt={file.originalName || "Complaint attachment"}
                />
              </a>
            )}

            <small>
              {file.originalName || "Attachment"}
            </small>
          </div>
        ))}
      </div>
    </div>
  )}

                <div>
                  <small>{t.assigned}</small>
                  <strong>{departmentName(selectedComplaint)}</strong>
                </div>
                <div>
                  <small>Location</small>
                  <strong>{selectedComplaint.location || "—"}</strong>
                </div>
                <div>
                  <small>Panchayat</small>
                  <strong>{selectedComplaint.panchayat || "—"}</strong>
                </div>
              </div>

              <div className="gc-timeline-section">
                <h3>{t.journey}</h3>
                <p className="gc-timeline-description">
                  Official updates recorded for this complaint.
                </p>

                {getHistory(selectedComplaint).length > 0 ? (
                  <div className="gc-timeline">
                    {getHistory(selectedComplaint).map((event, index) => (
                      <div className="gc-timeline-item" key={event._id || index}>
                        <div className="gc-timeline-marker">
                          ✓
                        </div>
                        <div className="gc-timeline-body">
                          <h4>
                            {(event.action || "UPDATE").replaceAll("_", " ")}
                          </h4>
                          <p>{event.remarks || "Workflow update recorded."}</p>
                          <small>
                            {formatDate(event.changedAt)}
                          </small>
                          {event.fromRole && (
                            <small className="gc-timeline-role">
                              {event.fromRole.replaceAll("_", " ")}
                              {event.toRole
                                ? ` → ${event.toRole.replaceAll("_", " ")}`
                                : ""}
                            </small>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="gc-empty gc-timeline-empty">
                    <p>{t.noHistory}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="gc-modal-footer">
              <button
                className="gc-submit-button"
                onClick={() => setSelectedComplaint(null)}
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default CitizenDashboard;
