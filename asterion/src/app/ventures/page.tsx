import type { Metadata } from "next";

import { kairospediaHref } from "@/lib/site";

export const metadata: Metadata = { title: "Kairos" };

export default function Kairos() {
  const wiki = kairospediaHref("/wiki/organizations/kairos-esports");
  return (
    <>
      <section className="hero">
        <div className="frame">
          <p className="eyebrow">Kairos Esports</p>
          <h1>A team built to be measured.</h1>
          <p className="lede">Kairos Esports is a talent-development organization competing in League of Legends and Counter-Strike. Asterion Intelligence is its parent company and provides its financial and organizational foundation.</p>
          {wiki ? <div className="actions"><a className="btn solid" href={wiki}>Kairos Esports on Kairospedia</a></div> : null}
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="frame two">
          <dl className="facts">
            <div><dt>Relationship</dt><dd>Subsidiary of Asterion Intelligence</dd></div>
            <div><dt>Games</dt><dd>League of Legends, Counter-Strike</dd></div>
            <div><dt>Approach</dt><dd>Player development over superteams; long-term infrastructure over short-term publicity.</dd></div>
          </dl>
          <div className="stack">
            <p className="lede">Coaching and analytics are treated as core competitive advantages. A roster produces a result every week, which makes it a fair place to test a model that has to show its record.</p>
          </div>
        </div>
      </section>
    </>
  );
}
