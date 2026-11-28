import fs from "node:fs/promises";
import path from "node:path";
import { gradeLabel } from "./inventory/normalize";
import { leagueInfo } from "./leagues";
import { getTeam } from "./teams";

/** Mixes a #rrggbb color toward black. satori does not support color-mix(). */
function darken(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * (1 - amount));
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}
import type { Card, Grader } from "./types";

export const CARD_ART_SIZE = { width: 600, height: 840 };

const FONT_DIR = path.join(process.cwd(), "assets", "fonts");

const [semi, bold, heavy] = await Promise.all([
  fs.readFile(path.join(FONT_DIR, "BarlowCondensed-SemiBold.ttf")),
  fs.readFile(path.join(FONT_DIR, "BarlowCondensed-Bold.ttf")),
  fs.readFile(path.join(FONT_DIR, "BarlowCondensed-ExtraBoldItalic.ttf")),
]);

export const cardArtFonts = [
  { name: "Barlow", data: semi, weight: 600 as const, style: "normal" as const },
  { name: "Barlow", data: bold, weight: 700 as const, style: "normal" as const },
  { name: "Barlow", data: heavy, weight: 800 as const, style: "italic" as const },
];

function frameGradient(variant = "") {
  const v = variant.toLowerCase();
  if (v.includes("gold")) return "linear-gradient(135deg, #fbe7a1, #c9a24a 45%, #8a6a1c)";
  if (v.includes("red white") || v.includes("tie-dye") || v.includes("rainbow"))
    return "linear-gradient(135deg, #ef4444, #f8fafc 35%, #3b82f6 65%, #a855f7)";
  if (v.includes("red")) return "linear-gradient(135deg, #fca5a5, #dc2626 50%, #7f1d1d)";
  if (v.includes("blue")) return "linear-gradient(135deg, #bfdbfe, #2563eb 50%, #1e3a8a)";
  if (v.includes("green")) return "linear-gradient(135deg, #bbf7d0, #16a34a 50%, #14532d)";
  if (v.includes("orange")) return "linear-gradient(135deg, #fed7aa, #f97316 50%, #7c2d12)";
  if (v.includes("purple")) return "linear-gradient(135deg, #e9d5ff, #9333ea 50%, #4c1d95)";
  if (v.includes("silver") || v.includes("refractor") || v.includes("holo") || v.includes("concourse"))
    return "linear-gradient(135deg, #ffffff, #cbd5e1 40%, #f8fafc 60%, #94a3b8)";
  return "linear-gradient(135deg, #ffffff, #e5e7eb)";
}

const GRADER_STYLE: Record<Grader, { accent: string; label: string; text: string }> = {
  PSA: { accent: "#c8102e", label: "#ffffff", text: "#111111" },
  BGS: { accent: "#c9a24a", label: "#111111", text: "#f5f5f5" },
  SGC: { accent: "#0f5132", label: "#0b0b0b", text: "#ffffff" },
  CGC: { accent: "#1e40af", label: "#ffffff", text: "#0b1736" },
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function CardFace({ card, width, height }: { card: Card; width: number; height: number }) {
  const team = getTeam(card.league, card.teamSlug);
  const [c1, c2] = team ? [team.colors[0], darken(team.colors[0], 0.6)] : leagueInfo[card.league].colors;
  const pad = Math.round(width * 0.035);
  const scale = width / 500;
  const lastName = card.player.split(" ").slice(-1)[0].toUpperCase();

  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        padding: pad,
        borderRadius: 18 * scale,
        backgroundImage: frameGradient(card.variant),
        boxShadow: "0 18px 40px rgba(0,0,0,0.28)",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
          borderRadius: 10 * scale,
          backgroundImage: `linear-gradient(160deg, ${c1}, ${c2})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            backgroundImage:
              "repeating-linear-gradient(120deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 14px, transparent 14px, transparent 34px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 60 * scale,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            fontFamily: "Barlow",
            fontWeight: 800,
            fontStyle: "italic",
            fontSize: 300 * scale,
            lineHeight: 1,
            color: "rgba(255,255,255,0.16)",
          }}
        >
          {initials(card.player)}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            padding: `${18 * scale}px ${20 * scale}px`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", color: "white" }}>
            <div style={{ fontFamily: "Barlow", fontWeight: 700, fontSize: 22 * scale, letterSpacing: 2 }}>
              {card.brand.toUpperCase()}
            </div>
            <div style={{ fontFamily: "Barlow", fontWeight: 600, fontSize: 18 * scale, opacity: 0.8 }}>
              {`${card.year} ${card.set}`.toUpperCase()}
            </div>
          </div>
          {card.rookie && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 62 * scale,
                height: 62 * scale,
                borderRadius: 999,
                background: "#e6cf8f",
                border: `${3 * scale}px solid white`,
                fontFamily: "Barlow",
                fontWeight: 800,
                fontStyle: "italic",
                fontSize: 28 * scale,
                color: "#0b0f0c",
              }}
            >
              RC
            </div>
          )}
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          {card.memorabilia && (
            <div
              style={{
                display: "flex",
                width: 150 * scale,
                height: 100 * scale,
                borderRadius: 8 * scale,
                border: `${4 * scale}px solid rgba(255,255,255,0.9)`,
                backgroundImage: "linear-gradient(90deg, #0b0f0c 0%, #0b0f0c 33%, #c9a24a 33%, #c9a24a 66%, #f8fafc 66%, #f8fafc 100%)",
                marginBottom: 16 * scale,
              }}
            />
          )}
          {card.autograph && (
            <div
              style={{
                display: "flex",
                padding: `${6 * scale}px ${22 * scale}px`,
                background: "rgba(255,255,255,0.92)",
                borderRadius: 6 * scale,
                fontFamily: "Barlow",
                fontWeight: 800,
                fontStyle: "italic",
                fontSize: 40 * scale,
                color: "#1d3b8a",
                transform: "rotate(-6deg)",
              }}
            >
              {card.player}
            </div>
          )}
        </div>

        {card.printRun && (
          <div
            style={{
              position: "absolute",
              right: 18 * scale,
              bottom: 132 * scale,
              display: "flex",
              padding: `${4 * scale}px ${10 * scale}px`,
              borderRadius: 6 * scale,
              backgroundImage: "linear-gradient(135deg, #fbe7a1, #c9a24a)",
              fontFamily: "Barlow",
              fontWeight: 700,
              fontSize: 24 * scale,
              color: "#0b0f0c",
            }}
          >
            {card.serialNumber
              ? `${String(card.serialNumber).padStart(String(card.printRun).length, "0")}/${card.printRun}`
              : `/${card.printRun}`}
          </div>
        )}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: `${14 * scale}px ${20 * scale}px ${18 * scale}px`,
            background: "rgba(7,20,12,0.82)",
            borderTop: `${4 * scale}px solid #c9a24a`,
          }}
        >
          <div
            style={{
              fontFamily: "Barlow",
              fontWeight: 800,
              fontStyle: "italic",
              fontSize: (lastName.length > 10 ? 50 : 62) * scale,
              lineHeight: 1,
              color: "white",
            }}
          >
            {lastName}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 6 * scale,
              fontFamily: "Barlow",
              fontWeight: 600,
              fontSize: 20 * scale,
              color: "#e6cf8f",
            }}
          >
            <span>{card.team.toUpperCase()}</span>
            <span>{card.variant?.toUpperCase() ?? ""}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Slab({ card }: { card: Card }) {
  const style = GRADER_STYLE[card.grader!];
  const label = gradeLabel(card.grader, card.grade)?.toUpperCase() ?? "";
  return (
    <div
      style={{
        width: 520,
        height: 820,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: 18,
        borderRadius: 26,
        backgroundImage: "linear-gradient(160deg, rgba(255,255,255,0.95), rgba(226,232,240,0.9) 50%, rgba(248,250,252,0.95))",
        border: "3px solid #cbd5e1",
        boxShadow: "0 24px 50px rgba(15,23,42,0.25)",
      }}
    >
      <div
        style={{
          width: "100%",
          height: 132,
          display: "flex",
          justifyContent: "space-between",
          padding: "14px 18px",
          borderRadius: 10,
          background: style.label,
          border: `5px solid ${style.accent}`,
          color: style.text,
          fontFamily: "Barlow",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", maxWidth: 330 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontWeight: 700, fontSize: 20 }}>{`${card.year} ${card.brand} ${card.set}`.toUpperCase()}</div>
            <div style={{ fontWeight: 700, fontSize: 20 }}>{`#${card.cardNumber} ${card.player}`.toUpperCase()}</div>
            <div style={{ fontWeight: 600, fontSize: 18, opacity: 0.75 }}>
              {[card.variant, card.autograph && "AUTO", card.printRun && `/${card.printRun}`]
                .filter(Boolean)
                .join(" · ")
                .toUpperCase()}
            </div>
          </div>
          <div style={{ display: "flex", gap: 3, alignItems: "flex-end" }}>
            {Array.from({ length: 34 }).map((_, i) => (
              <div key={i} style={{ width: i % 3 === 0 ? 3 : 2, height: 16, background: style.text, opacity: 0.85 }} />
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>{label}</div>
          <div style={{ fontWeight: 800, fontStyle: "italic", fontSize: 58, lineHeight: 0.9, color: style.accent }}>
            {card.grade}
          </div>
          <div style={{ display: "flex", gap: 6, fontSize: 16, fontWeight: 700 }}>
            <span style={{ color: style.accent }}>{card.grader}</span>
            <span style={{ opacity: 0.7 }}>{card.certNumber}</span>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 14 }}>
        <CardFace card={card} width={430} height={602} />
      </div>
    </div>
  );
}

export function CardArt({ card }: { card: Card }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {card.grader ? <Slab card={card} /> : <CardFace card={card} width={540} height={756} />}
    </div>
  );
}
