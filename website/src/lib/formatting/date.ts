// Display standard: dd-mm-yyyy. Records, URLs, ids, sorting and <time dateTime> keep ISO yyyy-mm-dd.
const isoDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
// An ISO date standing on its own inside prose, never part of an id, slug, path or timestamp.
const isoDateInTextPattern = /(?<![\w/.=-])(\d{4})-(\d{2})-(\d{2})(?![\w/-])/g;

export function formatDate(value: string | null | undefined): string {
  if (!value) return "TBD";
  const match = isoDatePattern.exec(value);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : value;
}

const monthNames = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const month = "(January|February|March|April|May|June|July|August|September|October|November|December)";
const pad = (day: string) => day.padStart(2, "0");
const number = (name: string) => String(monthNames.indexOf(name.toLowerCase()) + 1).padStart(2, "0");
// "April 20 to May 2, 2027", then "January 6, 2017", then "23 July 2004".
const monthRange = new RegExp(String.raw`\b${month} (\d{1,2}) (to|and) ${month} (\d{1,2}), (\d{4})\b`, "g");
const monthFirst = new RegExp(String.raw`\b${month} (\d{1,2}), (\d{4})\b`, "g");
const dayFirst = new RegExp(String.raw`\b(\d{1,2}) ${month} (\d{4})\b`, "g");

export function formatDatesInText(text: string): string {
  return text.replace(isoDateInTextPattern, "$3-$2-$1");
}

/** Dates spelled with a month name, for descriptive prose (never for quoted or journalistic text). */
export function formatWrittenDates(text: string): string {
  return text
    .replace(monthRange, (_, m1: string, d1: string, joiner: string, m2: string, d2: string, year: string) => `${pad(d1)}-${number(m1)}-${year} ${joiner} ${pad(d2)}-${number(m2)}-${year}`)
    .replace(monthFirst, (_, name: string, day: string, year: string) => `${pad(day)}-${number(name)}-${year}`)
    .replace(dayFirst, (_, day: string, name: string, year: string) => `${pad(day)}-${number(name)}-${year}`);
}

// Authored articles and posts keep their own wording for written-out dates.
const authoredKeys = new Set(["publications", "kairoswitter"]);

/** Rewrites dates in every prose string (one containing a space) of a generated structure, in place. */
export function formatDatesInProse<T>(value: T, authored = false): T {
  if (typeof value === "string") {
    if (!/\s/.test(value)) return value;
    const text = formatDatesInText(value);
    return (authored ? text : formatWrittenDates(text)) as T;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of Object.keys(record)) record[key] = formatDatesInProse(record[key], authored || authoredKeys.has(key));
  }
  return value;
}
