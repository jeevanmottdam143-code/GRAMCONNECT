
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import CitizenDashboard from "./CitizenDashboard";

import {
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
  useSearchParams
} from "react-router-dom";

import { useLanguage } from "./context/LanguageContext";

import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  ClipboardList,
  LogOut,
  Menu,
  Bell,
  CheckCircle2,
  Clock3,
  ArrowRight,
  LockKeyhole,
  Landmark,
  XCircle,
  Send,
  RefreshCw,
  UserCheck
} from "lucide-react";

import api from "./api";



// ==========================================
// CONSTANTS
// ==========================================

const DEPARTMENT_OPTIONS = [
  "Panchayat Raj Department",
  "Rural Water Supply Department",
  "Electricity Department"
];

const OFFICIAL_ROLES = [
  "WARD_MEMBER",
  "PANCHAYAT_SECRETARY",
  "SARPANCH",
  "DEPARTMENT_OFFICER"
];

const TERMINAL_STATUSES = ["RESOLVED", "REJECTED"];


// ==========================================
// AUTHENTICATION CONTEXT
// ==========================================

const AuthContext = createContext(null);

const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("gc_token");

    if (!token) {
      setLoading(false);
      return;
    }

    api.get("/auth/me")
      .then((response) => {
        setUser(response.data.user);
      })
      .catch(() => {
        localStorage.removeItem("gc_token");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (data) => {
    const response = await api.post("/auth/login", data);

    localStorage.setItem("gc_token", response.data.token);
    setUser(response.data.user);

    return response.data.user;
  };

  const logout = () => {
    localStorage.removeItem("gc_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}


// ==========================================
// PROTECTED ROUTE
// ==========================================

function Protected({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading secure workspace...</div>;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user)} replace />;
  }

  return children;
}


// ==========================================
// DASHBOARD PATH
// ==========================================

function getDashboardPath(user) {
  if (!user) return "/";

  if (user.role === "CITIZEN") {
    return "/citizen/dashboard";
  }

  return "/dashboard";
}


// ==========================================
// HOME PAGE
// ==========================================

function Home() {
  const { language, toggleLanguage } = useLanguage();
  const te = language === "te";

  const roles = [
    {
      name: te ? "పౌరుడు" : "Citizen",
      description: te
        ? "గ్రామ సమస్యలను నమోదు చేసి వాటి పరిష్కారాన్ని ట్రాక్ చేయండి"
        : "Submit and track village complaints",
      role: "CITIZEN",
      login: te ? "లాగిన్" : "Login",
      register: te ? "ఖాతా సృష్టించండి" : "Create account"
    },
    {
      name: te ? "వార్డు సభ్యుడు" : "Ward Member",
      description: te
        ? "వార్డు ఫిర్యాదులను పరిశీలించి తదుపరి అధికారులకు పంపండి"
        : "Review and forward ward complaints",
      role: "WARD_MEMBER",
      login: te ? "లాగిన్" : "Login",
      register: te ? "ఖాతా కోసం దరఖాస్తు" : "Request account"
    },
    {
      name: te ? "పంచాయతీ కార్యదర్శి" : "Panchayat Secretary",
      description: te
        ? "పంచాయతీ ఫిర్యాదులను నిర్వహించండి"
        : "Manage panchayat grievances",
      role: "PANCHAYAT_SECRETARY",
      login: te ? "లాగిన్" : "Login",
      register: te ? "ఖాతా కోసం దరఖాస్తు" : "Request account"
    },
    {
      name: te ? "సర్పంచ్" : "Sarpanch",
      description: te
        ? "గ్రామ స్థాయి ఫిర్యాదులను పరిశీలించండి"
        : "Review village-level complaints",
      role: "SARPANCH",
      login: te ? "లాగిన్" : "Login",
      register: te ? "ఖాతా కోసం దరఖాస్తు" : "Request account"
    },
    {
      name: te ? "శాఖ అధికారి" : "Department Officer",
      description: te
        ? "కేటాయించిన పనులను అమలు చేసి పరిష్కరించండి"
        : "Execute and resolve assigned work",
      role: "DEPARTMENT_OFFICER",
      login: te ? "లాగిన్" : "Login",
      register: te ? "ఖాతా కోసం దరఖాస్తు" : "Request account"
    },
    {
      name: te ? "సూపర్ అడ్మిన్" : "Super Admin",
      description: te
        ? "అధికారుల ఖాతాలు మరియు ప్లాట్‌ఫారమ్‌ను నిర్వహించండి"
        : "Manage official accounts and platform",
      role: "SUPER_ADMIN",
      login: te ? "లాగిన్" : "Login"
    }
  ];

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="brand-mark">
          <Landmark />
        </div>

        <div>
          <b>GRAM CONNECT</b>
          <span>
            {te ? "గ్రామ పరిపాలన వేదిక" : "VILLAGE GOVERNANCE PLATFORM"}
          </span>
        </div>

        <button
          type="button"
          className="gc-language"
          onClick={toggleLanguage}
          style={{ marginLeft: "auto" }}
        >
          {te ? "English" : "తెలుగు"}
        </button>
      </div>

      <div className="auth-card" style={{ maxWidth: 900 }}>
        <div className="eyebrow">
          {te
            ? "ఒకే వేదిక · పారదర్శక పాలన"
            : "ONE PLATFORM · TRANSPARENT GOVERNANCE"}
        </div>

        <h1>
          {te
            ? "గ్రామ్ కనెక్ట్‌కు స్వాగతం"
            : "Welcome to GRAM CONNECT"}
        </h1>

        <p className="muted">
          {te
            ? "పౌరులు, గ్రామ ప్రతినిధులు మరియు ప్రభుత్వ శాఖలను అనుసంధానించే పారదర్శక డిజిటల్ ఫిర్యాదుల నిర్వహణ వేదిక."
            : "A transparent digital grievance management platform connecting citizens, village representatives and government departments."}
        </p>

        <h2>
          {te ? "మీ వర్క్‌స్పేస్‌ను ఎంచుకోండి" : "Select your workspace"}
        </h2>

        <div className="form-grid">
          {roles.map((item) => (
            <div className="panel" key={item.role}>
              <h3>{item.name}</h3>

              <p className="muted">{item.description}</p>

              <Link
                className="primary full"
                to={`/login?role=${item.role}`}
              >
                {item.login} <ArrowRight size={16} />
              </Link>

              {item.role !== "SUPER_ADMIN" && (
                <div style={{ marginTop: 12 }}>
                  <Link to={`/register?role=${item.role}`}>
                    {item.register}
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="panel" style={{ marginTop: 20 }}>
          <h2>{te ? "పౌర సేవలు" : "Citizen Services"}</h2>

          <p className="muted">
            {te
              ? "ఫిర్యాదులను నమోదు చేయడానికి మరియు ప్రభుత్వ కార్యాచరణలో వాటి పురోగతిని తెలుసుకోవడానికి నమోదు చేసుకోండి లేదా లాగిన్ అవ్వండి."
              : "Register or sign in to submit complaints and track their progress through the government workflow."}
          </p>

          <Link
            className="primary full"
            to="/register?role=CITIZEN"
          >
            {te ? "పౌర నమోదు" : "Citizen Registration"}
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <div className="auth-foot">
        {te
          ? "© 2026 గ్రామ్ కనెక్ట్ · పారదర్శక గ్రామ పాలన"
          : "© 2026 GRAM CONNECT · Transparent village governance"}
      </div>
    </div>
  );
}


// ==========================================
// MAIN APP
// ==========================================

// ==========================================
// LOGIN PAGE
// ==========================================

function Login() {
  const { login } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const selectedRole = searchParams.get("role") || "";
  const te = language === "te";

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(form);

      if (selectedRole && user.role !== selectedRole) {
        localStorage.removeItem("gc_token");
        window.location.href = "/login";
        return;
      }

      navigate(getDashboardPath(user), { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        (te ? "లాగిన్ విఫలమైంది" : "Login failed")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{te ? "లాగిన్" : "Login to GRAM CONNECT"}</h1>

        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            placeholder="Enter email"
          />

          <label>Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            placeholder="Enter password"
          />

          {error && <p style={{ color: "red" }}>{error}</p>}

          <button className="primary full" disabled={loading}>
            {loading
              ? (te ? "దయచేసి వేచి ఉండండి..." : "Please wait...")
              : (te ? "లాగిన్" : "Login")}
          </button>
        </form>

        <p style={{ marginTop: 16 }}>
          <Link to="/">← {te ? "హోమ్" : "Back to Home"}</Link>
        </p>
      </div>
    </div>
  );
}


// ==========================================
// REGISTRATION PAGE
// ==========================================

function Register() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const te = language === "te";

  const initialRole = searchParams.get("role") || "CITIZEN";

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    mobileNumber: "",
    password: "",
    role: initialRole,
    department: "",
    village: "",
    panchayat: "",
    wardNumber: "",
    district: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const isWard = form.role === "WARD_MEMBER";

  const isPanchayat = [
    "PANCHAYAT_SECRETARY",
    "SARPANCH"
  ].includes(form.role);

  const isOfficer = form.role === "DEPARTMENT_OFFICER";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post("/auth/register", form);

      setMessage(
        response.data.message ||
        (te ? "నమోదు విజయవంతమైంది" : "Registration successful")
      );

      setTimeout(() => navigate("/login"), 1800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        (te ? "నమోదు విఫలమైంది" : "Registration failed")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>
          {te ? "ఖాతా నమోదు" : "Create Account"}
        </h1>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            name="fullName"
            value={form.fullName}
            onChange={update}
            required
          />

          <label>Email</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            required
          />

          <label>Mobile Number</label>
          <input
            name="mobileNumber"
            value={form.mobileNumber}
            onChange={update}
          />

          <label>Password (minimum 8 characters)</label>
          <input
            name="password"
            type="password"
            minLength={8}
            value={form.password}
            onChange={update}
            required
          />

          <label>Account Role</label>
          <select
            name="role"
            value={form.role}
            onChange={update}
          >
            <option value="CITIZEN">Citizen</option>
            <option value="WARD_MEMBER">Ward Member</option>
            <option value="PANCHAYAT_SECRETARY">
              Panchayat Secretary
            </option>
            <option value="SARPANCH">Sarpanch</option>
            <option value="DEPARTMENT_OFFICER">
              Department Officer
            </option>
          </select>

          {(isWard || isPanchayat) && (
            <>
              <label>Village</label>
              <input
                name="village"
                value={form.village}
                onChange={update}
                required
              />

              <label>Panchayat</label>
              <input
                name="panchayat"
                value={form.panchayat}
                onChange={update}
                required
              />
            </>
          )}

          {isWard && (
            <>
              <label>Ward Number</label>
              <input
                name="wardNumber"
                value={form.wardNumber}
                onChange={update}
                required
              />
            </>
          )}

          {isOfficer && (
            <>
              <label>Department</label>
              <select
                name="department"
                value={form.department}
                onChange={update}
                required
              >
                <option value="">Select Department</option>
                {DEPARTMENT_OPTIONS.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </>
          )}

          {form.role !== "CITIZEN" && (
            <>
              <label>District</label>
              <input
                name="district"
                value={form.district}
                onChange={update}
              />
            </>
          )}

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          {message && (
            <p style={{ color: "green" }}>{message}</p>
          )}

          <button
            className="primary full"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Create Account"}
          </button>
        </form>

        <p style={{ marginTop: 16 }}>
          <Link to="/login">Already registered? Login</Link>
        </p>
        <Link to="/">Back to Home</Link>
      </div>
    </div>
  );
}


// ==========================================
// SUPER ADMIN DASHBOARD
// ==========================================

function SuperAdminDashboard() {
  const [stats, setStats] = useState({});
  const [pending, setPending] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [overviewResponse, pendingResponse] =
        await Promise.all([
          api.get("/admin/overview"),
          api.get("/admin/pending")
        ]);

      setStats(overviewResponse.data.stats || {});
      setPending(pendingResponse.data.users || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load Super Admin dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const decide = async (id, decision) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${decision.toLowerCase()} this account?`
    );

    if (!confirmed) return;

    try {
      await api.patch(`/admin/officers/${id}/approval`, {
        decision,
        rejectionReason:
          decision === "REJECTED"
            ? "Registration request rejected by Super Admin"
            : ""
      });

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update account"
      );
    }
  };

  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 1100 }}>
        <h1>Super Admin Dashboard</h1>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <div className="form-grid">
          {[
            ["Officials", stats.officials],
            ["Pending Approvals", stats.pending],
            ["Citizens", stats.citizens],
            ["Total Complaints", stats.complaints],
            ["Submitted", stats.submitted],
            ["In Progress", stats.inProgress],
            ["Resolved", stats.resolved]
          ].map(([label, value]) => (
            <div className="panel" key={label}>
              <h3>{label}</h3>
              <h2>{value ?? 0}</h2>
            </div>
          ))}
        </div>

        <h2 style={{ marginTop: 28 }}>
          Pending Official Account Requests
        </h2>

        {pending.length === 0 ? (
          <p>No pending requests.</p>
        ) : (
          pending.map((user) => (
            <div
              className="panel"
              key={user._id}
              style={{ marginTop: 12 }}
            >
              <h3>{user.fullName}</h3>
              <p>{user.email}</p>
              <p>Role: {user.role}</p>
              <p>Department: {user.department || "-"}</p>
              <p>
                Location: {user.village || "-"} /{" "}
                {user.panchayat || "-"}
              </p>

              <button
                className="primary"
                onClick={() => decide(user._id, "APPROVED")}
              >
                Approve
              </button>

              <button
                style={{ marginLeft: 10 }}
                onClick={() => decide(user._id, "REJECTED")}
              >
                Reject
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


// ==========================================
// OFFICIAL COMPLAINT WORKSPACE
// ==========================================


function OfficialDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { language, toggleLanguage, t } = useLanguage();

  const [complaints, setComplaints] = useState([]);
  const [targets, setTargets] = useState({});
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeView, setActiveView] = useState("overview");

  const isDepartmentOfficer = user.role === "DEPARTMENT_OFFICER";
  const canForward = [
    "WARD_MEMBER",
    "PANCHAYAT_SECRETARY",
    "SARPANCH"
  ].includes(user.role);

  const tr = (en, te) => t(en, te);

  const roleNames = {
    WARD_MEMBER: tr("Ward Member", "వార్డు సభ్యుడు"),
    PANCHAYAT_SECRETARY: tr("Panchayat Secretary", "పంచాయతీ కార్యదర్శి"),
    SARPANCH: tr("Sarpanch", "సర్పంచ్"),
    DEPARTMENT_OFFICER: tr("Department Officer", "శాఖ అధికారి")
  };

  const roleName = roleNames[user.role] || user.role;

  // LOAD ASSIGNED COMPLAINTS
  const loadInbox = async () => {
    try {
      const response = await api.get("/complaints/inbox");
      setComplaints(response.data.complaints || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        tr("Unable to load complaints.", "ఫిర్యాదులను లోడ్ చేయలేకపోయాము.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInbox();
  }, []);

  // LOAD FORWARDING OFFICERS
  const loadTargets = async (id) => {
    try {
      const response = await api.get(
        `/complaints/${id}/forward-targets`
      );

      setTargets((current) => ({
        ...current,
        [id]: response.data.users || []
      }));
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        tr("Unable to load officers.", "అధికారులను లోడ్ చేయలేకపోయాము.")
      );
    }
  };

  const updateRemark = (id, key, value) => {
    setRemarks((current) => ({
      ...current,
      [id]: {
        ...current[id],
        [key]: value
      }
    }));
  };

  // FORWARD COMPLAINT
  const forward = async (id) => {
    const data = remarks[id] || {};

    if (!data.targetUserId || !data.text?.trim()) {
      setError(
        tr(
          "Select an officer and enter forwarding remarks.",
          "అధికారిని ఎంచుకుని ఫార్వర్డ్ వివరాలు నమోదు చేయండి."
        )
      );
      return;
    }

    try {
      await api.patch(`/complaints/${id}/forward`, {
        targetUserId: data.targetUserId,
        remarks: data.text
      });

      setNotice(
        tr("Complaint forwarded successfully.", "ఫిర్యాదు విజయవంతంగా ఫార్వర్డ్ చేయబడింది.")
      );
      setError("");
      await loadInbox();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        tr("Unable to forward complaint.", "ఫిర్యాదును ఫార్వర్డ్ చేయలేకపోయాము.")
      );
    }
  };

  // UPDATE WORK PROGRESS
  const updateProgress = async (id) => {
    const text = remarks[id]?.text || "";

    if (!text.trim()) {
      setError(
        tr("Enter work progress remarks.", "పని పురోగతి వివరాలు నమోదు చేయండి.")
      );
      return;
    }

    try {
      await api.patch(`/complaints/${id}/progress`, {
        remarks: text
      });

      setNotice(
        tr("Work progress updated.", "పని పురోగతి నవీకరించబడింది.")
      );
      setError("");
      await loadInbox();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        tr("Unable to update progress.", "పురోగతిని నవీకరించలేకపోయాము.")
      );
    }
  };

  // RESOLVE COMPLAINT
  const resolve = async (id) => {
    const text = remarks[id]?.text || "";

    if (!text.trim()) {
      setError(
        tr("Enter resolution remarks.", "పరిష్కార వివరాలు నమోదు చేయండి.")
      );
      return;
    }

    if (!window.confirm(
      tr("Confirm complaint resolution?", "ఫిర్యాదు పరిష్కారాన్ని నిర్ధారిస్తున్నారా?")
    )) return;

    try {
      await api.patch(`/complaints/${id}/resolve`, {
        resolutionRemarks: text
      });

      setNotice(
        tr("Complaint resolved successfully.", "ఫిర్యాదు విజయవంతంగా పరిష్కరించబడింది.")
      );
      setError("");
      await loadInbox();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        tr("Unable to resolve complaint.", "ఫిర్యాదును పరిష్కరించలేకపోయాము.")
      );
    }
  };

  const handleLogout = () => {
    if (!window.confirm(
      tr("Are you sure you want to logout?", "మీరు లాగ్ అవుట్ కావాలనుకుంటున్నారా?")
    )) return;

    logout();
    navigate("/");
  };

  // DASHBOARD COUNTS
  const pendingCount = complaints.filter(
    (item) => !["RESOLVED", "REJECTED"].includes(item.status)
  ).length;

  const resolvedCount = complaints.filter(
    (item) => item.status === "RESOLVED"
  ).length;

  const inProgressCount = complaints.filter(
    (item) => item.status === "IN_PROGRESS"
  ).length;

  const forwardedCount = complaints.filter(
    (item) =>
      [
        "FORWARDED_TO_PANCHAYAT",
        "FORWARDED_TO_OFFICIAL",
        "DEPARTMENT_ASSIGNED"
      ].includes(item.status)
  ).length;

  const displayedComplaints =
    activeView === "resolved"
      ? complaints.filter((item) => item.status === "RESOLVED")
      : activeView === "pending"
      ? complaints.filter(
          (item) => !["RESOLVED", "REJECTED"].includes(item.status)
        )
      : complaints;

  const menuItems = [
    { id: "overview", label: tr("Overview", "డ్యాష్‌బోర్డ్") },
    { id: "complaints", label: tr("All Complaints", "అన్ని ఫిర్యాదులు") },
    { id: "pending", label: tr("Pending", "పెండింగ్") },
    { id: "resolved", label: tr("Resolved", "పరిష్కరించినవి") }
  ];

  if (loading) {
    return (
      <div className="gc-official">
        <div className="gc-official-main">
          <p>{tr("Loading dashboard...", "డ్యాష్‌బోర్డ్ లోడ్ అవుతోంది...")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="gc-official">
      <div className="gc-official-layout">

        {/* SIDEBAR */}
        <aside className="gc-official-sidebar">
          <div className="gc-official-brand">
            <div style={{ fontSize: 32 }}>🏛️</div>
            <div>
              <h2>GRAM CONNECT</h2>
              <small>{tr("Village Governance Portal", "గ్రామ పరిపాలన పోర్టల్")}</small>
            </div>
          </div>

          <div style={{ padding: "22px 18px" }}>
            <div style={{ fontSize: 12, opacity: 0.65 }}>
              {tr("SIGNED IN AS", "లాగిన్ అయినవారు")}
            </div>
            <h3 style={{ margin: "7px 0 3px" }}>{user.fullName}</h3>
            <small>{roleName}</small>
          </div>

          <nav className="gc-official-nav">
            {menuItems.map((item) => (
              <button
                key={item.id}
                className={activeView === item.id ? "active" : ""}
                onClick={() => {
                  setActiveView(item.id);
                  setError("");
                  setNotice("");
                }}
              >
                {item.id === "overview" && "📊"}
                {item.id === "complaints" && "📋"}
                {item.id === "pending" && "⏳"}
                {item.id === "resolved" && "✅"}
                {" "}{item.label}
              </button>
            ))}
          </nav>

          <div style={{ marginTop: "auto", padding: 18 }}>
            <button
              className="gc-official-button"
              onClick={toggleLanguage}
              style={{ width: "100%", marginBottom: 10 }}
            >
              🌐 {language === "en" ? "తెలుగు" : "English"}
            </button>

            <button
              className="gc-official-button"
              onClick={loadInbox}
              style={{ width: "100%", marginBottom: 10 }}
            >
              🔄 {tr("Refresh Dashboard", "డ్యాష్‌బోర్డ్ రిఫ్రెష్")}
            </button>

            <button
              className="gc-official-button"
              onClick={handleLogout}
              style={{
                width: "100%",
                background: "#a83232",
                color: "#fff"
              }}
            >
              ↪ {tr("Logout", "లాగ్ అవుట్")}
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="gc-official-main">
          <header className="gc-official-topbar">
            <div>
              <h2>{roleName} {tr("Dashboard", "డ్యాష్‌బోర్డ్")}</h2>
              <small>Gram Connect / {activeView}</small>
            </div>

            <div>
              <strong>{user.fullName}</strong>
              <div style={{ fontSize: 12, opacity: 0.7 }}>
                {user.village || user.panchayat || user.department || "Government Official"}
              </div>
            </div>
          </header>

          <section className="gc-official-content">

            {/* WELCOME */}
            <div className="gc-official-welcome">
              <div>
                <h1>
                  {tr("Welcome", "స్వాగతం")}, {user.fullName} 👋
                </h1>
                <p>
                  {tr(
                    "Manage village complaints and monitor public service delivery.",
                    "గ్రామ ఫిర్యాదులను నిర్వహించండి మరియు ప్రజా సేవల పురోగతిని పర్యవేక్షించండి."
                  )}
                </p>
              </div>
              <div style={{ fontSize: 48 }}>🏛️</div>
            </div>

            {error && (
              <div className="gc-official-error">{error}</div>
            )}

            {notice && (
              <div className="gc-official-message">{notice}</div>
            )}

            {/* OVERVIEW */}
            {activeView === "overview" && (
              <>
                <h2>{tr("Dashboard Overview", "డ్యాష్‌బోర్డ్ వివరాలు")}</h2>

                <div className="gc-official-stats">
                  <div className="gc-official-stat">
                    <span>📋</span>
                    <h3>{complaints.length}</h3>
                    <p>{tr("Total Assigned", "మొత్తం కేటాయించినవి")}</p>
                  </div>

                  <div className="gc-official-stat">
                    <span>⏳</span>
                    <h3>{pendingCount}</h3>
                    <p>{tr("Pending Complaints", "పెండింగ్ ఫిర్యాదులు")}</p>
                  </div>

                  <div className="gc-official-stat">
                    <span>🔄</span>
                    <h3>{inProgressCount}</h3>
                    <p>{tr("Work In Progress", "పని జరుగుతోంది")}</p>
                  </div>

                  <div className="gc-official-stat">
                    <span>✅</span>
                    <h3>{resolvedCount}</h3>
                    <p>{tr("Resolved", "పరిష్కరించినవి")}</p>
                  </div>
                </div>

                <div className="gc-official-panel">
                  <h2>{tr("Complaint Management", "ఫిర్యాదుల నిర్వహణ")}</h2>
                  <p>
                    {tr(
                      `${pendingCount} complaints require attention.`,
                      `${pendingCount} ఫిర్యాదులకు చర్య అవసరం.`
                    )}
                  </p>
                  <button
                    className="gc-official-button"
                    onClick={() => setActiveView("complaints")}
                  >
                    {tr("View All Complaints", "అన్ని ఫిర్యాదులు చూడండి")} →
                  </button>
                </div>

                <div className="gc-official-panel">
                  <h2>{tr("Workflow Summary", "పని సారాంశం")}</h2>
                  <p>{tr("Forwarded", "ఫార్వర్డ్ చేసినవి")}: {forwardedCount}</p>
                  <p>{tr("Work in Progress", "పని జరుగుతోంది")}: {inProgressCount}</p>
                  <p>{tr("Resolved", "పరిష్కరించినవి")}: {resolvedCount}</p>
                </div>
              </>
            )}

            {/* COMPLAINTS */}
            {activeView !== "overview" && (
              <>
                <div className="gc-official-panel">
                  <h2>
                    {activeView === "pending"
                      ? tr("Pending Complaints", "పెండింగ్ ఫిర్యాదులు")
                      : activeView === "resolved"
                      ? tr("Resolved Complaints", "పరిష్కరించిన ఫిర్యాదులు")
                      : tr("All Assigned Complaints", "కేటాయించిన అన్ని ఫిర్యాదులు")}
                  </h2>
                  <p>
                    {tr("Showing", "చూపిస్తున్నవి")} {displayedComplaints.length} {tr("complaints", "ఫిర్యాదులు")}
                  </p>
                </div>

                {displayedComplaints.length === 0 && (
                  <div className="gc-official-empty">
                    <div style={{ fontSize: 42 }}>📭</div>
                    <h3>{tr("No complaints found", "ఫిర్యాదులు లేవు")}</h3>
                    <p>
                      {tr(
                        "Complaints assigned to your account will appear here.",
                        "మీ ఖాతాకు కేటాయించిన ఫిర్యాదులు ఇక్కడ కనిపిస్తాయి."
                      )}
                    </p>
                  </div>
                )}

                {displayedComplaints.map((complaint) => (
                  <article
                    className="gc-official-complaint"
                    key={complaint._id}
                  >
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      flexWrap: "wrap"
                    }}>
                      <h3>
                        {complaint.complaintId || complaint._id} - {complaint.category}
                      </h3>
                      <span className="gc-official-status">
                        {complaint.status?.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="gc-official-complaint-details">
                      <p>
                        <strong>{tr("Citizen", "పౌరుడు")}:</strong>{" "}
                        {complaint.name || complaint.citizen?.fullName || "-"}
                      </p>
                      <p>
                        <strong>{tr("Village", "గ్రామం")}:</strong>{" "}
                        {complaint.village || "-"}
                      </p>
                      <p>
                        <strong>{tr("Location", "ప్రాంతం")}:</strong>{" "}
                        {complaint.location || "-"}
                      </p>
                      <p>
                        <strong>{tr("Department", "శాఖ")}:</strong>{" "}
                        {complaint.department || tr("Not assigned", "కేటాయించలేదు")}
                      </p>
                    </div>

                    

                    <p>{complaint.description}</p>

{/* COMPLAINT ATTACHMENTS */}
{Array.isArray(complaint.attachments) &&
  complaint.attachments.length > 0 && (
    <div style={{ marginTop: 18, marginBottom: 18 }}>
      <h4 style={{ marginBottom: 12 }}>
        {tr("Uploaded Evidence", "అప్‌లోడ్ చేసిన ఆధారాలు")}
      </h4>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12
        }}
      >
        {complaint.attachments.map((file, index) => (
          <div
            key={file._id || index}
            style={{
              width: 180,
              border: "1px solid #ddd",
              borderRadius: 10,
              padding: 8,
              background: "#fff"
            }}
          >
            {file.resourceType === "video" ? (
              <video
                src={file.url}
                controls
                style={{
                  width: "100%",
                  maxHeight: 150,
                  borderRadius: 6
                }}
              />
            ) : (
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={file.url}
                  alt={`Complaint evidence ${index + 1}`}
                  style={{
                    width: "100%",
                    height: 130,
                    objectFit: "cover",
                    borderRadius: 6
                  }}
                />
              </a>
            )}

            <p style={{ fontSize: 12, marginTop: 6 }}>
              {file.resourceType === "video" ? "Video" : "Photo"}{" "}
              {index + 1}
            </p>
          </div>
        ))}
      </div>
    </div>
  )}



                    {/* FORWARDING */}
                    {canForward &&
                      !["RESOLVED", "REJECTED"].includes(complaint.status) && (
                        <div className="gc-official-form">
                          <h4>{tr("Forward Complaint", "ఫిర్యాదును ఫార్వర్డ్ చేయండి")}</h4>

                          <button
                            className="gc-official-button"
                            onClick={() => loadTargets(complaint._id)}
                          >
                            {tr("Load Receiving Officers", "స్వీకరించే అధికారులను చూపించు")}
                          </button>

                          {targets[complaint._id] && (
                            <>
                              {targets[complaint._id].length === 0 ? (
                                <p>{tr("No eligible officers found.", "అర్హులైన అధికారులు లేరు.")}</p>
                              ) : (
                                <>
                                  <label>{tr("Select Receiving Officer", "స్వీకరించే అధికారిని ఎంచుకోండి")}</label>
                                  <select
                                    value={remarks[complaint._id]?.targetUserId || ""}
                                    onChange={(e) =>
                                      updateRemark(
                                        complaint._id,
                                        "targetUserId",
                                        e.target.value
                                      )
                                    }
                                  >
                                    <option value="">
                                      {tr("Select officer", "అధికారిని ఎంచుకోండి")}
                                    </option>
                                    {targets[complaint._id].map((target) => (
                                      <option key={target._id} value={target._id}>
                                        {target.fullName} - {target.role?.replaceAll("_", " ")}
                                      </option>
                                    ))}
                                  </select>

                                  <label>{tr("Forwarding Remarks", "ఫార్వర్డ్ వివరాలు")}</label>
                                  <textarea
                                    value={remarks[complaint._id]?.text || ""}
                                    onChange={(e) =>
                                      updateRemark(complaint._id, "text", e.target.value)
                                    }
                                    placeholder={tr("Enter reason for forwarding...", "ఫార్వర్డ్ చేయడానికి కారణం నమోదు చేయండి...")}
                                  />

                                  <button
                                    className="gc-official-button"
                                    onClick={() => forward(complaint._id)}
                                  >
                                    {tr("Forward Complaint", "ఫార్వర్డ్ చేయండి")} →
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      )}

                    {/* DEPARTMENT OFFICER ACTIONS */}
                    {isDepartmentOfficer &&
                      [
                        "FORWARDED_TO_OFFICIAL",
                        "DEPARTMENT_ASSIGNED",
                        "IN_PROGRESS"
                      ].includes(complaint.status) && (
                        <div className="gc-official-form">
                          <h4>{tr("Work Progress & Resolution", "పని పురోగతి మరియు పరిష్కారం")}</h4>

                          <label>{tr("Work / Resolution Remarks", "పని / పరిష్కార వివరాలు")}</label>
                          <textarea
                            value={remarks[complaint._id]?.text || ""}
                            onChange={(e) =>
                              updateRemark(complaint._id, "text", e.target.value)
                            }
                            placeholder={tr("Describe the work and its progress...", "పని మరియు దాని పురోగతిని వివరించండి...")}
                          />

                          <button
                            className="gc-official-button"
                            onClick={() => updateProgress(complaint._id)}
                          >
                            {tr("Update Progress", "పురోగతిని నవీకరించండి")}
                          </button>

                          {complaint.status === "IN_PROGRESS" && (
                            <button
                              className="gc-official-button"
                              onClick={() => resolve(complaint._id)}
                              style={{
                                marginLeft: 8,
                                background: "#16834b",
                                color: "#fff"
                              }}
                            >
                              {tr("Resolve Complaint", "ఫిర్యాదును పరిష్కరించండి")}
                            </button>
                          )}
                        </div>
                      )}
                  </article>
                ))}
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

function CitizenDashboardRoute() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return <CitizenDashboard onLogout={handleLogout} />;
}

function DashboardRouter() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (user.role === "SUPER_ADMIN") {
    return <SuperAdminDashboard />;
  }

  return <OfficialDashboard />;
}


// ==========================================
// MAIN APP
// ==========================================

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/citizen/dashboard"
          element={
            <Protected roles={["CITIZEN"]}>
              <CitizenDashboardRoute />
            </Protected>
          }
        />

        <Route
          path="/citizen"
          element={
            <Navigate to="/citizen/dashboard" replace />
          }
        />

        <Route
          path="/dashboard"
          element={
            <Protected
              roles={["SUPER_ADMIN", ...OFFICIAL_ROLES]}
            >
              <DashboardRouter />
            </Protected>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
