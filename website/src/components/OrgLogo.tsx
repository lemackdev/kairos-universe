import { externalLogoDarkPath, externalLogoPath } from "@/lib/externalLogos";

/** Organization emblem with its dark-theme variant; undefined when none is published, so callers keep their monogram. */
export function orgEmblem(organizationSlug: string, name: string, size?: number) {
  const path = externalLogoPath(organizationSlug);
  if (!path) return undefined;
  const dark = externalLogoDarkPath(organizationSlug);
  return <picture style={{ display: "contents" }}>
    {dark && <source media="(prefers-color-scheme: dark)" srcSet={dark} />}
    <img src={path} alt={`${name} logo`} width={size} height={size} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
  </picture>;
}
