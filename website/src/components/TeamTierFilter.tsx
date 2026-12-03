"use client";

import { useState, type ReactNode } from "react";

export function TeamTierFilter({ tier3, children }: { tier3: ReactNode; children: ReactNode }) {
  const [tier, setTier] = useState<"all" | "tier-3">("all");
  return <>
    <div className="calendarFilters">
      <label>Tier
        <select value={tier} onChange={(event) => setTier(event.target.value as "all" | "tier-3")}>
          <option value="all">All teams</option>
          <option value="tier-3">Tier 3</option>
        </select>
      </label>
    </div>
    {tier === "all" && children}
    {tier3}
  </>;
}
