const raw = process.env.NEXT_PUBLIC_KAIROSPEDIA_URL?.trim();

/** Kairospedia origin: same site when embedded under /asterion, otherwise the configured URL (or none). */
export const kairospediaOrigin: string | null = process.env.NEXT_PUBLIC_EMBED === "1" ? "" : raw ? raw.replace(/\/+$/, "") : null;

export function kairospediaHref(pathname: string): string | null {
  if (kairospediaOrigin === null) return null;
  return `${kairospediaOrigin}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

export const navItems = [
  { label: "Method", href: "/approach" },
  { label: "Ledger", href: "/systems" },
  { label: "Kairos", href: "/ventures" },
  { label: "Company", href: "/company" },
] as const;
