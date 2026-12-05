import { formatDate } from "@/lib/formatting/date";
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

export type DateWindow = { start: string; end: string };

function stageWindow(competition: CompetitionView, mode: "online" | "lan"): DateWindow | null {
  const stage = competition.stages.find((entry) => entry.mode === mode);
  return stage?.startDate && stage.endDate ? { start: stage.startDate, end: stage.endDate } : null;
}

const addDays = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** Saturday-Sunday weekends of the online regular season, one round on each day. */
export function roundWeekends(competition: CompetitionView): DateWindow[] {
  const regular = stageWindow(competition, "online");
  if (!regular) return [];
  const weekends: DateWindow[] = [];
  for (let start = regular.start; start <= regular.end; start = addDays(start, 7)) weekends.push({ start, end: addDays(start, 1) });
  return weekends;
}

export function formatWindow(window: DateWindow | null): string {
  return window ? `${formatDate(window.start)} \u2013 ${formatDate(window.end)}` : "Date TBD";
}

/** Unordered pairings: n * (n - 1) / 2, each played twice in the double round robin. */
export function roundRobinPairings<T>(teams: T[]): Array<[T, T]> {
  return teams.flatMap((team, index) => teams.slice(index + 1).map((opponent): [T, T] => [team, opponent]));
}

export function stageSummary(competition: CompetitionView): { online: boolean; playoffCity: string | null; regular: DateWindow | null; playoffs: DateWindow | null } {
  return {
    regular: stageWindow(competition, "online"),
    playoffs: stageWindow(competition, "lan"),
    online: competition.stages.some((stage) => stage.mode === "online"),
    playoffCity: competition.stages.find((stage) => stage.mode === "lan")?.location ?? null,
  };
}
