export type CsStatLine = {
  playerId: string;
  displayName: string;
  team: string;
  kills: number;
  deaths: number;
  assists: number;
  adr: number;
  /** Present only where the record already carries a rating; otherwise it is calculated. */
  rating?: number;
};

export type CsScoreGame = {
  number: number;
  map: string;
  roundsPlayed: number;
  pickedBy?: string;
  overtime?: boolean;
  kairosRounds?: number;
  opponentRounds?: number;
  mainRounds?: number;
  academyRounds?: number;
  players: CsStatLine[];
  opponentPlayers?: CsStatLine[];
};

export type CsTotalLine = CsStatLine & { rounds: number; rating: number };

/**
 * Kairospedia Rating 3.0. HLTV does not publish its 3.0 formula, so this follows the community
 * reconstruction of Rating 2.0, with KAST derived from the box score because rounds are not recorded.
 */
export function csRating({ kills, deaths, assists, adr, rounds }: { kills: number; deaths: number; assists: number; adr: number; rounds: number }): number {
  if (rounds <= 0) return 0;
  const kpr = kills / rounds;
  const dpr = Math.min(1, deaths / rounds);
  const apr = assists / rounds;
  // Share of rounds survived, plus rounds lost to death that still held a kill, assist or trade.
  const kast = 100 * (1 - dpr * (1 - Math.min(0.85, 0.2 + 0.5 * (kpr + apr))));
  const impact = 2.13 * kpr + 0.42 * apr - 0.41;
  const rating = 0.0073 * kast + 0.3591 * kpr - 0.5329 * dpr + 0.2372 * impact + 0.0032 * adr + 0.1587;
  return Math.max(0, Math.round(rating * 100) / 100);
}

function byRating(a: CsTotalLine, b: CsTotalLine) {
  return b.rating - a.rating || b.kills - a.kills;
}

export function csMapLines(game: CsScoreGame, teamId: string): CsTotalLine[] {
  return [...game.players, ...(game.opponentPlayers ?? [])]
    .filter((line) => line.team === teamId)
    .map((line) => ({ ...line, rounds: game.roundsPlayed, rating: line.rating ?? csRating({ ...line, rounds: game.roundsPlayed }) }))
    .sort(byRating);
}

/** All-maps totals: counts are summed and ADR is weighted by rounds. Recorded series figures win over recalculation. */
export function csSeriesLines(games: CsScoreGame[], teamId: string, recorded: CsStatLine[] = []): CsTotalLine[] {
  const totals = new Map<string, CsTotalLine & { damage: number }>();
  for (const game of games) {
    for (const line of csMapLines(game, teamId)) {
      const key = line.playerId === "TBD" ? line.displayName : line.playerId;
      const total = totals.get(key) ?? { ...line, kills: 0, deaths: 0, assists: 0, adr: 0, rounds: 0, rating: 0, damage: 0 };
      total.kills += line.kills;
      total.deaths += line.deaths;
      total.assists += line.assists;
      total.damage += line.adr * game.roundsPlayed;
      total.rounds += game.roundsPlayed;
      totals.set(key, total);
    }
  }
  return [...totals.values()]
    .map(({ damage, ...total }) => {
      const stored = recorded.find((line) => line.playerId === total.playerId && line.team === teamId);
      const adr = stored?.adr ?? Math.round((damage / total.rounds) * 10) / 10;
      return { ...total, adr, rating: stored?.rating ?? csRating({ ...total, adr }) };
    })
    .sort(byRating);
}
