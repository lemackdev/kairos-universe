import { championIconSrc } from "@/lib/champions";

export function ChampionFavoritesRow({ champions }: { champions: string[] }) {
  if (!champions.length) return <>TBD</>;
  return (
    <span className="championRow">
      {champions.map((champion, index) => {
        const src = championIconSrc(champion);
        const title = `${champion} (${index === 0 ? "representative champion" : "also favored"})`;
        return src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={champion} className="championIcon" src={src} alt={champion} title={title} width={32} height={32} loading="lazy" />
        ) : (
          <span key={champion} className="badge badgeRole" title={title}>
            {champion}
          </span>
        );
      })}
    </span>
  );
}
