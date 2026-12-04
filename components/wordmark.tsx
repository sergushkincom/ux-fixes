import Link from "next/link";

export function Wordmark() {
  return (
    <Link href="/" className="wordmark">
      <svg className="wordmark-mark" viewBox="0 0 18 18" aria-hidden="true">
        <path d="M1.5 13.5h7" />
        <path d="M2.4 11.4 7.6 4" />
        <path d="M10.2 15 13.2 8.4 16.2 15" />
        <path d="M9.6 6.2h7" />
      </svg>
      <span className="wordmark-text">
        <span className="wordmark-old">ux</span>
        <span className="wordmark-hyphen">-</span>
        <span>fixes</span>
      </span>
    </Link>
  );
}
