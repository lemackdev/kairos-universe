import Link from "next/link";

export default function NotFound() {
  return (
    <section className="band">
      <div className="frame stack">
        <span className="eyebrow">404</span>
        <h1>No entry for that page.</h1>
        <p className="lede">The address may have changed. The record starts on the front page.</p>
        <div className="actions"><Link className="btn solid" href="/">Back to the front page</Link></div>
      </div>
    </section>
  );
}
