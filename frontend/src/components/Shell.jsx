import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell, Search, Menu, ChevronLeft, ChevronRight, LogOut, User, X, CheckCheck, ChevronDown
} from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { Brand, LanguageSwitch } from "./Brand";
import { NOTIFICATION, ROLE, pick, formatDate } from "../i18n/labels";

function useOutside(ref, handler) {
  useEffect(() => {
    const fn = (e) => ref.current && !ref.current.contains(e.target) && handler();
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [ref, handler]);
}

function NotificationBell() {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));

  const load = useCallback(async () => {
    try {
      const res = await api.get("/notifications");
      setItems(res.data.notifications || []);
      setUnread(res.data.unread || 0);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, [load]);

  const text = (n) => {
    const fn = NOTIFICATION[n.event];
    if (!fn) return n.message;
    const [en, te] = fn(n.complaintId);
    return language === "te" ? te : en;
  };

  const markAll = async () => {
    try {
      await api.patch("/notifications/read-all");
      load();
    } catch { /* ignore */ }
  };

  const markOne = async (n) => {
    if (n.read) return;
    try {
      await api.patch(`/notifications/${n._id}/read`);
      load();
    } catch { /* ignore */ }
  };

  return (
    <div className="popover-wrap" ref={ref}>
      <button type="button" className="icon-btn bell" onClick={() => { setOpen(!open); if (!open) load(); }} aria-label={t("Notifications", "నోటిఫికేషన్లు")}>
        <Bell size={20} />
        {unread > 0 && <span className="dot-count">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="popover notif-panel">
          <header>
            <strong>{t("Notifications", "నోటిఫికేషన్లు")}</strong>
            {unread > 0 && (
              <button type="button" className="link-btn" onClick={markAll}>
                <CheckCheck size={14} /> {t("Mark all read", "అన్నీ చదివినవిగా గుర్తించు")}
              </button>
            )}
          </header>
          <div className="notif-list">
            {failed && <p className="muted pad">{t("Unable to load notifications.", "నోటిఫికేషన్లు లోడ్ కాలేదు.")}</p>}
            {!failed && items.length === 0 && <p className="muted pad">{t("You're all caught up.", "కొత్త నోటిఫికేషన్లు లేవు.")}</p>}
            {items.map((n) => (
              <button type="button" key={n._id} className={`notif ${n.read ? "" : "unread"}`} onClick={() => markOne(n)}>
                <span>{text(n)}</span>
                <small>{formatDate(n.createdAt, language, true)}</small>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Role-aware dashboard shell.
 * nav: [{ id, label, icon, badge? }]  (id "logout" is handled by onLogout)
 */
export default function Shell({ nav, active, onNavigate, crumbs = [], search, onSearch, children, accent = "citizen" }) {
  const { user, logout } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("gc_sidebar") === "1");
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  useOutside(menuRef, () => setMenu(false));

  useEffect(() => {
    localStorage.setItem("gc_sidebar", collapsed ? "1" : "0");
  }, [collapsed]);

  const doLogout = () => {
    if (!window.confirm(t("Are you sure you want to logout?", "మీరు లాగ్ అవుట్ కావాలనుకుంటున్నారా?"))) return;
    logout();
    navigate("/");
  };

  const go = (id) => {
    setDrawer(false);
    setMenu(false);
    if (id === "logout") return doLogout();
    onNavigate(id);
  };

  const initials = (user?.fullName || "U").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className={`shell accent-${accent} ${collapsed ? "is-collapsed" : ""}`}>
      {drawer && <div className="scrim" onClick={() => setDrawer(false)} />}
      <aside className={`sidebar ${drawer ? "open" : ""}`}>
        <div className="sidebar-top">
          <Brand light compact={collapsed} to="/" />
          <button type="button" className="icon-btn drawer-close" onClick={() => setDrawer(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <div className="role-chip">{pick(ROLE, user?.role, language)}</div>
        <nav aria-label="Dashboard">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.id}
                className={`nav-item ${active === item.id ? "active" : ""} ${item.id === "logout" ? "danger" : ""}`}
                onClick={() => go(item.id)}
                title={item.label}
              >
                <Icon size={18} />
                <span className="nav-label">{item.label}</span>
                {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
              </button>
            );
          })}
        </nav>
        <button type="button" className="collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Collapse sidebar">
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          <span className="nav-label">{t("Collapse", "కుదించు")}</span>
        </button>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <button type="button" className="icon-btn menu-btn" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu size={22} /></button>
          {onSearch ? (
            <div className="search">
              <Search size={16} />
              <input
                value={search || ""}
                onChange={(e) => onSearch(e.target.value)}
                placeholder={t("Search complaints, people, IDs…", "ఫిర్యాదులు, వ్యక్తులు, ఐడీల కోసం వెతకండి…")}
                aria-label="Search"
              />
            </div>
          ) : <div className="search-spacer" />}
          <div className="topbar-right">
            <LanguageSwitch />
            <NotificationBell />
            <div className="popover-wrap" ref={menuRef}>
              <button type="button" className="profile-btn" onClick={() => setMenu(!menu)}>
                <span className="avatar">{initials}</span>
                <span className="profile-name">
                  <b>{user?.fullName}</b>
                  <small>{pick(ROLE, user?.role, language)}</small>
                </span>
                <ChevronDown size={14} />
              </button>
              {menu && (
                <div className="popover menu-pop">
                  <button type="button" onClick={() => go("profile")}><User size={15} /> {t("My profile", "నా ప్రొఫైల్")}</button>
                  <button type="button" onClick={() => go("logout")}><LogOut size={15} /> {t("Logout", "లాగ్ అవుట్")}</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content">
          {crumbs.length > 0 && (
            <nav className="crumbs" aria-label="Breadcrumb">
              {crumbs.map((c, i) => (
                <span key={i}>{c}{i < crumbs.length - 1 ? <i> / </i> : null}</span>
              ))}
            </nav>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
