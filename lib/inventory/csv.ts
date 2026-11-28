import { GRADERS, type Grader } from "../types";
import { slugify } from "../format";
import { LEAGUES, type League } from "../types";
import type { CardInput } from "./normalize";

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  const [header, ...body] = rows.filter((r) => r.some((cell) => cell.trim() !== ""));
  if (!header) return [];
  const keys = header.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

/** Converts Google Drive share links into directly embeddable image URLs. */
export function driveImageUrl(url: string) {
  const match = url.match(/\/file\/d\/([^/]+)/) ?? url.match(/[?&]id=([^&]+)/);
  return match ? `https://lh3.googleusercontent.com/d/${match[1]}` : url;
}

const truthy = (v?: string) => /^(y|yes|true|1|x)$/i.test(v ?? "");
const num = (v?: string) => {
  const n = Number((v ?? "").replace(/[$,]/g, ""));
  return Number.isFinite(n) && v !== "" ? n : undefined;
};

export function rowToCard(r: Record<string, string>): CardInput | null {
  const league = (r.league ?? r.sport)?.toLowerCase() as League | undefined;
  const price = num(r.price);
  if (!r.sku || !r.player || !league || !LEAGUES.includes(league) || price === undefined) return null;
  const grader = r.grader?.toUpperCase();

  return {
    sku: r.sku,
    slug: r.slug || undefined,
    title: r.title || undefined,
    player: r.player,
    team: r.team ?? "",
    teamSlug: r.team_slug || slugify(r.team ?? ""),
    league,
    year: num(r.year) ?? new Date().getFullYear(),
    brand: r.brand ?? "",
    set: r.set ?? "",
    cardNumber: r.card_number ?? "",
    variant: r.variant || undefined,
    printRun: num(r.print_run),
    serialNumber: num(r.serial_number),
    rookie: truthy(r.rookie),
    autograph: truthy(r.autograph),
    memorabilia: truthy(r.memorabilia),
    grader: GRADERS.includes(grader as Grader) ? (grader as Grader) : undefined,
    grade: r.grade || undefined,
    certNumber: r.cert_number || undefined,
    rawCondition: r.raw_condition || undefined,
    price,
    compareAtPrice: num(r.compare_at_price),
    quantity: num(r.quantity) ?? 1,
    images: (r.images ?? "")
      .split(/[|\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(driveImageUrl),
    description: r.description || undefined,
    featured: truthy(r.featured),
    listedAt: r.listed_at || new Date().toISOString().slice(0, 10),
    tags: (r.tags ?? "")
      .split(/[|,]/)
      .map((s) => s.trim())
      .filter(Boolean),
  };
}
