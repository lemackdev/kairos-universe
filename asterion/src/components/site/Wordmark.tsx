import Link from "next/link";

export function WordmarkMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 2 19.4 12.6 30 16 19.4 19.4 16 30 12.6 19.4 2 16 12.6 12.6Z" fill="currentColor" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="Asterion Intelligence, home">
      <WordmarkMark className="wordmark-mark" />
      <span className="wordmark-name">Asterion</span>
      <span className="wordmark-sub">Intelligence</span>
    </Link>
  );
}
