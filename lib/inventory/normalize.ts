import { slugify } from "../format";
import { sportInfo } from "../sports";
import type { Card, Grader, Sport } from "../types";

export type CardInput = Omit<Card, "slug" | "title" | "description" | "tags" | "images" | "featured"> & {
  slug?: string;
  title?: string;
  description?: string;
  tags?: string[];
  images?: string[];
  featured?: boolean;
};

const GRADE_LABELS: Record<string, string> = {
  "10": "Gem Mint",
  "9.5": "Gem Mint",
  "9": "Mint",
  "8.5": "NM-MT+",
  "8": "NM-MT",
  "7": "Near Mint",
};

export function gradeLabel(grader?: Grader, grade?: string) {
  if (!grader || !grade) return undefined;
  if (grader === "BGS" && grade === "10") return "Pristine";
  return GRADE_LABELS[grade];
}

export function buildTitle(c: CardInput) {
  return [
    c.year,
    c.brand,
    c.set,
    c.player,
    c.variant,
    c.cardNumber ? `#${c.cardNumber}` : undefined,
    c.printRun ? `/${c.printRun}` : undefined,
    c.rookie ? "RC" : undefined,
    c.autograph ? "Auto" : undefined,
    c.memorabilia ? "Patch" : undefined,
    c.grader && c.grade ? `${c.grader} ${c.grade}` : undefined,
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ");
}

export function buildDescription(c: CardInput) {
  const sport = sportInfo[c.sport];
  const parts: string[] = [];
  parts.push(
    `${c.year} ${c.brand} ${c.set} ${c.player}${c.variant ? ` ${c.variant}` : ""} card #${c.cardNumber}${
      c.rookie ? ", an official rookie card (RC)" : ""
    } featuring the ${c.team} ${sport.league} ${c.rookie ? "rookie" : "star"}.`,
  );
  if (c.printRun) {
    parts.push(
      `Serial numbered${c.serialNumber ? ` ${c.serialNumber}/${c.printRun}` : ` to /${c.printRun}`}, so only ${c.printRun} copies exist.`,
    );
  }
  if (c.autograph) parts.push("Features an on-card or sticker autograph authenticated by the manufacturer.");
  if (c.memorabilia) parts.push("Includes a game-worn or player-worn memorabilia patch.");
  if (c.grader && c.grade) {
    const label = gradeLabel(c.grader, c.grade);
    parts.push(
      `Professionally graded ${c.grader} ${c.grade}${label ? ` (${label})` : ""}${
        c.certNumber ? ` with certification number ${c.certNumber}` : ""
      }, sealed in a tamper-evident slab.`,
    );
  } else {
    parts.push(
      `Ungraded (raw) card in ${c.rawCondition ?? "Near Mint or better"} condition, pulled from pack and stored in a penny sleeve and top loader.`,
    );
  }
  parts.push("Photographed front and back. Ships within 1–2 business days in secure, tracked packaging.");
  return parts.join(" ");
}

export function buildTags(c: CardInput) {
  return Array.from(
    new Set(
      [
        c.sport,
        c.player,
        c.team,
        c.brand,
        c.set,
        String(c.year),
        c.rookie && "rookie card",
        c.autograph && "autograph",
        c.memorabilia && "patch",
        c.printRun && "numbered",
        c.variant,
        c.grader ? `${c.grader} graded` : "raw",
        ...(c.tags ?? []),
      ]
        .filter(Boolean)
        .map((t) => String(t).toLowerCase()),
    ),
  );
}

export function normalizeCard(c: CardInput): Card {
  const title = c.title?.trim() || buildTitle(c);
  return {
    ...c,
    title,
    slug: c.slug?.trim() || slugify(`${title} ${c.sku}`),
    description: c.description?.trim() || buildDescription(c),
    tags: buildTags(c),
    images: c.images ?? [],
    featured: c.featured ?? false,
  };
}

export function isSport(value: string): value is Sport {
  return value in sportInfo;
}
