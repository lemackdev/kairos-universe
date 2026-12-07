import type { Metadata } from "next";

export const metadata: Metadata = { title: "Method" };

const principles = [
  ["Say it before it happens", "A forecast written after the result is a story. Ours are written, dated and sealed first."],
  ["Say how sure", "Every forecast carries a probability. Being confidently wrong costs more than being cautiously wrong."],
  ["Score everything", "Not a chosen sample. Every forecast the model makes is graded, including the embarrassing ones."],
  ["Small models with owners", "Each model does one narrow job and has a named person accountable for it."],
  ["Show the miss", "Misses are published beside hits, in the same size. That is the only reason the hits mean anything."],
  ["Plan for year three", "Systems are sized for years of use and judged over years, not over a launch week."],
];

export default function Method() {
  return (
    <>
      <section className="hero">
        <div className="frame">
          <p className="eyebrow">Method</p>
          <h1>Accountable by construction.</h1>
          <p className="lede">Asterion models are not asked to be impressive. They are asked to be checkable. These are the rules every one of them follows.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="frame rows">
          {principles.map(([title, text], i) => (
            <div className="row" key={title}><span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>
      <section className="band tint">
        <div className="frame two">
          <h2>No chat window.</h2>
          <div className="stack">
            <p className="lede">Asterion does not sell an assistant that answers anything. It builds decision-support: narrow models that put a probability and the reasons behind it in front of the person who has to decide, and then keep the receipts.</p>
            <p className="lede">Applied learning is used where it can be reviewed, and always with an accountable person attached.</p>
          </div>
        </div>
      </section>
    </>
  );
}
