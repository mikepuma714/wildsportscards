import type { League } from "./types";

export type Team = {
  league: League;
  slug: string;
  name: string;
  division: string;
  /** Primary and secondary brand colors, used for team page heroes. */
  colors: [string, string];
};

type Row = [slug: string, name: string, primary: string, secondary: string];

const nfl = (division: string, rows: Row[]): Team[] =>
  rows.map(([slug, name, a, b]) => ({ league: "nfl", slug, name, division, colors: [a, b] }));
const mlb = (division: string, rows: Row[]): Team[] =>
  rows.map(([slug, name, a, b]) => ({ league: "mlb", slug, name, division, colors: [a, b] }));

export const teams: Team[] = [
  ...nfl("AFC East", [
    ["buffalo-bills", "Buffalo Bills", "#00338d", "#c60c30"],
    ["miami-dolphins", "Miami Dolphins", "#008e97", "#fc4c02"],
    ["new-england-patriots", "New England Patriots", "#002244", "#c60c30"],
    ["new-york-jets", "New York Jets", "#125740", "#000000"],
  ]),
  ...nfl("AFC North", [
    ["baltimore-ravens", "Baltimore Ravens", "#241773", "#9e7c0c"],
    ["cincinnati-bengals", "Cincinnati Bengals", "#fb4f14", "#000000"],
    ["cleveland-browns", "Cleveland Browns", "#311d00", "#ff3c00"],
    ["pittsburgh-steelers", "Pittsburgh Steelers", "#101820", "#ffb612"],
  ]),
  ...nfl("AFC South", [
    ["houston-texans", "Houston Texans", "#03202f", "#a71930"],
    ["indianapolis-colts", "Indianapolis Colts", "#002c5f", "#a2aaad"],
    ["jacksonville-jaguars", "Jacksonville Jaguars", "#006778", "#d7a22a"],
    ["tennessee-titans", "Tennessee Titans", "#0c2340", "#4b92db"],
  ]),
  ...nfl("AFC West", [
    ["denver-broncos", "Denver Broncos", "#fb4f14", "#002244"],
    ["kansas-city-chiefs", "Kansas City Chiefs", "#e31837", "#ffb81c"],
    ["las-vegas-raiders", "Las Vegas Raiders", "#000000", "#a5acaf"],
    ["los-angeles-chargers", "Los Angeles Chargers", "#0080c6", "#ffc20e"],
  ]),
  ...nfl("NFC East", [
    ["dallas-cowboys", "Dallas Cowboys", "#003594", "#869397"],
    ["new-york-giants", "New York Giants", "#0b2265", "#a71930"],
    ["philadelphia-eagles", "Philadelphia Eagles", "#004c54", "#a5acaf"],
    ["washington-commanders", "Washington Commanders", "#5a1414", "#ffb612"],
  ]),
  ...nfl("NFC North", [
    ["chicago-bears", "Chicago Bears", "#0b162a", "#c83803"],
    ["detroit-lions", "Detroit Lions", "#0076b6", "#b0b7bc"],
    ["green-bay-packers", "Green Bay Packers", "#203731", "#ffb612"],
    ["minnesota-vikings", "Minnesota Vikings", "#4f2683", "#ffc62f"],
  ]),
  ...nfl("NFC South", [
    ["atlanta-falcons", "Atlanta Falcons", "#a71930", "#000000"],
    ["carolina-panthers", "Carolina Panthers", "#0085ca", "#101820"],
    ["new-orleans-saints", "New Orleans Saints", "#9f8958", "#101820"],
    ["tampa-bay-buccaneers", "Tampa Bay Buccaneers", "#d50a0a", "#34302b"],
  ]),
  ...nfl("NFC West", [
    ["arizona-cardinals", "Arizona Cardinals", "#97233f", "#000000"],
    ["los-angeles-rams", "Los Angeles Rams", "#003594", "#ffa300"],
    ["san-francisco-49ers", "San Francisco 49ers", "#aa0000", "#b3995d"],
    ["seattle-seahawks", "Seattle Seahawks", "#002244", "#69be28"],
  ]),
  ...mlb("AL East", [
    ["baltimore-orioles", "Baltimore Orioles", "#df4601", "#000000"],
    ["boston-red-sox", "Boston Red Sox", "#bd3039", "#0c2340"],
    ["new-york-yankees", "New York Yankees", "#0c2340", "#c4ced3"],
    ["tampa-bay-rays", "Tampa Bay Rays", "#092c5c", "#8fbce6"],
    ["toronto-blue-jays", "Toronto Blue Jays", "#134a8e", "#1d2d5c"],
  ]),
  ...mlb("AL Central", [
    ["chicago-white-sox", "Chicago White Sox", "#27251f", "#c4ced4"],
    ["cleveland-guardians", "Cleveland Guardians", "#00385d", "#e50022"],
    ["detroit-tigers", "Detroit Tigers", "#0c2340", "#fa4616"],
    ["kansas-city-royals", "Kansas City Royals", "#004687", "#bd9b60"],
    ["minnesota-twins", "Minnesota Twins", "#002b5c", "#d31145"],
  ]),
  ...mlb("AL West", [
    ["athletics", "Athletics", "#003831", "#efb21e"],
    ["houston-astros", "Houston Astros", "#002d62", "#eb6e1f"],
    ["los-angeles-angels", "Los Angeles Angels", "#ba0021", "#003263"],
    ["seattle-mariners", "Seattle Mariners", "#0c2c56", "#005c5c"],
    ["texas-rangers", "Texas Rangers", "#003278", "#c0111f"],
  ]),
  ...mlb("NL East", [
    ["atlanta-braves", "Atlanta Braves", "#ce1141", "#13274f"],
    ["miami-marlins", "Miami Marlins", "#00a3e0", "#ef3340"],
    ["new-york-mets", "New York Mets", "#002d72", "#ff5910"],
    ["philadelphia-phillies", "Philadelphia Phillies", "#e81828", "#002d72"],
    ["washington-nationals", "Washington Nationals", "#ab0003", "#14225a"],
  ]),
  ...mlb("NL Central", [
    ["chicago-cubs", "Chicago Cubs", "#0e3386", "#cc3433"],
    ["cincinnati-reds", "Cincinnati Reds", "#c6011f", "#000000"],
    ["milwaukee-brewers", "Milwaukee Brewers", "#12284b", "#ffc52f"],
    ["pittsburgh-pirates", "Pittsburgh Pirates", "#27251f", "#fdb827"],
    ["st-louis-cardinals", "St. Louis Cardinals", "#c41e3a", "#0c2340"],
  ]),
  ...mlb("NL West", [
    ["arizona-diamondbacks", "Arizona Diamondbacks", "#a71930", "#e3d4ad"],
    ["colorado-rockies", "Colorado Rockies", "#33006f", "#c4ced4"],
    ["los-angeles-dodgers", "Los Angeles Dodgers", "#005a9c", "#ef3e42"],
    ["san-diego-padres", "San Diego Padres", "#2f241d", "#ffc425"],
    ["san-francisco-giants", "San Francisco Giants", "#fd5a1e", "#27251f"],
  ]),
];

export function getTeam(league: League, slug: string) {
  return teams.find((t) => t.league === league && t.slug === slug);
}

export function teamsForLeague(league: League) {
  return teams.filter((t) => t.league === league);
}

export function divisionsForLeague(league: League) {
  const groups = new Map<string, Team[]>();
  for (const t of teamsForLeague(league)) groups.set(t.division, [...(groups.get(t.division) ?? []), t]);
  return [...groups.entries()].map(([name, list]) => ({ name, teams: list }));
}

export function teamHref(league: League, slug: string) {
  return `/${league}/${slug}`;
}
