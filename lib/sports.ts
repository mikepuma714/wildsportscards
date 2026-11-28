import type { Sport } from "./types";

export type SportInfo = {
  slug: Sport;
  name: string;
  league: string;
  headline: string;
  intro: string;
  colors: [string, string];
  buyingTips: string[];
};

export const sportInfo: Record<Sport, SportInfo> = {
  baseball: {
    slug: "baseball",
    name: "Baseball",
    league: "MLB",
    headline: "Baseball Cards",
    intro:
      "Shop graded and raw baseball cards from Topps Chrome, Bowman Chrome, Topps Series 1, and more. We focus on true rookie cards, Bowman 1st prospect autos, and numbered refractors from today's stars and tomorrow's call-ups.",
    colors: ["#1d4ed8", "#0b1a45"],
    buyingTips: [
      "A player's Bowman 1st is usually their earliest and most collected prospect card; the Topps RC logo marks their official rookie card.",
      "Refractor parallels numbered to /99 or lower tend to hold value better than unnumbered base refractors.",
      "Centering matters a lot for PSA 10s in Topps Chrome. Check the front and back photos before you buy raw.",
    ],
  },
  basketball: {
    slug: "basketball",
    name: "Basketball",
    league: "NBA",
    headline: "Basketball Cards",
    intro:
      "Shop Panini Prizm, Select, Optic, and National Treasures basketball cards. Rookie Silver Prizms, rookie patch autos, and low-numbered color parallels of the league's biggest names, all photographed front and back.",
    colors: ["#ea580c", "#431407"],
    buyingTips: [
      "Silver Prizm rookies are the benchmark rookie card for most modern NBA players.",
      "RPAs (rookie patch autographs) from National Treasures and Flawless sit at the top of the modern market.",
      "Watch for surface scratches on chromium cards. They are the most common reason Prizm cards miss a 10.",
    ],
  },
  football: {
    slug: "football",
    name: "Football",
    league: "NFL",
    headline: "Football Cards",
    intro:
      "Shop Panini Prizm, Donruss Optic, Select, and Contenders football cards. Quarterback rookies, Rated Rookie autos, and numbered color parallels, graded and raw, ready to ship.",
    colors: ["#166534", "#04170b"],
    buyingTips: [
      "Contenders Rookie Ticket autos are among the most recognized football rookie autographs.",
      "Donruss Optic Rated Rookies are an affordable, iconic alternative to Prizm.",
      "Quarterbacks usually carry the strongest long-term demand of any football position.",
    ],
  },
  hockey: {
    slug: "hockey",
    name: "Hockey",
    league: "NHL",
    headline: "Hockey Cards",
    intro:
      "Shop Upper Deck Young Guns, SP Authentic Future Watch autos, and The Cup rookie cards. Hockey's best rookie cards, graded and raw.",
    colors: ["#0284c7", "#082f49"],
    buyingTips: [
      "Upper Deck Series 1 and 2 Young Guns are the flagship hockey rookie cards.",
      "SP Authentic Future Watch autos numbered to /999 are a classic rookie auto chase.",
      "The Cup rookie patch autos are the high end of the modern hockey market.",
    ],
  },
  soccer: {
    slug: "soccer",
    name: "Soccer",
    league: "UEFA & MLS",
    headline: "Soccer Cards",
    intro:
      "Shop Topps Chrome UEFA Club Competitions, Panini Prizm World Cup, and Topps MLS soccer cards. Rookies and numbered parallels of the world's top footballers.",
    colors: ["#7c3aed", "#1e0b44"],
    buyingTips: [
      "Topps Chrome UCC rookie cards are the most collected modern club soccer rookies.",
      "Prizm World Cup cards spike in demand during tournament years.",
      "Many collectors focus on a player's first licensed Topps Chrome card.",
    ],
  },
};

export const sportList = Object.values(sportInfo);
