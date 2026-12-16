interface EnergyRhythmBarsProps {
  level: number;
  className?: string;
}

const BAR_HEIGHTS = [6, 9, 12, 15, 18] as const;

/**
 * Sereva signature detail: 5 vertical bars encoding mental energy 1–5.
 */
export function EnergyRhythmBars({
  level,
  className = "",
}: EnergyRhythmBarsProps) {
  const clamped = Math.max(1, Math.min(5, Math.round(level)));
  const activeColor =
    clamped <= 2
      ? "bg-terracotta"
      : clamped === 3
        ? "bg-amber-warm"
        : "bg-sage";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[3px] ${className}`}
    >
      {BAR_HEIGHTS.map((h, idx) => {
        const filled = idx < clamped;
        return (
          <span
            key={h}
            style={{ height: `${h}px` }}
            className={`w-[3px] rounded-full transition-colors duration-150 ${
              filled ? activeColor : "bg-linen-strong"
            }`}
          />
        );
      })}
    </span>
  );
}
