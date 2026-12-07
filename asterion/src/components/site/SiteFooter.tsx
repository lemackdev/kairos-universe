import Link from "next/link";

import { navItems } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="frame">
        <p>Asterion Intelligence. Every forecast is on the record.</p>
        <nav aria-label="Footer">
          {navItems.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
