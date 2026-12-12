import logos from "../../../assets/branding/competitions/manifest.json";

const logosBySlug = new Map(logos.logos.map((logo) => [logo.slug, logo]));

const prefixes: Array<[string, string]> = [
  ["naoc-2027-", "naoc-2027"],
  ["americas-lan-", "americas-lan"], ["demacia-cup-global-", "demacia-cup-global"], ["rift-masters-", "rift-masters"], ["wsci-", "wsci"], ["xse-pro-", "xse-pro"],
  ["lck-challengers-", "lck"], ["lck-", "lck"], ["lcp-challengers-", "lcp"], ["lcp-", "lcp"],
  ["lcs-", "lcs"], ["nacl-", "lcs"], ["lec-", "lec"], ["emea-masters-", "lec"],
  ["lpl-", "lpl"], ["ldl-", "lpl"], ["cblol-", "cblol"], ["circuito-desafiante-", "cblol"],
  ["crossroads-challengers-", "crossroads"], ["crossroads-cup-", "crossroads"],
  ["blast-", "blast"], ["cct-", "cct"], ["dreamhack-open-", "dreamhack-open"],
  ["elisa-masters-", "elisa-masters"], ["epicenter-", "epicenter"],
  ["esl-challenger-league-", "esl-challenger-league"], ["esl-pro-league-", "esl-pro-league"],
  ["esports-world-cup-", "esports-world-cup"], ["first-stand-", "first-stand"],
  ["fissure-", "fissure"], ["fragadelphia-", "fragadelphia"], ["iem-", "iem"],
  ["mid-season-invitational-", "mid-season-invitational"], ["pgl-", "pgl"],
  ["starladder-", "starladder"], ["thunderpick-", "thunderpick"],
  ["world-championship-", "world-championship"], ["zotac-cup-masters-", "zotac-cup-masters"],
];

export function competitionLogo(slug: string, name: string) {
  const key = prefixes.find(([prefix]) => slug.startsWith(prefix))?.[1];
  const logo = key ? logosBySlug.get(key) : undefined;
  return logo ? <img src={`/branding/competitions/${logo.file}`} alt={`${name} logo`} data-surface={logo.surface} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} /> : undefined;
}
