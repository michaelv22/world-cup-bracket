import React, { useState, useRef, useCallback, useMemo } from "react";
import * as htmlToImage from "html-to-image";

// ── Data ──────────────────────────────────────────────────────────────────────
const TEAMS = {
  "South Africa": "🇿🇦", Canada: "🇨🇦", Brazil: "🇧🇷", Japan: "🇯🇵",
  Germany: "🇩🇪", Paraguay: "🇵🇾", Netherlands: "🇳🇱", Morocco: "🇲🇦",
  "Ivory Coast": "🇨🇮", Norway: "🇳🇴", France: "🇫🇷", Sweden: "🇸🇪",
  Mexico: "🇲🇽", Ecuador: "🇪🇨", England: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "DR Congo": "🇨🇩",
  Belgium: "🇧🇪", Senegal: "🇸🇳", USA: "🇺🇸", "Bosnia and Herzegovina": "🇧🇦",
  Spain: "🇪🇸", Austria: "🇦🇹", Portugal: "🇵🇹", Croatia: "🇭🇷",
  Switzerland: "🇨🇭", Algeria: "🇩🇿", Australia: "🇦🇺", Egypt: "🇪🇬",
  Argentina: "🇦🇷", "Cape Verde": "🇨🇻", Colombia: "🇨🇴", Ghana: "🇬🇭",
};

// Short display names for tight columns / export
const SHORT = {
  "South Africa": "S. Africa", "Bosnia and Herzegovina": "Bosnia & Herz.",
  "DR Congo": "DR Congo", "Cape Verde": "Cape Verde", "Ivory Coast": "Ivory Coast",
};
const disp = (t) => (t ? SHORT[t] || t : "TBD");

// Full R32, 16 matches. First 8 = LEFT half, last 8 = RIGHT half.
const R32 = [
  // LEFT half (top to bottom)
  ["Germany", "Paraguay"],
  ["France", "Sweden"],
  ["South Africa", "Canada"],
  ["Netherlands", "Morocco"],
  ["Portugal", "Croatia"],
  ["Spain", "Austria"],
  ["USA", "Bosnia and Herzegovina"],
  ["Belgium", "Senegal"],
  // RIGHT half (top to bottom)
  ["Brazil", "Japan"],
  ["Ivory Coast", "Norway"],
  ["Mexico", "Ecuador"],
  ["England", "DR Congo"],
  ["Argentina", "Cape Verde"],
  ["Australia", "Egypt"],
  ["Switzerland", "Algeria"],
  ["Colombia", "Ghana"],
];

// ── Bracket logic ─────────────────────────────────────────────────────────────
// picks[round][matchIdx] = winner | null
// round 0 = R32 (16), 1 = R16 (8), 2 = QF (4), 3 = SF (2), 4 = Final (1)
function emptyPicks() {
  return [Array(16).fill(null), Array(8).fill(null), Array(4).fill(null), Array(2).fill(null), Array(1).fill(null)];
}

function matchupsForRound(round, picks) {
  if (round === 0) return R32;
  const prev = picks[round - 1];
  const out = [];
  for (let i = 0; i < prev.length; i += 2) out.push([prev[i], prev[i + 1]]);
  return out;
}

function applyPick(picks, round, matchIdx, team) {
  const next = picks.map((r) => [...r]);
  next[round][matchIdx] = team;
  let idx = matchIdx;
  for (let r = round + 1; r < next.length; r++) {
    idx = Math.floor(idx / 2);
    const feedA = next[r - 1][idx * 2];
    const feedB = next[r - 1][idx * 2 + 1];
    const cur = next[r][idx];
    if (cur && cur !== feedA && cur !== feedB) next[r][idx] = null;
  }
  return next;
}

function randomizePicks() {
  let picks = emptyPicks();
  for (let r = 0; r < 5; r++) {
    matchupsForRound(r, picks).forEach((m, i) => {
      picks = applyPick(picks, r, i, m[Math.random() < 0.5 ? 0 : 1]);
    });
  }
  return picks;
}

// ── Trophy (original SVG, no FIFA branding) ──────────────────────────────────
function Trophy({ size = 150 }) {
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 100 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe79a" />
          <stop offset="35%" stopColor="#e8b84b" />
          <stop offset="70%" stopColor="#b8860b" />
          <stop offset="100%" stopColor="#8a6512" />
        </linearGradient>
        <radialGradient id="goldGlow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="100%" stopColor="#c9941f" />
        </radialGradient>
        <filter id="tglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter="url(#tglow)">
        {/* Globe / football on top */}
        <circle cx="50" cy="20" r="15" fill="url(#goldGlow)" stroke="#fff3c4" strokeWidth="1" />
        {/* Globe meridians + equator to read as a world ball */}
        <g stroke="#9a7012" strokeWidth="1" opacity="0.65" fill="none">
          <ellipse cx="50" cy="20" rx="6" ry="15" />
          <ellipse cx="50" cy="20" rx="12" ry="15" />
          <line x1="35" y1="20" x2="65" y2="20" />
          <path d="M37 12 Q50 16 63 12" />
          <path d="M37 28 Q50 24 63 28" />
        </g>
        {/* Globe shine */}
        <ellipse cx="45" cy="14" rx="3.5" ry="4.5" fill="#fff8db" opacity="0.55" />

        {/* Tapered cup body below the globe */}
        <path d="M40 34 Q38 54 50 64 Q62 54 60 34 Z" fill="url(#gold)" stroke="#fff3c4" strokeWidth="0.8" />
        {/* Slim handles */}
        <path d="M40 36 Q24 40 28 54 Q31 62 42 60" fill="none" stroke="url(#gold)" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M60 36 Q76 40 72 54 Q69 62 58 60" fill="none" stroke="url(#gold)" strokeWidth="3.5" strokeLinecap="round" />

        {/* Stem */}
        <rect x="46.5" y="64" width="7" height="14" fill="url(#gold)" />
        {/* Tiered plinth */}
        <rect x="38" y="78" width="24" height="6" rx="2" fill="url(#gold)" />
        <rect x="32" y="84" width="36" height="8" rx="2" fill="url(#gold)" />
        <rect x="26" y="92" width="48" height="11" rx="2.5" fill="url(#gold)" />
        {/* Plinth shine */}
        <rect x="30" y="94" width="40" height="2.5" rx="1.2" fill="#fff8db" opacity="0.4" />
      </g>
    </svg>
  );
}

// ── Team card ────────────────────────────────────────────────────────────────
function TeamCard({ team, picked, dim, onClick, align = "left", big }) {
  const flag = team ? TEAMS[team] : "";
  const flagEl = (
    <span className={big ? "text-xl leading-none shrink-0" : "text-lg leading-none shrink-0"}>{flag || "—"}</span>
  );
  const nameEl = (
    <span
      className={[
        big ? "text-[15px]" : "text-[13px]",
        "font-bold truncate tracking-tight",
        picked ? "text-white" : team ? "text-zinc-300" : "text-zinc-600",
      ].join(" ")}
    >
      {disp(team)}
    </span>
  );
  return (
    <button
      onClick={team ? onClick : undefined}
      disabled={!team}
      className={[
        "flex items-center gap-2 w-full rounded-md px-3 py-2 transition-all duration-150 border",
        align === "right" ? "flex-row-reverse text-right" : "text-left",
        team ? "cursor-pointer" : "cursor-default",
        picked
          ? "bg-[#101a14] border-[#39ff88] shadow-[0_0_14px_-4px_#39ff88]"
          : team
          ? "bg-[#16171f] border-white/10 hover:border-[#a98bff]/70 hover:bg-[#1b1c26]"
          : "bg-[#101117] border-white/5",
        dim ? "opacity-40" : "",
      ].join(" ")}
    >
      {flagEl}
      {nameEl}
    </button>
  );
}

function Match({ pair, winner, onPick, align, big }) {
  return (
    <div className="flex flex-col gap-1.5">
      {[0, 1].map((slot) => {
        const team = pair[slot];
        return (
          <TeamCard
            key={slot}
            team={team}
            picked={winner != null && winner === team}
            dim={winner != null && winner !== team}
            onClick={() => team && onPick(team)}
            align={align}
            big={big}
          />
        );
      })}
    </div>
  );
}

// One half-bracket: 4 rounds (R32→R16→QF→SF). side = 'left' | 'right'
function HalfBracket({ side, picks, onPick }) {
  const isLeft = side === "left";
  const align = isLeft ? "left" : "right";
  // match index offsets for this half
  const off = { 0: isLeft ? 0 : 8, 1: isLeft ? 0 : 4, 2: isLeft ? 0 : 2, 3: isLeft ? 0 : 1 };
  const counts = { 0: 8, 1: 4, 2: 2, 3: 1 };
  const gaps = ["8px", "44px", "120px", "0px"];

  const cols = [0, 1, 2, 3].map((r) => {
    const matchups = matchupsForRound(r, picks).slice(off[r], off[r] + counts[r]);
    return (
      <div key={r} className="flex flex-col justify-around flex-1 min-w-[148px]" style={{ gap: gaps[r] }}>
        {matchups.map((pair, i) => (
          <Match
            key={i}
            pair={pair}
            winner={picks[r][off[r] + i]}
            onPick={(team) => onPick(r, off[r] + i, team)}
            align={align}
            big={r >= 2}
          />
        ))}
      </div>
    );
  });

  return <div className="flex gap-2 flex-1">{isLeft ? cols : cols.reverse()}</div>;
}

// ── Center column: trophy + final + champion ─────────────────────────────────
function Center({ picks, onPick }) {
  const final = matchupsForRound(4, picks)[0];
  const champion = picks[4][0];
  return (
    <div className="flex flex-col items-center justify-center min-w-[210px] px-2">
      <div className="text-center mb-1">
        <div className="text-2xl sm:text-3xl font-black tracking-tight leading-none">
          <span className="text-white">WORLD CUP</span>
        </div>
        <div className="text-[10px] tracking-[0.35em] text-[#a98bff] font-bold mt-1">KNOCKOUT BRACKET</div>
      </div>
      <Trophy size={120} />
      {/* Final */}
      <div className="w-full mt-1">
        <div className="text-[10px] tracking-[0.25em] text-[#a98bff] font-bold text-center mb-1.5">FINAL</div>
        <Match pair={final} winner={champion} onPick={(team) => onPick(4, 0, team)} align="left" big />
      </div>
      {/* Champion */}
      <div className="w-full mt-3">
        <div className="text-[10px] tracking-[0.25em] text-[#39ff88] font-bold text-center mb-1.5">CHAMPION</div>
        <div
          className={[
            "rounded-xl border px-4 py-3 flex items-center justify-center gap-2 transition-all",
            champion ? "border-[#39ff88] bg-[#0c1f12] shadow-[0_0_30px_-6px_#39ff88]" : "border-white/10 border-dashed bg-[#101117]",
          ].join(" ")}
        >
          <span className="text-2xl">{champion ? TEAMS[champion] : "🏆"}</span>
          <span className={["text-base font-black tracking-tight", champion ? "text-[#39ff88]" : "text-zinc-600"].join(" ")}>
            {disp(champion)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Export card (1600x900, symmetric) ────────────────────────────────────────
function ExportCard({ exportRef, picks }) {
  const champion = picks[4][0];
  const final = matchupsForRound(4, picks)[0];

  const cell = (team, state, align) => (
    <div style={{
      display: "flex", flexDirection: align === "right" ? "row-reverse" : "row",
      alignItems: "center", gap: 7, padding: "7px 10px", borderRadius: 8,
      width: 146, flexShrink: 0, boxSizing: "border-box",
      background: state === "win" ? "#101a14" : "#16171f",
      border: `1px solid ${state === "win" ? "#39ff88" : "rgba(255,255,255,0.10)"}`,
      opacity: state === "lose" ? 0.4 : 1,
      boxShadow: state === "win" ? "0 0 14px -4px #39ff88" : "none",
    }}>
      <span style={{ fontSize: 16, flexShrink: 0 }}>{team ? TEAMS[team] : "—"}</span>
      <span style={{
        fontSize: 13.5, fontWeight: 800, color: state === "win" ? "#fff" : team ? "#d4d4d8" : "#52525b",
        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1,
        textAlign: align === "right" ? "right" : "left",
      }}>{disp(team)}</span>
    </div>
  );

  const stateOf = (pair, slot, winner) =>
    winner == null ? "none" : winner === pair[slot] ? "win" : "lose";

  const HalfCols = ({ side }) => {
    const isLeft = side === "left";
    const align = isLeft ? "left" : "right";
    const off = { 0: isLeft ? 0 : 8, 1: isLeft ? 0 : 4, 2: isLeft ? 0 : 2, 3: isLeft ? 0 : 1 };
    const counts = { 0: 8, 1: 4, 2: 2, 3: 1 };
    const gaps = ["6px", "40px", "118px", "0px"];
    const cols = [0, 1, 2, 3].map((r) => {
      const ms = matchupsForRound(r, picks).slice(off[r], off[r] + counts[r]);
      return (
        <div key={r} style={{ display: "flex", flexDirection: "column", justifyContent: "space-around", alignItems: isLeft ? "flex-start" : "flex-end", width: 150, flexShrink: 0, gap: gaps[r] }}>
          {ms.map((pair, i) => {
            const winner = picks[r][off[r] + i];
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {cell(pair[0], stateOf(pair, 0, winner), align)}
                {cell(pair[1], stateOf(pair, 1, winner), align)}
              </div>
            );
          })}
        </div>
      );
    });
    return <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>{isLeft ? cols : cols.reverse()}</div>;
  };

  return (
    <div style={{ position: "absolute", left: -99999, top: 0, width: 1600, height: 900, overflow: "hidden", pointerEvents: "none" }} aria-hidden="true">
      <div ref={exportRef} style={{
        width: 1600, height: 900, minWidth: 1600, flexShrink: 0, background: "#0a0a0c",
        backgroundImage: "radial-gradient(circle at 18% 0%, rgba(169,139,255,0.12), transparent 42%), radial-gradient(circle at 82% 100%, rgba(57,255,136,0.12), transparent 42%)",
        padding: "34px 40px", boxSizing: "border-box",
        fontFamily: "'Inter', system-ui, sans-serif", color: "#fff",
        display: "flex", flexDirection: "column",
      }}>
        {/* Title bar */}
        <div style={{ textAlign: "center", marginBottom: 14 }}>
          <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: -1, lineHeight: 1 }}>My World Cup Bracket</div>
        </div>
        {/* Bracket body */}
        <div style={{ display: "flex", flex: 1, alignItems: "stretch", gap: 4, justifyContent: "space-between" }}>
          <HalfCols side="left" />
          {/* Center */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, padding: "0 10px" }}>
            <Trophy size={132} />
            <div style={{ width: 200, marginTop: 8 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: "#a98bff", fontWeight: 800, textAlign: "center", marginBottom: 6 }}>FINAL</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5, alignItems: "center" }}>
                {cell(final[0], stateOf(final, 0, champion), "left")}
                {cell(final[1], stateOf(final, 1, champion), "left")}
              </div>
            </div>
            <div style={{ width: 240, marginTop: 14 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: "#39ff88", fontWeight: 800, textAlign: "center", marginBottom: 6 }}>CHAMPION</div>
              <div style={{
                borderRadius: 14, padding: "16px 14px", textAlign: "center",
                border: `1px solid ${champion ? "#39ff88" : "rgba(255,255,255,0.12)"}`,
                background: champion ? "#0c1f12" : "#101117",
                boxShadow: champion ? "0 0 44px -10px #39ff88" : "none",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              }}>
                <span style={{ fontSize: 30 }}>{champion ? TEAMS[champion] : "🏆"}</span>
                <span style={{ fontSize: 22, fontWeight: 900, color: champion ? "#39ff88" : "#52525b" }}>{disp(champion)}</span>
              </div>
            </div>
          </div>
          <HalfCols side="right" />
        </div>
        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <span style={{ fontSize: 13, color: "#52525b", fontWeight: 600 }}>World Cup Bracket Builder</span>
          <span style={{ fontSize: 15, color: "#39ff88", fontWeight: 800 }}>much love @ripchillpill</span>
        </div>
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [picks, setPicks] = useState(emptyPicks);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const exportRef = useRef(null);

  const champion = picks[4][0];
  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 1800); };
  const onPick = useCallback((round, matchIdx, team) => {
    setPicks((p) => applyPick(p, round, matchIdx, team));
  }, []);

  const handleExport = async () => {
    if (!exportRef.current) return;
    setBusy(true);
    try {
      const node = exportRef.current;
      const opts = {
        width: 1600,
        height: 900,
        canvasWidth: 1600,
        canvasHeight: 900,
        pixelRatio: 2,
        backgroundColor: "#0a0a0c",
        style: {
          transform: "none",
          transformOrigin: "top left",
          margin: "0",
          width: "1600px",
          height: "900px",
        },
      };
      // Make sure the web font is loaded before capturing (mobile fires early otherwise)
      if (document.fonts && document.fonts.ready) {
        try { await document.fonts.ready; } catch {}
      }
      // First pass warms up the node; mobile browsers often capture the 2nd pass cleanly.
      await htmlToImage.toPng(node, opts);
      const dataUrl = await htmlToImage.toPng(node, opts);
      const a = document.createElement("a");
      a.download = "my-world-cup-bracket.png";
      a.href = dataUrl;
      a.click();
    } catch {
      flash("Export failed — try again");
    } finally {
      setBusy(false);
    }
  };

  const postText = () => `My World Cup bracket is locked 🏆\nChampion: ${champion || "???"}\nWho you got?`;
  const copyPost = async () => {
    try { await navigator.clipboard.writeText(postText()); flash("Post text copied — attach your image"); }
    catch { flash("Copy failed"); }
  };
  const shareOnX = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(postText())}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white"
      style={{ backgroundImage: "radial-gradient(circle at 8% -10%, rgba(169,139,255,0.12), transparent 38%), radial-gradient(circle at 96% 110%, rgba(57,255,136,0.10), transparent 38%)" }}>
      <div className="max-w-[1500px] mx-auto px-3 sm:px-5 py-6">
        {/* Header */}
        <header className="mb-5 text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            World Cup <span className="text-[#39ff88]">Bracket</span> Builder
          </h1>
          <p className="text-zinc-400 mt-1 text-sm sm:text-base">Pick your winners. Generate your bracket. Share it on X.</p>
        </header>

        {/* Controls */}
        <div className="flex flex-wrap gap-2 mb-2 justify-center sm:justify-start">
          <button onClick={handleExport} disabled={busy}
            className="px-4 py-2 rounded-lg bg-[#39ff88] text-black font-bold text-sm hover:bg-[#5cffa0] transition disabled:opacity-50">
            {busy ? "Generating…" : "Generate X Bracket Image"}
          </button>
          <button onClick={shareOnX}
            className="px-4 py-2 rounded-lg bg-[#a98bff] text-black font-bold text-sm hover:bg-[#bda3ff] transition">
            Post on X
          </button>
          <button onClick={copyPost}
            className="px-4 py-2 rounded-lg bg-[#191a22] border border-white/10 text-white font-semibold text-sm hover:border-[#a98bff]/60 transition">
            Copy post text
          </button>
          <button onClick={() => setPicks(randomizePicks())}
            className="px-4 py-2 rounded-lg bg-[#191a22] border border-white/10 text-white font-semibold text-sm hover:border-[#a98bff]/60 transition">
            Randomize picks
          </button>
          <button onClick={() => setPicks(emptyPicks())}
            className="px-4 py-2 rounded-lg bg-[#191a22] border border-white/10 text-zinc-300 font-semibold text-sm hover:border-red-400/50 transition">
            Reset bracket
          </button>
        </div>
        <p className="text-xs text-zinc-500 mb-5 text-center sm:text-left">
          Generate your image first, then hit <span className="text-[#a98bff] font-semibold">Post on X</span> and attach the downloaded PNG.
        </p>

        {/* Symmetric bracket */}
        <div className="overflow-x-auto pb-4">
          <div className="flex items-stretch gap-3 min-w-[1300px]" style={{ minHeight: 560 }}>
            <HalfBracket side="left" picks={picks} onPick={onPick} />
            <Center picks={picks} onPick={onPick} />
            <HalfBracket side="right" picks={picks} onPick={onPick} />
          </div>
        </div>
      </div>

      <ExportCard exportRef={exportRef} picks={picks} />

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#39ff88] text-black px-4 py-2 rounded-lg font-bold text-sm shadow-lg z-50">
          {toast}
        </div>
      )}
    </div>
  );
}
