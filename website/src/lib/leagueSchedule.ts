// Deterministic regular-season schedule for double round-robin leagues.
// Each match week holds two rounds, so every team plays twice. Matches are best-of-three, Friday to Sunday.
// No results exist yet, so every series is unplayed and every record is 0-0.

export interface ScheduleTeam { key: string; name: string }
export interface ScheduledMatch { home: ScheduleTeam; away: ScheduleTeam }
export interface ScheduleDay { date: string; weekday: "Fri" | "Sat" | "Sun"; matches: ScheduledMatch[] }
export interface ScheduleWeek { number: number; start: string; end: string; days: ScheduleDay[] }
export interface DateRange { start: string; end: string }

const DAY_MS = 86_400_000;
const parse = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

// Circle method: n teams (even) -> n-1 rounds of n/2 matches, every pair once.
export function roundRobinRounds(teams: ScheduleTeam[]): ScheduledMatch[][] {
  const list = teams.slice();
  if (list.length % 2) list.push({ key: "__bye__", name: "BYE" });
  const n = list.length;
  const rounds: ScheduledMatch[][] = [];
  for (let round = 0; round < n - 1; round += 1) {
    const matches: ScheduledMatch[] = [];
    for (let i = 0; i < n / 2; i += 1) {
      const a = list[i]!;
      const b = list[n - 1 - i]!;
      if (a.key === "__bye__" || b.key === "__bye__") continue;
      matches.push(round % 2 === 0 ? { home: a, away: b } : { home: b, away: a });
    }
    rounds.push(matches);
    list.splice(1, 0, list.pop()!);
  }
  return rounds;
}

// Every pair twice: the second half repeats the first with the sides swapped.
export function doubleRoundRobinRounds(teams: ScheduleTeam[]): ScheduledMatch[][] {
  const first = roundRobinRounds(teams);
  return [...first, ...first.map((matches) => matches.map(({ home, away }) => ({ home: away, away: home })))];
}

// Spreads a week's matches over the days, earliest first, without a team playing twice on one day.
function assignDays(matches: ScheduledMatch[], capacity: number[]): ScheduledMatch[][] {
  const days: ScheduledMatch[][] = capacity.map(() => []);
  const busy = (day: ScheduledMatch[], match: ScheduledMatch) => day.some((other) =>
    [other.home.key, other.away.key].some((key) => key === match.home.key || key === match.away.key));
  const place = (index: number): boolean => {
    if (index === matches.length) return true;
    const match = matches[index]!;
    return days.some((day, dayIndex) => {
      if (day.length >= capacity[dayIndex]! || busy(day, match)) return false;
      day.push(match);
      if (place(index + 1)) return true;
      day.pop();
      return false;
    });
  };
  if (!place(0)) throw new Error("League week cannot be scheduled over the available days");
  return days;
}

// Friday-Sunday weekends in [start, end]; weekends overlapping a blackout range are dropped.
function openWeekends(start: string, end: string, blackouts: DateRange[]): number[] {
  const first = parse(start);
  const last = parse(end);
  const offset = (5 - new Date(first).getUTCDay() + 7) % 7;
  const weekends: number[] = [];
  for (let friday = first + offset * DAY_MS; friday + 2 * DAY_MS <= last; friday += 7 * DAY_MS) {
    const sunday = friday + 2 * DAY_MS;
    const blocked = blackouts.some((range) => parse(range.start) <= sunday && parse(range.end) >= friday);
    if (!blocked) weekends.push(friday);
  }
  return weekends;
}

const PLAYOFF_WEEKENDS = 3;

export function buildLeagueSchedule(teams: ScheduleTeam[], startDate: string, endDate: string, blackouts: DateRange[] = []): ScheduleWeek[] {
  const rounds = doubleRoundRobinRounds(teams);
  const matchWeeks = Array.from({ length: rounds.length / 2 }, (_, index) => [...rounds[index * 2]!, ...rounds[index * 2 + 1]!]);
  const weekends = openWeekends(startDate, endDate, blackouts);
  const usable = weekends.slice(0, Math.max(matchWeeks.length, weekends.length - PLAYOFF_WEEKENDS));
  const picks = matchWeeks.map((_, index) => {
    const position = matchWeeks.length === 1 ? 0 : Math.round((index * (usable.length - 1)) / (matchWeeks.length - 1));
    return usable[position]!;
  });
  return matchWeeks.map((matches, index) => {
    const friday = picks[index]!;
    const perDay = Math.ceil(matches.length / 3);
    const assigned = assignDays(matches, [perDay, perDay, matches.length - perDay * 2]);
    const weekdays = ["Fri", "Sat", "Sun"] as const;
    const days = weekdays.map((weekday, dayIndex) => ({ date: iso(friday + dayIndex * DAY_MS), weekday, matches: assigned[dayIndex]! }))
      .filter((day) => day.matches.length);
    return { number: index + 1, start: iso(friday), end: iso(friday + 2 * DAY_MS), days };
  });
}
