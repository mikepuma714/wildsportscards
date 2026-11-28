import { LEAGUES, type League } from "./types";

export type LeagueInfo = {
  slug: League;
  /** Short name, e.g. "NFL". */
  name: string;
  fullName: string;
  /** Noun for the sport, e.g. "football". */
  sport: string;
  headline: string;
  intro: string;
  colors: [string, string];
  buyingTips: string[];
};

export const leagueInfo: Record<League, LeagueInfo> = {
  nfl: {
    slug: "nfl",
    name: "NFL",
    fullName: "National Football League",
    sport: "football",
    headline: "NFL Cards",
    intro:
      "Shop NFL football cards for all 32 teams: rookies, numbered parallels, and star players from Panini Donruss, Score, Select, Mosaic, and Prizm. Pick your team and find every card we have in stock.",
    colors: ["#166534", "#04170b"],
    buyingTips: [
      "Rated Rookies in Donruss and the RC logo in Prizm, Select, and Mosaic mark a player's official rookie card.",
      "Serial-numbered parallels such as /299 or /125 are scarcer than base cards. Check the serial on the photo.",
      "Quarterbacks usually carry the strongest long-term demand of any football position.",
    ],
  },
  mlb: {
    slug: "mlb",
    name: "MLB",
    fullName: "Major League Baseball",
    sport: "baseball",
    headline: "MLB Cards",
    intro:
      "Shop MLB baseball cards for all 30 teams: rookies, prospects, and numbered refractors from Topps, Bowman, and Topps Chrome. Pick your team and find every card we have in stock.",
    colors: ["#1d4ed8", "#0b1a45"],
    buyingTips: [
      "A player's Bowman 1st is usually their earliest and most collected prospect card; the Topps RC logo marks their official rookie card.",
      "Refractor parallels numbered to /99 or lower tend to hold value better than unnumbered base refractors.",
      "Centering matters a lot for graded Topps Chrome cards. Check the photos before you buy raw.",
    ],
  },
};

export const leagueList = LEAGUES.map((l) => leagueInfo[l]);

export function isLeague(value: string): value is League {
  return value in leagueInfo;
}
