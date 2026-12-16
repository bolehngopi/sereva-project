interface SerevaLogoProps {
  className?: string;
  inverted?: boolean;
  showWordmark?: boolean;
}

/**
 * Flat single-ink botanical mark + wordmark (unslop: no gradient tile, no sparkle).
 */
export function SerevaLogo({
  className = "",
  inverted = false,
  showWordmark = true,
}: SerevaLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={`size-5 shrink-0 ${inverted ? "text-[#ebf2ed]" : "text-sage"}`}
      >
        <path
          d="M12 20.5C12 13 16.2 7.5 20.5 5.5C20 12 16.8 17.2 12 20.5Z"
          fill="currentColor"
        />
        <path
          d="M12 20.5C12 14.2 8.2 9.8 3.5 8.5C4.2 13.8 7.4 17.8 12 20.5Z"
          fill="currentColor"
          fillOpacity="0.4"
        />
      </svg>
      {showWordmark ? (
        <span
          className={`text-[17px] leading-none font-medium tracking-[-0.01em] ${
            inverted ? "text-[#ebf2ed]" : "text-ink"
          }`}
        >
          Sereva
        </span>
      ) : null}
    </span>
  );
}
