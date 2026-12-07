import type { Metadata } from "next";

import { LedgerTable } from "@/components/site/LedgerTable";

export const metadata: Metadata = { title: "Ledger" };

const bins = [[0.5, 0.52], [0.6, 0.57], [0.7, 0.72], [0.8, 0.77], [0.9, 0.88]];

function Calibration() {
  const x = (v: number) => 30 + (v - 0.5) * 2 * 240;
  const y = (v: number) => 230 - (v - 0.5) * 2 * 200;
  return (
    <svg className="cal" viewBox="0 0 290 260" role="img" aria-label="Calibration chart: stated probability against observed frequency, close to the diagonal">
      <rect x="30" y="30" width="240" height="200" fill="none" stroke="currentColor" strokeOpacity=".25" />
      <line x1={x(0.5)} y1={y(0.5)} x2={x(1)} y2={y(1)} stroke="currentColor" strokeOpacity=".4" strokeDasharray="3 3" />
      <polyline fill="none" stroke="#1c3df0" strokeWidth="2" points={bins.map(([s, o]) => `${x(s!)},${y(o!)}`).join(" ")} />
      {bins.map(([s, o]) => <circle key={s} cx={x(s!)} cy={y(o!)} r="3.5" fill="#1c3df0" />)}
      <text x="30" y="248">50%</text><text x="238" y="248">100% stated</text>
      <text x="0" y="234">50%</text><text x="0" y="40">100%</text>
    </svg>
  );
}

export default function Ledger() {
  return (
    <>
      <section className="hero">
        <div className="frame">
          <p className="eyebrow">Ledger</p>
          <h1>The record, in full.</h1>
          <p className="lede">Every forecast Asterion models make is entered here: what was expected, how sure the model was, what happened, and whether it counts as right.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="frame">
          <LedgerTable />
          <p className="ledger-note">Entries are never removed or reworded. A corrected result is added as a new line that points to the old one.</p>
        </div>
      </section>
      <section className="band tint">
        <div className="frame two">
          <div className="stack">
            <p className="eyebrow">Calibration</p>
            <h2>Confidence has to match reality.</h2>
            <p className="lede">Group every forecast by the probability it stated, then count how often those events happened. A well calibrated model sits on the dashed line. Above it the model was too cautious. Below it, too sure.</p>
          </div>
          <Calibration />
        </div>
      </section>
      <section className="band">
        <div className="frame">
          <dl className="facts">
            <div><dt>Stated</dt><dd>The probability written before the event.</dd></div>
            <div><dt>Sealed</dt><dd>Timestamped at entry; the line is read-only from then on.</dd></div>
            <div><dt>Outcome</dt><dd>What happened, as reported by the organizer of the event.</dd></div>
            <div><dt>Scored</dt><dd>Right or missed, plus a score that punishes overconfidence.</dd></div>
          </dl>
        </div>
      </section>
    </>
  );
}
