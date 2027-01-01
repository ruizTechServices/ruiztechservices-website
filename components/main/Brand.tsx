export function Brand() {
  return (
    <span className="brand-wordmark">
      <svg
        viewBox="0 0 42 36"
        width="42"
        height="36"
        fill="none"
        aria-hidden="true"
      >
        <rect y="1" width="42" height="34" rx="7" fill="var(--orange)" />
        <path
          d="M9 11l8 7-8 7m11-1h12"
          stroke="currentColor"
          strokeWidth="3.6"
        />
      </svg>
      ruizTechServices
      <span className="brand-caret" aria-hidden="true">
        |
      </span>
    </span>
  );
}
