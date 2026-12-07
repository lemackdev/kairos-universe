export interface LedgerEntry { date: string; question: string; stated: string; outcome: string; hit: boolean }

export const sampleEntries: LedgerEntry[] = [
  { date: "19 Feb", question: "Cloud9 vs Kairos, best of three", stated: "Kairos 58%", outcome: "Kairos 2-1", hit: true },
  { date: "19 Feb", question: "Dignitas vs Team Liquid, best of three", stated: "Dignitas 55%", outcome: "Team Liquid 2-0", hit: false },
  { date: "19 Feb", question: "FlyQuest vs Shopify Rebellion, best of three", stated: "FlyQuest 52%", outcome: "FlyQuest 2-1", hit: true },
  { date: "20 Feb", question: "LYON vs Sentinels, best of three", stated: "LYON 61%", outcome: "LYON 2-0", hit: true },
  { date: "20 Feb", question: "Shopify Rebellion vs Kairos, best of three", stated: "Kairos 54%", outcome: "Kairos 2-1", hit: true },
  { date: "21 Feb", question: "LYON vs FlyQuest, best of three", stated: "LYON 57%", outcome: "FlyQuest 2-1", hit: false },
];

export function LedgerTable({ entries = sampleEntries, caption = "Forecast ledger, LCS week 1" }: { entries?: LedgerEntry[]; caption?: string }) {
  return (
    <div className="ledger-wrap">
      <table className="ledger">
        <caption>{caption}</caption>
        <thead><tr><th>Date</th><th>Question</th><th className="num">Stated</th><th className="num">Outcome</th><th className="num">Scored</th></tr></thead>
        <tbody>
          {entries.map((e) => (
            <tr key={`${e.date}-${e.question}`}>
              <td className="mono">{e.date}</td><td>{e.question}</td><td className="num">{e.stated}</td><td className="num">{e.outcome}</td>
              <td className={`num ${e.hit ? "hit" : "miss"}`}>{e.hit ? "Right" : "Missed"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
