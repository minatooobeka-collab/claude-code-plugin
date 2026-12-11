import React from "react";
import { AbsoluteFill, Sequence, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SHOTS, SHOT_SECONDS, Shot } from "./shots";

const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const Embers: React.FC<{ color: string; count: number; seed: string }> = ({ color, count, seed }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {new Array(count).fill(0).map((_, i) => {
        const x = random(`${seed}x${i}`) * 100;
        const speed = 0.25 + random(`${seed}s${i}`) * 0.6;
        const size = 6 + random(`${seed}z${i}`) * 14;
        const y = 110 - ((frame * speed + random(`${seed}y${i}`) * 110) % 120);
        return <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: size, height: size, borderRadius: "50%", background: color, opacity: 0.55, filter: "blur(2px)" }} />;
      })}
    </AbsoluteFill>
  );
};

const Ripples: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      {[0, 1, 2, 3].map((i) => {
        const p = ((frame + i * 45) % 180) / 180;
        return <div key={i} style={{ position: "absolute", width: 100 + p * 900, height: 100 + p * 900, borderRadius: "50%", border: `4px solid ${color}`, opacity: 1 - p }} />;
      })}
    </AbsoluteFill>
  );
};

const FrameArt: React.FC<{ shot: Shot; index: number }> = ({ shot, index }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [1.0, 1.12]);
  const k = shot.kind;
  const fire = k === "jiraiya" || k === "fire" || k === "clash" || k === "sage" || k === "faceoff";
  const water = k === "giyu" || k === "fire" || k === "calm" || k === "mark" || k === "clash" || k === "faceoff";
  const split = k === "faceoff" || k === "fire";
  return (
    <div style={{ position: "relative", width: 1100, height: 619, borderRadius: 20, overflow: "hidden", border: `3px solid ${shot.accent}55`, boxShadow: `0 0 80px ${shot.accent}33` }}>
      <AbsoluteFill style={{ transform: `scale(${drift})`, background: split ? `linear-gradient(100deg, ${shot.accent2} 0 50%, ${shot.accent} 50% 100%)` : `radial-gradient(circle at 50% 70%, ${shot.accent}66, ${shot.accent2} 70%)` }} />
      {water ? <Ripples color={k === "mark" ? "#47d4ff" : "#9cc8ff"} /> : null}
      {fire ? <Embers color={k === "sage" ? "#b6d63b" : "#ffb347"} count={26} seed={`e${index}`} /> : null}
      {k === "wide" || k === "outro" || k === "after" ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end" }}>
          <div style={{ width: "100%", height: 150, background: "#0a0710", clipPath: "polygon(0 100%, 0 55%, 25% 40%, 45% 60%, 70% 35%, 100% 55%, 100% 100%)" }} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: "#ffffffcc", fontFamily: FONT, textAlign: "center" }}>
        <div style={{ fontSize: 34, letterSpacing: 6, textTransform: "uppercase", opacity: 0.9 }}>Место для AI-клипа</div>
        <div style={{ fontSize: 26, marginTop: 10, opacity: 0.75 }}>шот {index + 1} · 10 секунд</div>
      </AbsoluteFill>
    </div>
  );
};

const Scene: React.FC<{ shot: Shot; index: number }> = ({ shot, index }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const fade = interpolate(frame, [0, 12, durationInFrames - 12, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slide = interpolate(enter, [0, 1], [40, 0]);
  const voIn = interpolate(frame, [30, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#0b0d12", color: "#e8ecf2", fontFamily: FONT, opacity: fade }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 20% 20%, ${shot.accent}22, transparent 55%)` }} />
      <div style={{ position: "absolute", left: 60, top: 40, display: "flex", gap: 24, alignItems: "baseline" }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: shot.accent }}>ШОТ {String(index + 1).padStart(2, "0")}</div>
        <div style={{ fontSize: 34, color: "#9aa6b6", fontVariantNumeric: "tabular-nums" }}>{shot.time}</div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 130, transform: `scale(${0.92 + 0.08 * enter})`, transformOrigin: "left top", opacity: enter }}>
        <FrameArt shot={shot} index={index} />
      </div>
      <div style={{ position: "absolute", left: 1210, top: 130, width: 650, transform: `translateY(${slide}px)`, opacity: enter }}>
        <div style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.1 }}>{shot.title}</div>
        <div style={{ fontSize: 34, color: "#c4ccd8", lineHeight: 1.4, marginTop: 24 }}>{shot.desc}</div>
        <div style={{ marginTop: 36, fontSize: 28, color: shot.accent, borderLeft: `4px solid ${shot.accent}`, paddingLeft: 16 }}>Камера: {shot.camera}</div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 790, minHeight: 130, opacity: voIn, textAlign: "center", fontSize: 44, lineHeight: 1.35, fontStyle: "italic", color: "#f3e6bd" }}>
        {shot.vo ? `«${shot.vo}»` : "[без голоса — только звуки боя]"}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 50, display: "flex", gap: 8 }}>
        {SHOTS.map((s, i) => (
          <div key={i} style={{ flex: 1, height: 10, borderRadius: 5, background: i < index ? "#566275" : i === index ? s.accent : "#232b37" }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const TOTAL_FRAMES = SHOTS.length * SHOT_SECONDS * 30;

export const Animatic: React.FC = () => {
  const { fps } = useVideoConfig();
  const len = SHOT_SECONDS * fps;
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={i * len} durationInFrames={len} premountFor={fps}>
          <Scene shot={s} index={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
