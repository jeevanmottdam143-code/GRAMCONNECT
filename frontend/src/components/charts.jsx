import React from "react";

// Lightweight SVG charts (no extra dependencies)

export function BarChart({ data, series, height = 220 }) {
  // data: [{label, a, b}] ; series: [{key, label, color}]
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => d[s.key] || 0)));
  const niceMax = Math.ceil(max / 5) * 5 || 5;
  const w = 520, padL = 32, padB = 26, padT = 10;
  const innerW = w - padL - 8;
  const innerH = height - padB - padT;
  const group = innerW / Math.max(1, data.length);
  const barW = Math.min(18, (group - 10) / series.length);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(niceMax * p));

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${w} ${height}`} role="img" preserveAspectRatio="xMidYMid meet">
        {ticks.map((tk) => {
          const y = padT + innerH - (tk / niceMax) * innerH;
          return (
            <g key={tk}>
              <line x1={padL} x2={w - 8} y1={y} y2={y} className="grid" />
              <text x={padL - 6} y={y + 4} textAnchor="end" className="axis">{tk}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const gx = padL + group * i + (group - barW * series.length) / 2;
          return (
            <g key={d.label}>
              {series.map((s, j) => {
                const v = d[s.key] || 0;
                const h = (v / niceMax) * innerH;
                return (
                  <rect key={s.key} x={gx + j * barW} y={padT + innerH - h} width={barW - 2} height={h} rx="3" fill={s.color}>
                    <title>{`${s.label}: ${v}`}</title>
                  </rect>
                );
              })}
              <text x={padL + group * i + group / 2} y={height - 8} textAnchor="middle" className="axis">{d.label}</text>
            </g>
          );
        })}
      </svg>
      <ul className="legend">
        {series.map((s) => (
          <li key={s.key}><i style={{ background: s.color }} />{s.label}</li>
        ))}
      </ul>
    </div>
  );
}

export function Donut({ items, centerValue, centerLabel, size = 170 }) {
  // items: [{label, value, color}]
  const total = items.reduce((a, b) => a + b.value, 0);
  const r = 62, c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 160 160" width={size} height={size} role="img">
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--line)" strokeWidth="18" />
        {total > 0 && items.map((it) => {
          const len = (it.value / total) * c;
          const el = (
            <circle
              key={it.label}
              cx="80" cy="80" r={r} fill="none" stroke={it.color} strokeWidth="18"
              strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset}
              transform="rotate(-90 80 80)"
            >
              <title>{`${it.label}: ${it.value}`}</title>
            </circle>
          );
          offset += len;
          return el;
        })}
        <text x="80" y="78" textAnchor="middle" className="donut-value">{centerValue}</text>
        <text x="80" y="96" textAnchor="middle" className="donut-label">{centerLabel}</text>
      </svg>
      <ul className="legend vertical">
        {items.map((it) => (
          <li key={it.label}>
            <i style={{ background: it.color }} />
            <span>{it.label}</span>
            <b>{total ? Math.round((it.value / total) * 100) : 0}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProgressRow({ label, value, total, tone = "green", right }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="progress-row">
      <div className="progress-top">
        <span>{label}</span>
        <b>{right ?? `${pct}%`}</b>
      </div>
      <div className="progress"><span className={`fill tone-${tone}`} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export const PALETTE = ["#174D35", "#237A50", "#806344", "#C9A24B", "#4F8FB5", "#8B6BB1", "#B5543F"];
