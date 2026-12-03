import { formatDate } from "@/lib/formatting/date";

export function NarrativeDateDisplay({
  date,
  episode,
}: {
  date: string;
  episode: number;
}) {
  return (
    <dl>
      <div>
        <dt>Narrative date</dt>
        <dd>
          <time dateTime={date}>{formatDate(date)}</time>
        </dd>
      </div>
      <div>
        <dt>Current episode</dt>
        <dd>{episode}</dd>
      </div>
    </dl>
  );
}
