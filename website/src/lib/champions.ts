import championManifest from "../../public/champion-icons/16.21.1/manifest.json";

// Records spell champions by display name ("Kai'Sa"), by Data Dragon id ("Kaisa") or by short name.
const normalize = (champion: string) => champion.toLowerCase().replace(/[^a-z0-9]/g, "");
const aliases: Record<string, string> = { renata: "renataglasc" };

const iconByKey = new Map(
  championManifest.icons.flatMap((icon) => {
    const src = `/champion-icons/${championManifest.version}/${icon.file}`;
    return [[normalize(icon.id), src], [normalize(icon.name), src]] as const;
  }),
);

/** Local Data Dragon square portrait for a recorded champion, or null when none matches. */
export function championIconSrc(champion: string): string | null {
  const key = normalize(champion);
  return iconByKey.get(aliases[key] ?? key) ?? null;
}
