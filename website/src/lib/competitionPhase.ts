import type { CompetitionView } from "@/types/catalog";

export type CompetitionPhase = "finished" | "live" | "upcoming";
export const phaseLabels: Record<CompetitionPhase, string> = { finished: "Finished", live: "Live", upcoming: "Upcoming" };

// Phase comes from the story date, not the stored status: a tournament is live while the narrative date is inside its dates.
export function phaseOf(competition: Pick<CompetitionView, "startDate" | "endDate">, today: string): CompetitionPhase {
  const start = competition.startDate, end = competition.endDate ?? competition.startDate;
  if (!start || !end) return "upcoming";
  if (end < today) return "finished";
  return start <= today ? "live" : "upcoming";
}
