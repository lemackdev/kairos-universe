import type { Metadata } from "next";

import { kairospediaHref } from "@/lib/site";

export const metadata: Metadata = { title: "Company" };

export default function Company() {
  const wiki = kairospediaHref("/wiki/organizations/asterion-intelligence");
  return (
    <>
      <section className="hero">
        <div className="frame">
          <p className="eyebrow">Company</p>
          <h1>Founded by Adrian Vale.</h1>
          <p className="lede">Asterion Intelligence is led by its founder and chief executive, Adrian Vale. It is the parent company of Kairos Esports.</p>
          {wiki ? <div className="actions"><a className="btn" href={wiki}>More on Kairospedia</a></div> : null}
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="frame">
          <dl className="facts">
            <div><dt>Company</dt><dd>Asterion Intelligence</dd></div>
            <div><dt>Founder and CEO</dt><dd>Adrian Elias Vale</dd></div>
            <div><dt>Subsidiary</dt><dd>Kairos Esports</dd></div>
            <div><dt>Builds</dt><dd>Accountable forecasting and decision-support models</dd></div>
          </dl>
        </div>
      </section>
    </>
  );
}
