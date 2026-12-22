import { Camera } from "lucide-react";

/**
 * Original geometric crest mark for Vidya Educational Society / Sri Sai Ram High School.
 * Pure SVG vector — no third-party logos or assets.
 */
export function SchoolCrest({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 3L41 9.5V22.5C41 33.4 33.8 41.2 24 45C14.2 41.2 7 33.4 7 22.5V9.5L24 3Z"
        fill="#0F2342"
        stroke="#C89B3C"
        strokeWidth="2.2"
      />
      <path
        d="M24 9L35.5 13.4V22.2C35.5 29.8 30.6 35.6 24 38.6C17.4 35.6 12.5 29.8 12.5 22.2V13.4L24 9Z"
        fill="#17325B"
        stroke="#C89B3C"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      {/* Open book emblem */}
      <path
        d="M16 26.5C18.8 25.3 21.5 25.5 24 27C26.5 25.5 29.2 25.3 32 26.5V19.2C29.2 18 26.5 18.2 24 19.8C21.5 18.2 18.8 18 16 19.2V26.5Z"
        fill="#FAF9F6"
      />
      <path d="M24 19.8V27" stroke="#0F2342" strokeWidth="1.2" />
      {/* Subtle heritage star/lamp ray */}
      <path
        d="M24 12.2L25.2 15.1L28.2 15.4L25.9 17.3L26.6 20.1L24 18.6L21.4 20.1L22.1 17.3L19.8 15.4L22.8 15.1L24 12.2Z"
        fill="#C89B3C"
      />
      {/* Bottom teal ribbon accent */}
      <path d="M18 31.2H30" stroke="#0D7A7E" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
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
 * photography. Prevents using third-party/reference photos during Sprint 1.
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
      {/* Subtle geometric grid / architectural lines */}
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
