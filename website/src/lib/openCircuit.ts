import type { CompetitionView, KairospediaCatalog, TeamView } from "@/types/catalog";

export const OPEN_CIRCUIT_SERIES = "series-naoc";
export const OPEN_CIRCUIT_NAME = "North American Open Circuit";

export function openCircuitSplits(catalog: KairospediaCatalog): CompetitionView[] {
  return catalog.competitions.filter((competition) => competition.seriesId === OPEN_CIRCUIT_SERIES)
    .sort((a, b) => (a.splitNumber ?? 0) - (b.splitNumber ?? 0));
}

/** Every participant, including the Kairos representative, resolved to its team view. */
export function openCircuitTeams(catalog: KairospediaCatalog): TeamView[] {
  const byId = new Map([...catalog.teams, ...(catalog.openCircuit?.teams ?? [])].map((team) => [team.id, team]));
  return (openCircuitSplits(catalog)[0]?.participants ?? []).map((participant) => byId.get(participant.id)!);
}

/** Single round robin as unordered, undated pairings: n * (n - 1) / 2 series. */
export function roundRobinPairings<T>(teams: T[]): Array<[T, T]> {
  return teams.flatMap((team, index) => teams.slice(index + 1).map((opponent): [T, T] => [team, opponent]));
}

export function stageSummary(competition: CompetitionView): { online: boolean; playoffCity: string | null } {
  return {
    online: competition.stages.some((stage) => stage.mode === "online"),
    playoffCity: competition.stages.find((stage) => stage.mode === "lan")?.location ?? null,
  };
}
