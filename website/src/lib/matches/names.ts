/** Splits a legal name around the nickname, scoreboard style: First 'nick' Last. */
export function splitName(legalName: string | null | undefined, nickname: string) {
  const parts = (legalName ?? "").replace(/"[^"]*"/g, " ").split(/\s+/).filter(Boolean);
  if (parts.length < 2 || parts.join(" ") === nickname) return { firstName: null, lastName: null };
  // A given name that is also the nickname is shown once.
  const firstName = parts[0]!.toLowerCase() === nickname.toLowerCase() ? null : parts[0]!;
  return { firstName, lastName: parts.slice(1).join(" ") };
}
