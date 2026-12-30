"use client";

type Props = {
  primary: string;
  secondary?: string;
  className?: string;
};

/**
 * Splits section headings into clearly spaced, overflow-masked word spans.
 * Uses flex-wrap + gap-x so words NEVER collapse together at any font size.
 */
export default function SplitHeading({
  primary,
  secondary,
  className = "",
}: Props) {
  const renderLine = (text: string, muted: boolean) => (
    <span
      aria-hidden="true"
      className="flex flex-wrap gap-x-[0.28em] gap-y-[0.04em]"
    >
      {text.split(" ").map((word, idx) => (
        <span key={`${word}-${idx}`} className="reveal-mask">
          <span
            className={`split-word inline-block will-change-transform ${
              muted ? "text-muted" : "text-paper"
            }`}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  );

  const accessibleLabel = [primary, secondary].filter(Boolean).join(" ");

  return (
    <h2
      aria-label={accessibleLabel}
      className={`text-[clamp(2rem,4vw,3.4rem)] font-light leading-[1.08] tracking-[-0.03em] ${className}`}
    >
      {renderLine(primary, false)}
      {secondary && renderLine(secondary, true)}
    </h2>
  );
}
