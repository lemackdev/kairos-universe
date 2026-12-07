import Link from "next/link";

import { LedgerTable } from "@/components/site/LedgerTable";

const steps = [
  ["01", "State", "Before the event, the model writes down what it expects, in a form that can be wrong."],
  ["02", "Commit", "The forecast is timestamped and sealed. It cannot be edited after the fact."],
  ["03", "Score", "When the outcome arrives, the entry is graded. Confidence is graded as hard as the answer."],
  ["04", "Publish", "Hits and misses go on the same page, in the same type."],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="frame">
          <p className="eyebrow">Asterion Intelligence</p>
          <h1>Intelligence that <em>keeps score.</em></h1>
          <p className="lede">Asterion builds models that say what they expect, say how sure they are, and are graded against what actually happens. The record is open to anyone who wants to read it.</p>
          <div className="actions">
            <Link className="btn solid" href="/systems">Read the ledger</Link>
            <Link className="btn" href="/approach">How it works</Link>
          </div>
        </div>
      </section>

      <section className="band" style={{ paddingTop: 0 }}>
        <div className="frame">
          <LedgerTable />
          <p className="ledger-note">Stated is the probability the model gave before the series started. Right means the favoured side won. Misses stay on the page.</p>
        </div>
      </section>

      <section className="band">
        <div className="frame">
          <div className="section-head">
            <p className="eyebrow">What we measure</p>
            <h2>Most AI is judged on how much it can do. We judge ours on how often it was right, and how sure it said it was.</h2>
          </div>
          <div className="compare">
            <div><span className="others">Capability scores</span><h3>Track record</h3><p>Every forecast, its confidence and its result, in one table that keeps growing.</p></div>
            <div><span className="others">Answers that sound certain</span><h3>Calibration</h3><p>When we say 60%, about six in ten should come true. We publish whether they did.</p></div>
            <div><span className="others">Launch-day demos</span><h3>Long horizons</h3><p>Seasons, rosters and infrastructure take years. Models are built to be checked over years.</p></div>
          </div>
        </div>
      </section>

      <section className="band dark">
        <div className="frame">
          <div className="section-head">
            <p className="eyebrow">Method</p>
            <h2>Four steps, no exceptions.</h2>
          </div>
          <div className="steps">
            {steps.map(([n, title, text]) => (
              <div key={n}><span className="n">{n}</span><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="frame two">
          <div className="stack">
            <p className="eyebrow">Where it runs</p>
            <h2>Our own organization is the first place it is used.</h2>
          </div>
          <div className="stack">
            <p className="lede">Asterion is the parent company of Kairos Esports and provides its financial and organizational foundation. A competitive roster is a good test: results arrive every week, nobody can argue with a scoreline, and the plan has to hold for years.</p>
            <div className="actions" style={{ marginTop: 0 }}><Link className="btn" href="/ventures">Kairos Esports</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
