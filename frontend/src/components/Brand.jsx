import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

export function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#174D35" />
      <circle cx="24" cy="24" r="20" fill="none" stroke="#C9A24B" strokeWidth="1.2" />
      <path d="M24 36V22" stroke="#F7F5ED" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M24 26c-6 0-9-3-9-8 6 0 9 3 9 8z" fill="#5FB88A" />
      <path d="M24 22c0-5 3-8 9-8 0 5-3 8-9 8z" fill="#8FD3AE" />
      <path d="M13 37h22" stroke="#C9A24B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Brand({ to = "/", light = false, compact = false }) {
  const { t } = useLanguage();
  return (
    <Link to={to} className={`brand ${light ? "brand-light" : ""}`}>
      <Logo />
      {!compact && (
        <span className="brand-text">
          <strong>GRAM CONNECT</strong>
          <small>{t("Digital Village Governance", "డిజిటల్ గ్రామ పాలన")}</small>
        </span>
      )}
    </Link>
  );
}

export function LanguageSwitch({ className = "" }) {
  const { language, setLanguage } = useLanguage();
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label="Language">
      <button type="button" className={language === "en" ? "on" : ""} onClick={() => setLanguage("en")}>EN</button>
      <button type="button" className={language === "te" ? "on" : ""} onClick={() => setLanguage("te")}>తెలుగు</button>
    </div>
  );
}

// Original village illustration (no external images)
export function VillageIllustration({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 640 420" role="img" aria-label="Village illustration" preserveAspectRatio="xMaxYMax slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CFE8DA" />
          <stop offset="1" stopColor="#F7F5ED" />
        </linearGradient>
        <linearGradient id="hill1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6DAE86" />
          <stop offset="1" stopColor="#3E8A5E" />
        </linearGradient>
      </defs>
      <rect width="640" height="420" fill="url(#sky)" />
      <circle cx="520" cy="80" r="38" fill="#F3D98B" opacity=".9" />
      <path d="M0 250 Q120 170 240 235 T480 220 T640 240 V420 H0Z" fill="#A9D3B8" />
      <path d="M0 290 Q160 220 320 280 T640 270 V420 H0Z" fill="url(#hill1)" />
      {/* Panchayat building */}
      <g transform="translate(205 205)">
        <rect x="0" y="40" width="190" height="75" fill="#F2E8D2" />
        <rect x="-8" y="30" width="206" height="14" fill="#806344" />
        <path d="M-8 30 L95 -8 L198 30Z" fill="#A0522D" />
        <rect x="14" y="58" width="26" height="30" fill="#6A8F7C" />
        <rect x="58" y="58" width="26" height="30" fill="#6A8F7C" />
        <rect x="106" y="58" width="26" height="30" fill="#6A8F7C" />
        <rect x="150" y="68" width="28" height="47" fill="#806344" />
        <rect x="45" y="12" width="100" height="22" rx="3" fill="#174D35" />
        <text x="95" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#F7F5ED" fontFamily="sans-serif">PANCHAYAT</text>
        <rect x="93" y="-26" width="2.5" height="26" fill="#5b4630" />
        <path d="M95.5 -26 h22 v12 h-22z" fill="#E08A3C" />
      </g>
      {/* Banyan tree */}
      <g transform="translate(70 170)">
        <rect x="52" y="70" width="16" height="85" fill="#6B4A2B" />
        <circle cx="60" cy="52" r="52" fill="#2F7A4D" />
        <circle cx="26" cy="72" r="34" fill="#3E8E5C" />
        <circle cx="96" cy="70" r="36" fill="#3E8E5C" />
        <circle cx="62" cy="30" r="30" fill="#4BA06B" />
      </g>
      {/* Coconut palms */}
      {[[520, 215], [572, 232]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 110 Q4 60 -2 20" stroke="#6B4A2B" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M-2 20 Q-34 4 -46 24 M-2 20 Q28 0 48 18 M-2 20 Q-24 -10 -34 -6 M-2 20 Q20 -14 34 -8" stroke="#2F7A4D" strokeWidth="6" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* Fields and path */}
      <path d="M0 360 Q200 320 420 350 T640 340 V420 H0Z" fill="#8CC29E" />
      <path d="M250 420 Q290 360 300 325 L330 325 Q340 365 400 420Z" fill="#E4D2A8" />
      <g stroke="#5FA578" strokeWidth="2" opacity=".7">
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M${20 + i * 26} 410 Q${40 + i * 26} 385 ${20 + i * 26} 365`} fill="none" />
        ))}
      </g>
      {/* Villagers */}
      {[[120, 355, "#B5543F"], [150, 360, "#4F8FB5"], [470, 360, "#C9A24B"]].map(([x, y, c]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle cx="0" cy="-26" r="7" fill="#8A5A3C" />
          <path d="M-9 0 Q-9 -20 0 -20 Q9 -20 9 0Z" fill={c} />
        </g>
      ))}
    </svg>
  );
}
