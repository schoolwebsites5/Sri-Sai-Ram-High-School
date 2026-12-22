import { Camera } from "lucide-react";

/**
 * Official Sri Sai Ram High School crest (`/images/school-logo.png`, 780×621).
 * Preserves the exact 1.256:1 aspect ratio (`object-contain`).
 * Set `onDark` when placed on navy/dark surfaces so the ribbon & gold ring
 * stay sharp with a clean white badge backing.
 */
export function SchoolCrest({
  className = "h-11 w-auto",
  onDark = false,
  priority = false,
}: {
  className?: string;
  onDark?: boolean;
  priority?: boolean;
}) {
  if (onDark) {
    return (
      <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-gold-500/40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/school-logo.png"
          alt="Sri Sai Ram High School emblem"
          width={780}
          height={621}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={`object-contain ${className}`}
        />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/school-logo.png"
      alt="Sri Sai Ram High School emblem"
      width={780}
      height={621}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`shrink-0 object-contain ${className}`}
    />
  );
}

const THEME_CLASSES: Record<
  "navy" | "teal" | "gold" | "slate",
  { bg: string; accent: string; chip: string; ink: string; stroke: string }
> = {
  navy: {
    bg: "bg-navy-900",
    accent: "bg-gold-500/20",
    chip: "bg-white/10 text-gold-200 border-gold-500/35",
    ink: "text-white",
    stroke: "#C89B3C",
  },
  teal: {
    bg: "bg-teal-700",
    accent: "bg-gold-500/25",
    chip: "bg-white/15 text-white border-white/25",
    ink: "text-white",
    stroke: "#FAF9F6",
  },
  gold: {
    bg: "bg-gold-100",
    accent: "bg-navy-900/10",
    chip: "bg-navy-900 text-gold-100 border-navy-900/20",
    ink: "text-navy-900",
    stroke: "#0F2342",
  },
  slate: {
    bg: "bg-navy-800",
    accent: "bg-teal-600/30",
    chip: "bg-teal-600/40 text-white border-teal-100/25",
    ink: "text-white",
    stroke: "#0D7A7E",
  },
};

/**
 * Clean geometric architectural placeholder slot labeled for future real campus
 * photography. Prevents using third-party/reference photos during development.
 */
export function PhotoPlaceholder({
  label,
  sublabel,
  theme = "navy",
  className = "h-full w-full",
  compact = false,
}: {
  label: string;
  sublabel?: string;
  theme?: "navy" | "teal" | "gold" | "slate";
  className?: string;
  compact?: boolean;
}) {
  const palette = THEME_CLASSES[theme];

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden ${palette.bg} ${palette.ink} ${className}`}
      role="img"
      aria-label={`${label}${sublabel ? ` — ${sublabel}` : ""}`}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`grid-${theme}-${compact ? "c" : "f"}`}
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="0.9"
            />
          </pattern>
        </defs>
        <rect
          width="400"
          height="260"
          fill={`url(#grid-${theme}-${compact ? "c" : "f"})`}
        />
        <circle
          cx="340"
          cy="45"
          r="95"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1.5"
        />
        <circle
          cx="60"
          cy="230"
          r="110"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1.2"
        />
      </svg>

      <div
        className={`relative z-10 flex max-w-[85%] flex-col items-center text-center ${
          compact ? "gap-1.5 px-3 py-2" : "gap-2.5 px-5 py-4"
        }`}
      >
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase ${palette.chip}`}
        >
          <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Photo Slot
        </span>
        <p
          className={`font-display font-semibold leading-snug ${
            compact ? "text-xs" : "text-sm sm:text-base"
          }`}
        >
          {label}
        </p>
        {sublabel && !compact ? (
          <p className="text-xs opacity-75">{sublabel}</p>
        ) : null}
      </div>
    </div>
  );
}
