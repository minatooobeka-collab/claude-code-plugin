import React from "react";
import { AbsoluteFill, Sequence, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";

const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const GY = 820; // ground y
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, clamp);

/* ---------- fighters (original designs) ---------- */
type FP = { x: number; y?: number; flip?: boolean; s?: number; kind: "fire" | "water"; t: number; lean?: number; arm?: number; arm2?: number; wang?: number; glow?: string; legs?: number; weapon?: boolean };
const Fighter: React.FC<FP> = ({ x, y = GY, flip, s = 1, kind, t, lean = 0, arm = -20, arm2 = 10, wang = 0, glow, legs = 0, weapon = true }) => {
  const fire = kind === "fire";
  const col = fire ? "#7a1f1f" : "#14263f";
  const acc = fire ? "#e8742a" : "#3e8ef7";
  const sw = Math.sin(t / 6);
  const step = legs ? Math.sin(t / 5) * 22 * legs : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${lean})`} style={{ filter: glow ? `drop-shadow(0 0 22px ${glow})` : undefined }}>
      <path d={`M -10 -225 Q ${-70 - 16 * sw} -150 ${-120 - 28 * sw} ${-60 + 10 * sw} L -6 -110 Z`} fill={acc} opacity={0.92} />
      <line x1={0} y1={-120} x2={-28 - step} y2={0} stroke={col} strokeWidth={28} strokeLinecap="round" />
      <line x1={0} y1={-120} x2={34 + step} y2={0} stroke={col} strokeWidth={28} strokeLinecap="round" />
      <rect x={-34} y={-238} width={68} height={128} rx={24} fill={col} />
      <rect x={-34} y={-150} width={68} height={14} fill={acc} />
      <circle cx={4} cy={-270} r={30} fill="#e8c39e" />
      {fire ? <path d="M -26 -276 Q 0 -320 34 -280 L 34 -292 Q 0 -340 -28 -292 Z" fill="#f2f2f2" /> : <path d="M -26 -270 Q -20 -312 12 -306 Q 36 -300 34 -272 L 24 -286 Q 4 -298 -18 -282 Z" fill="#101820" />}
      {fire ? <rect x={-27} y={-284} width={62} height={8} fill={acc} /> : null}
      <circle cx={16} cy={-268} r={4} fill="#1a1a1a" />
      <g transform={`translate(0,-212) rotate(${arm2 + 10})`}><line x1={0} y1={0} x2={0} y2={82} stroke={col} strokeWidth={22} strokeLinecap="round" /></g>
      <g transform={`translate(0,-212) rotate(${arm})`}>
        <line x1={0} y1={0} x2={0} y2={86} stroke={col} strokeWidth={22} strokeLinecap="round" />
        <circle cx={0} cy={90} r={12} fill="#e8c39e" />
        {weapon ? (
          <g transform={`translate(0,90) rotate(${wang})`}>
            {fire ? (<><line x1={0} y1={-70} x2={0} y2={150} stroke="#5b3a1f" strokeWidth={9} strokeLinecap="round" /><circle cx={0} cy={158} r={16 + 3 * sw} fill="#ffb347" /></>) : (<><line x1={0} y1={-10} x2={0} y2={170} stroke="#dff0ff" strokeWidth={7} strokeLinecap="round" /><line x1={0} y1={-18} x2={0} y2={2} stroke="#222" strokeWidth={11} /></>)}
          </g>
        ) : null}
      </g>
    </g>
  );
};

/* ---------- backgrounds & effects ---------- */
const Sky: React.FC<{ a: string; b: string; sun?: number; sunC?: string }> = ({ a, b, sun = 0.62, sunC = "#ffd27a" }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${a} 0%, ${b} 100%)` }}>
    <div style={{ position: "absolute", left: 1300, top: 1080 * sun - 420, width: 260, height: 260, borderRadius: "50%", background: sunC, boxShadow: `0 0 160px 60px ${sunC}88` }} />
  </AbsoluteFill>
);
const Scenery: React.FC<{ t: number; dark?: string; fall?: boolean }> = ({ t, dark = "#1a1030", fall = true }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <path d={`M0 ${GY - 120} L200 ${GY - 420} L380 ${GY - 230} L620 ${GY - 520} L900 ${GY - 260} L1250 ${GY - 480} L1600 ${GY - 250} L1920 ${GY - 400} L1920 1080 L0 1080 Z`} fill={dark} opacity={0.75} />
    {fall ? (<g><rect x={140} y={GY - 440} width={120} height={440} fill="#e9f4ff" opacity={0.55} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={150 + i * 18} y={GY - 440 + ((t * 9 + i * 77) % 440)} width={6} height={70} fill="#fff" opacity={0.7} />)}</g>) : null}
    {[1500, 1580, 1660, 1740, 1820].map((x, i) => <rect key={i} x={x} y={GY - 520 - (i % 2) * 60} width={14} height={520} fill="#0d1a14" transform={`rotate(${Math.sin(t / 20 + i) * 1.5} ${x} ${GY})`} />)}
    <rect x={0} y={GY} width={1920} height={260} fill="#14101f" />
    <rect x={0} y={GY} width={1920} height={16} fill="#3a2f4d" />
    {new Array(14).fill(0).map((_, i) => <line key={i} x1={i * 150} y1={GY + 16} x2={i * 150} y2={1080} stroke="#241c33" strokeWidth={4} />)}
  </svg>
);
const Mist: React.FC<{ t: number; o?: number }> = ({ t, o = 0.35 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: ((i * 520 + t * (0.6 + i * 0.15)) % 2400) - 400, top: GY - 120 + (i % 3) * 40, width: 700, height: 160, borderRadius: "50%", background: "#dfe8ff", opacity: o, filter: "blur(50px)" }} />)}
  </AbsoluteFill>
);
const Ring: React.FC<{ x: number; y: number; p: number; c?: string; w?: number; r?: number }> = ({ x, y, p, c = "#fff", w = 10, r = 700 }) => p <= 0 || p >= 1 ? null : <div style={{ position: "absolute", left: x - r * p, top: y - r * p, width: r * p * 2, height: r * p * 2, borderRadius: "50%", border: `${w * (1 - p) + 1}px solid ${c}`, opacity: 1 - p }} />;
const Sparks: React.FC<{ x: number; y: number; p: number; c?: string; n?: number; seed?: string }> = ({ x, y, p, c = "#ffd66b", n = 24, seed = "sp" }) => p <= 0 || p >= 1 ? null : (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    {new Array(n).fill(0).map((_, i) => { const a = random(`${seed}a${i}`) * Math.PI * 2; const d = (60 + random(`${seed}d${i}`) * 380) * p; const l = 30 + random(`${seed}l${i}`) * 50; return <line key={i} x1={x + Math.cos(a) * d} y1={y + Math.sin(a) * d} x2={x + Math.cos(a) * (d + l * (1 - p))} y2={y + Math.sin(a) * (d + l * (1 - p))} stroke={c} strokeWidth={5} strokeLinecap="round" opacity={1 - p} />; })}
  </svg>
);
const Flash: React.FC<{ p: number; c?: string }> = ({ p, c = "#fff" }) => <AbsoluteFill style={{ background: c, opacity: p <= 0 || p >= 1 ? 0 : (1 - p) * 0.95 }} />;
const Flame: React.FC<{ x0: number; y0: number; x1: number; y1: number; p: number; t: number }> = ({ x0, y0, x1, y1, p, t }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, filter: "blur(2px)" }}>
    {new Array(46).fill(0).map((_, i) => { const f = i / 46; if (f > p) return null; const jx = Math.sin(t / 3 + i) * 14, jy = Math.cos(t / 4 + i * 2) * 14; return <circle key={i} cx={x0 + (x1 - x0) * f + jx} cy={y0 + (y1 - y0) * f + jy} r={16 + f * 48} fill={i % 3 === 0 ? "#fff0a0" : i % 3 === 1 ? "#ffa030" : "#ff5a1a"} opacity={0.85} />; })}
  </svg>
);
const WaterDisk: React.FC<{ x: number; y: number; r: number; t: number; c?: string }> = ({ x, y, r, t, c = "#7cc0ff" }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <circle cx={x} cy={y} r={r} fill={`${c}22`} />
    {[0, 1, 2].map((i) => <circle key={i} cx={x} cy={y} r={r - i * 24} fill="none" stroke={c} strokeWidth={14 - i * 3} strokeDasharray={`${r * 1.4} ${r * 1.1}`} transform={`rotate(${t * (14 + i * 6)} ${x} ${y})`} strokeLinecap="round" />)}
  </svg>
);
const Particles: React.FC<{ t: number; c: string; n?: number; seed: string; up?: boolean; o?: number }> = ({ t, c, n = 30, seed, up = true, o = 0.7 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {new Array(n).fill(0).map((_, i) => { const x = random(`${seed}x${i}`) * 1920; const sp = 0.8 + random(`${seed}s${i}`) * 2.4; const y = up ? 1100 - ((t * sp + random(`${seed}y${i}`) * 1100) % 1200) : ((t * sp + random(`${seed}y${i}`) * 1100) % 1200) - 50; const z = 5 + random(`${seed}z${i}`) * 11; return <div key={i} style={{ position: "absolute", left: x, top: y, width: z, height: z, borderRadius: "50%", background: c, opacity: o, filter: "blur(1.5px)" }} />; })}
  </AbsoluteFill>
);
const Eye: React.FC<{ x: number; y: number; c: string; t: number; w?: number; slit?: boolean }> = ({ x, y, c, t, w = 420, slit }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <ellipse cx={x} cy={y} rx={w / 2} ry={w / 5} fill="#f4efe6" />
    <ellipse cx={x + Math.sin(t / 15) * 14} cy={y} rx={slit ? w / 9 : w / 7} ry={w / 5.5} fill={c} />
    <ellipse cx={x + Math.sin(t / 15) * 14} cy={y} rx={slit ? 8 : w / 18} ry={w / 6.5} fill="#0a0a0a" />
    <path d={`M ${x - w / 2} ${y} Q ${x} ${y - w / 3} ${x + w / 2} ${y}`} stroke="#111" strokeWidth={14} fill="none" />
  </svg>
);

/* ---------- camera ---------- */
const Cam: React.FC<{ children: React.ReactNode; z?: number; x?: number; y?: number; rot?: number; shake?: number; t: number }> = ({ children, z = 1, x = 0, y = 0, rot = 0, shake = 0, t }) => (
  <AbsoluteFill style={{ transform: `translate(${x + Math.sin(t * 2.3) * shake}px, ${y + Math.cos(t * 3.1) * shake}px) scale(${z}) rotate(${rot}deg)`, transformOrigin: "50% 70%" }}>{children}</AbsoluteFill>
);

/* ---------- scenes (t = local frame, 0..299) ---------- */
type SC = { t: number };
const S1: React.FC<SC> = ({ t }) => (
  <Cam t={t} z={ip(t, [0, 300], [1, 1.35])} x={ip(t, [0, 300], [0, -120])}>
    <Sky a="#2b1450" b="#ff9a4a" /><Scenery t={t} />
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}><Fighter x={520} s={0.3} kind="water" t={t} weapon /><Fighter x={1400} s={0.3} flip kind="fire" t={t} /></svg>
    <Mist t={t} /><Particles t={t} c="#ffe3a0" n={22} seed="s1" o={0.5} />
  </Cam>
);
const S2: React.FC<SC> = ({ t }) => (
  <Cam t={t} z={ip(t, [0, 300], [1.0, 1.1])}>
    <Sky a="#1d2f66" b="#7fb0ff" sunC="#cfe6ff" /><Scenery t={t} />
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}><Fighter x={ip(t, [0, 270, 300], [200, 1000, 1020])} s={1.15} kind="water" t={t} legs={t < 270 ? 1 : 0} lean={3} arm={-8} wang={-6} glow="#3e8ef788" /></svg>
    <Mist t={t} o={0.5} /><Particles t={t} c="#bfe0ff" n={20} seed="s2" up={false} o={0.5} />
  </Cam>
);
const S3: React.FC<SC> = ({ t }) => {
  const smoke = ip(t, [10, 90], [0, 1]);
  const rise = ip(t, [20, 80], [260, 0]);
  return (
    <Cam t={t} z={ip(t, [0, 300], [1.05, 1.2])} y={ip(t, [0, 300], [40, 0])} shake={t > 20 && t < 80 ? 6 : 0}>
      <Sky a="#3a0f16" b="#ff6a3a" sunC="#ffb26b" /><Scenery t={t} dark="#2a0e12" />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={1180} y={GY - 260 + rise} width={420} height={400} rx={30} fill="#4a3a36" /><rect x={1180} y={GY - 260 + rise} width={420} height={34} fill="#6a5650" />
        <Fighter x={1390} y={GY - 260 + rise} s={1.25} flip kind="fire" t={t} arm={-100} arm2={-100} weapon={false} glow="#ff7a2a99" />
      </svg>
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 1390 - 330 * smoke + i * 110 * smoke, top: GY - 160 - (i % 2) * 80, width: 360 * smoke + 80, height: 360 * smoke + 80, borderRadius: "50%", background: "#eee", opacity: (1 - smoke) * 0.9, filter: "blur(30px)" }} />)}
      <Particles t={t} c="#ffb347" n={26} seed="s3" o={0.6} />
    </Cam>
  );
};
const S4: React.FC<SC> = ({ t }) => {
  const k = Math.floor(t / 60) % 5;
  return (
    <AbsoluteFill style={{ background: "#07090d" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0, 52% 0, 48% 100%, 0 100%)", background: "linear-gradient(#0d2a52,#183e78)" }}><Eye x={460} y={540} c="#2d6fe0" t={t} />{k === 2 ? <Fighter x={460} y={900} s={1.3} kind="water" t={t} arm={-170} weapon={false} /> : null}</div>
      <div style={{ position: "absolute", inset: 0, clipPath: "polygon(52% 0, 100% 0, 100% 100%, 48% 100%)", background: "linear-gradient(#4a1212,#8a2a1a)" }}><Eye x={1460} y={540} c="#e8a21c" t={t + 10} slit /></div>
      <div style={{ position: "absolute", left: "50%", top: 0, width: 6, height: "100%", background: "#fff", transform: "skewX(-4deg)", opacity: 0.8 }} />
      <div style={{ position: "absolute", left: ip(t, [0, 300], [-100, 2100]), top: 200 + Math.sin(t / 10) * 80, width: 40, height: 22, borderRadius: "50% 0", background: "#7aa86a", transform: `rotate(${t * 6}deg)` }} />
      <Ring x={960} y={540} p={ip(t, [260, 300], [0, 1])} />
    </AbsoluteFill>
  );
};
const S5: React.FC<SC> = ({ t }) => {
  const lunge = ip(t, [30, 60], [0, 1]);
  const back = ip(t, [100, 150], [0, 1]);
  const ax = 500 + 340 * lunge - 220 * back, bx = 1420 - 340 * lunge + 220 * back;
  const hit = ip(t, [60, 120], [0, 1]);
  return (
    <Cam t={t} z={1.1} rot={ip(t, [60, 200], [0, -4])} shake={t > 58 && t < 80 ? 12 : 0}>
      <Sky a="#241a40" b="#ff9a5a" /><Scenery t={t} /><Mist t={t} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Fighter x={ax} s={1.2} kind="water" t={t} lean={ip(t, [30, 60], [0, 18])} arm={-95} wang={-4} legs={lunge > 0 && lunge < 1 ? 1 : 0} glow="#3e8ef788" />
        <Fighter x={bx} s={1.2} flip kind="fire" t={t} lean={ip(t, [30, 60], [0, 12])} arm={-88} arm2={-60} weapon={false} glow="#ff7a2a88" />
      </svg>
      <Sparks x={960} y={GY - 250} p={hit} seed="c5" n={34} /><Ring x={960} y={GY - 250} p={hit} c="#ffe9a8" />
      <Flash p={ip(t, [60, 80], [0, 1])} />
    </Cam>
  );
};
const S6: React.FC<SC> = ({ t }) => {
  const p = ip(t, [30, 130], [0, 1]);
  const meet = ip(t, [110, 300], [0, 1]);
  return (
    <Cam t={t} z={1.05} shake={t > 120 && t < 220 ? 5 : 0}>
      <Sky a="#2a0f2a" b="#ff7a3a" /><Scenery t={t} dark="#2a0e18" />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Fighter x={1500} s={1.2} flip kind="fire" t={t} lean={-8} arm={-85} weapon={false} glow="#ff7a2a" />
        <Fighter x={420} y={GY - ip(t, [70, 120], [0, 80])} s={1.2} kind="water" t={t} arm={-150} wang={20} glow="#3e8ef7" />
      </svg>
      <Flame x0={1380} y0={GY - 290} x1={ip(t, [30, 130], [1380, 700])} y1={GY - 260} p={p} t={t} />
      {t > 70 ? <WaterDisk x={620} y={GY - 280} r={ip(t, [70, 120], [20, 170])} t={t} /> : null}
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: 640 + i * 40 - 120, top: GY - 360 - i * 30, width: 300 * meet + 60, height: 300 * meet + 60, borderRadius: "50%", background: "#fff", opacity: meet * 0.45 * (1 - meet * 0.5), filter: "blur(40px)" }} />)}
      <Sparks x={820} y={GY - 260} p={ip(t, [120, 200], [0, 1])} c="#ffcf80" seed="s6" />
    </Cam>
  );
};
const S7: React.FC<SC> = ({ t }) => {
  const still = ip(t, [30, 60], [0, 1]);
  const snap = ip(t, [280, 300], [0, 1]);
  return (
    <Cam t={t} z={ip(t, [0, 280], [1.0, 1.2])} rot={ip(t, [0, 280], [-2, 2])}>
      <AbsoluteFill style={{ filter: `grayscale(${0.6 * still * (1 - snap)}) saturate(${1 - 0.3 * still})` }}>
        <Sky a="#0b1a2e" b="#5f8fc4" sunC="#cfe6ff" /><Scenery t={0} dark="#0b1522" fall={false} />
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <rect x={0} y={GY} width={1920} height={260} fill="#0f2a4a" opacity={0.85} />
          {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={620} cy={GY + 40} rx={ip(((t + i * 70) % 280), [0, 280], [20, 520])} ry={ip(((t + i * 70) % 280), [0, 280], [6, 110])} fill="none" stroke="#9cc8ff" strokeWidth={4} opacity={1 - ((t + i * 70) % 280) / 280} />)}
          {new Array(50).fill(0).map((_, i) => <circle key={i} cx={100 + random(`d${i}`) * 1700} cy={200 + random(`dy${i}`) * 560} r={4 + random(`dr${i}`) * 7} fill="#cfe6ff" opacity={0.75} />)}
          <Fighter x={620} s={1.25} kind="water" t={0} arm={-20} wang={-5} glow="#7fb7ff" />
          <Fighter x={1350} s={1.25} flip kind="fire" t={t * (1 - still)} arm={-60} weapon={false} />
        </svg>
      </AbsoluteFill>
      <Flash p={ip(t, [280, 300], [0, 1])} c="#cfe6ff" />
    </Cam>
  );
};
const S8: React.FC<SC> = ({ t }) => {
  const inflow = ip(t, [20, 160], [0, 1]);
  return (
    <Cam t={t} z={ip(t, [0, 300], [1.0, 1.35])} y={ip(t, [0, 300], [0, 120])}>
      <Sky a="#0f2410" b="#6a8a2a" sunC="#d6f06a" /><Scenery t={t} dark="#0f2410" />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {new Array(7).fill(0).map((_, i) => <polygon key={i} points="0,0 60,-20 90,30 30,60" fill="#5a5048" transform={`translate(${300 + i * 220}, ${GY - ip(t, [30, 200], [0, 120 + (i % 3) * 90])}) rotate(${t * (0.5 + i * 0.1)})`} />)}
        <Fighter x={960} s={1.4} flip kind="fire" t={t} arm={-100} arm2={-100} weapon={false} glow={`rgba(182,214,59,${0.4 + 0.5 * inflow})`} />
        {t > 100 ? <g><ellipse cx={985} cy={GY - 390} rx={30} ry={11} fill="#e58a1f" /><ellipse cx={985} cy={GY - 390} rx={7} ry={11} fill="#111" /></g> : null}
      </svg>
      {new Array(40).fill(0).map((_, i) => { const a = random(`sg${i}`) * 6.28; const r0 = 900; const r = r0 * (1 - ((t * 0.012 + random(`sr${i}`)) % 1) * inflow - (1 - inflow) * 0); return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * r, top: GY - 300 + Math.sin(a) * r * 0.6, width: 10, height: 10, borderRadius: "50%", background: i % 2 ? "#e8f06a" : "#ffb347", opacity: 0.85 }} />; })}
      <Ring x={960} y={GY - 300} p={ip(t, [200, 270], [0, 1])} c="#e8f06a" />
    </Cam>
  );
};
const S9: React.FC<SC> = ({ t }) => {
  const dash = ip(t, [240, 262], [0, 1]);
  return (
    <Cam t={t} z={1.2} rot={ip(t, [0, 240], [-3, 3])}>
      <Sky a="#04122e" b="#1d5fa8" sunC="#47d4ff" /><Scenery t={t} dark="#071a3a" />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Fighter x={ip(t, [240, 270], [760, 1150])} s={1.5} kind="water" t={t} arm={-20} wang={-4} glow="#47d4ff" />
        {t < 240 ? <g transform={`translate(${760 + 44}, ${GY - 380})`}><path d="M -18 -2 q 9 -14 18 0 q 9 14 18 0" stroke="#47d4ff" strokeWidth={6} fill="none" /></g> : null}
        <Fighter x={1450} s={1.3} flip kind="fire" t={t} arm={-70} weapon={false} />
        <g opacity={0.6} stroke="#47d4ff" strokeWidth={3} fill="none"><circle cx={1450} cy={GY - 340} r={60} /><line x1={1450} y1={GY - 280} x2={1450} y2={GY - 130} /><line x1={1450} y1={GY - 240} x2={1380} y2={GY - 180} /><line x1={1450} y1={GY - 240} x2={1520} y2={GY - 200} /></g>
      </svg>
      {[0, 1, 2].map((i) => <Ring key={i} x={760} y={GY - 200} p={((t + i * 40) % 120) / 120} c="#47d4ff" r={520} />)}
      <Particles t={t} c="#47d4ff" n={30} seed="s9" o={0.55} />
      <AbsoluteFill style={{ background: "#47d4ff", opacity: dash * 0.5 }} />
    </Cam>
  );
};
const S10: React.FC<SC> = ({ t }) => {
  const grow = ip(t, [10, 130], [10, 150]);
  const hit = ip(t, [150, 240], [0, 1]);
  const ax = ip(t, [100, 150], [1500, 1180]), bx = ip(t, [100, 150], [420, 740]);
  return (
    <Cam t={t} z={ip(t, [150, 300], [1.15, 0.9])} shake={t > 148 && t < 200 ? 16 : 0}>
      <Sky a="#1a0e34" b="#ff8a4a" /><Scenery t={t} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <rect key={i} x={560 + i * 80} y={GY - 6 + (hit > 0 ? -hit * 520 * (0.4 + (i % 4) * 0.2) + hit * hit * 700 : 0)} width={70} height={22} fill="#5a4636" transform={hit > 0 ? `rotate(${hit * (i - 5) * 40} ${600 + i * 80} ${GY})` : ""} />)}
        <Fighter x={bx} s={1.2} kind="water" t={t} lean={10} arm={-110} wang={30} glow="#3e8ef7" />
        <Fighter x={ax} s={1.2} flip kind="fire" t={t} lean={-6} arm={-120} weapon={false} glow="#ff7a2a" />
        <g transform={`translate(${ax - 90}, ${GY - 330})`}>
          <circle r={grow} fill="#bfe7ff" opacity={0.9} />{[0, 1, 2, 3].map((i) => <circle key={i} r={grow * (0.35 + i * 0.2)} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="30 22" transform={`rotate(${t * (18 + i * 7)})`} />)}
        </g>
        {new Array(16).fill(0).map((_, i) => { const f = i / 16; return <circle key={i} cx={bx + 120 + f * 330 * ip(t, [100, 150], [0.2, 1])} cy={GY - 320 + Math.sin(t / 6 + i * 0.7) * 70 * (0.3 + f)} r={20 + f * 60} fill={i % 2 ? "#4aa0ff" : "#9cd0ff"} opacity={0.85} />; })}
      </svg>
      <Ring x={960} y={GY - 320} p={hit} c="#fff" w={30} r={1400} /><Ring x={960} y={GY - 320} p={Math.max(0, hit - 0.15) / 0.85} c="#ffd27a" w={20} r={1200} />
      <Flash p={ip(t, [150, 185], [0, 1])} />
    </Cam>
  );
};
const S11: React.FC<SC> = ({ t }) => (
  <Cam t={t} z={ip(t, [0, 300], [1.0, 1.15])} x={ip(t, [0, 300], [60, -60])}>
    <Sky a="#3a2236" b="#ffb36a" sunC="#ffd9a0" /><Scenery t={t} dark="#2a1a2a" />
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <Fighter x={560} s={1.15} kind="water" t={t} lean={4} arm={-5} wang={ip(t, [150, 230], [-4, 20])} />
      <Fighter x={1360} s={1.15} flip kind="fire" t={t} lean={ip(t, [0, 120], [10, -2])} arm={-20} weapon={false} />
    </svg>
    <Mist t={t} o={0.5} /><Particles t={t} c="#ffd9a0" n={34} seed="s11" up={false} o={0.55} />
    <AbsoluteFill style={{ background: "#b08a6a", opacity: ip(t, [0, 150], [0.4, 0]) }} />
  </Cam>
);
const S12: React.FC<SC> = ({ t }) => {
  const fade = ip(t, [200, 270], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#07050c" }}>
      <Cam t={t} z={ip(t, [0, 300], [1.2, 0.85])} y={ip(t, [0, 300], [120, -40])}>
        <Sky a="#1a1030" b="#ff9d3c" sun={0.78} sunC="#ffcf80" /><Scenery t={t} dark="#0d0816" />
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}><Fighter x={640} s={0.45} kind="water" t={0} /><Fighter x={1280} s={0.45} flip kind="fire" t={0} /></svg>
      </Cam>
      <AbsoluteFill style={{ background: "#07050c", opacity: fade * 0.85 }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: FONT, textAlign: "center", opacity: fade }}>
        <div style={{ fontSize: 110, fontWeight: 900, letterSpacing: 4 }}>ОГОНЬ vs ВОДА</div>
        <div style={{ fontSize: 56, marginTop: 24, color: "#ffcf80" }}>Кто сильнее? Пиши в комментариях</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SCENES: { C: React.FC<SC>; title: string; vo: string }[] = [
  { C: S1, title: "Долина перед боем", vo: "Два мира. Два пути — огонь и вода. И одна долина, где им суждено встретиться." },
  { C: S2, title: "Мечник воды", vo: "Мечник воды. Он не говорит лишнего." },
  { C: S3, title: "Мудрец огня", vo: "Мудрец огня. Он знает, что такое сила… и умеет красиво появляться." },
  { C: S4, title: "Лицом к лицу", vo: "Тишина. Один вдох. И — начали." },
  { C: S5, title: "Первое столкновение", vo: "" },
  { C: S6, title: "Огонь против воды", vo: "Огонь против воды. Старо как мир. Но кто кого поглотит?" },
  { C: S7, title: "Штиль", vo: "Одиннадцатая форма. Штиль." },
  { C: S8, title: "Режим мудреца", vo: "Но мудрец огня — не просто боец. Он слышит саму природу." },
  { C: S9, title: "Метка и Прозрачный мир", vo: "Метка. Прозрачный мир. Теперь он видит каждое движение." },
  { C: S10, title: "Финальные удары", vo: "Вихрь против потока. Последний удар — один на двоих!" },
  { C: S11, title: "Тишина после удара", vo: "Ни победителя. Ни проигравшего. Только два воина, которые узнали друг друга." },
  { C: S12, title: "Финал", vo: "А как думаешь ты — кто бы победил? Пиши в комментариях." },
];

const Overlay: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = ip(f, [0, 12, durationInFrames - 12, durationInFrames], [0, 1, 1, 0]);
  const chip = ip(f, [0, 15, 75, 95], [0, 1, 1, 0]);
  const sc = SCENES[i];
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: o, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 60, top: 50, opacity: chip, background: "#000a", borderLeft: "6px solid #ffcf80", padding: "10px 22px", color: "#fff", fontSize: 42, fontWeight: 700 }}>{i + 1}. {sc.title}</div>
      {sc.vo ? <div style={{ position: "absolute", left: 120, right: 120, bottom: 60, textAlign: "center", color: "#fff", fontSize: 50, lineHeight: 1.3, fontWeight: 600, textShadow: "0 3px 12px #000, 0 0 4px #000", opacity: ip(f, [25, 45], [0, 1]) }}>{sc.vo}</div> : null}
    </AbsoluteFill>
  );
};

const SceneWrap: React.FC<{ i: number }> = ({ i }) => {
  const t = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const C = SCENES[i].C;
  const fade = i === 0 ? ip(t, [0, 20], [0, 1]) : ip(t, [0, 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: fade * ip(t, [durationInFrames - 8, durationInFrames], [1, i === 11 ? 1 : 0.6]) }}><C t={t} /></AbsoluteFill>
      <Overlay i={i} />
    </AbsoluteFill>
  );
};

export const FIGHT_FRAMES = 12 * 300;
export const Fight: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map((_, i) => <Sequence key={i} from={i * 300} durationInFrames={300} premountFor={30}><SceneWrap i={i} /></Sequence>)}
  </AbsoluteFill>
);
