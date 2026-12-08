import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth, dashboardPath } from "./context/AuthContext";
import { useLanguage } from "./context/LanguageContext";
import Home from "./pages/Home";
import { Login, Register } from "./pages/Auth";
import Track from "./pages/Track";
import CitizenDashboard from "./dashboards/Citizen";
import WardDashboard from "./dashboards/Ward";
import PanchayatDashboard from "./dashboards/Panchayat";
import DepartmentDashboard from "./dashboards/Department";
import SuperAdminDashboard from "./dashboards/SuperAdmin";
import { Loading } from "./components/ui";

const OFFICIAL_ROLES = ["WARD_MEMBER", "PANCHAYAT_SECRETARY", "SARPANCH", "DEPARTMENT_OFFICER"];

function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) return <Loading label={t("Loading secure workspace…", "సురక్షిత వర్క్‌స్పేస్ లోడ్ అవుతోంది…")} />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={dashboardPath(user)} replace />;
  return children;
}

function DashboardRouter() {
  const { user } = useAuth();
  switch (user.role) {
    case "SUPER_ADMIN": return <SuperAdminDashboard />;
    case "WARD_MEMBER": return <WardDashboard />;
    case "PANCHAYAT_SECRETARY":
    case "SARPANCH": return <PanchayatDashboard />;
    case "DEPARTMENT_OFFICER": return <DepartmentDashboard />;
    default: return <Navigate to="/" replace />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/track" element={<Track />} />
        <Route path="/citizen/dashboard" element={<Protected roles={["CITIZEN"]}><CitizenDashboard /></Protected>} />
        <Route path="/citizen" element={<Navigate to="/citizen/dashboard" replace />} />
        <Route path="/dashboard" element={<Protected roles={["SUPER_ADMIN", ...OFFICIAL_ROLES]}><DashboardRouter /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
