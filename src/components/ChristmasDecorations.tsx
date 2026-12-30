import React from 'react';

/**
 * Annual Christmas theme window: December 1 through December 28 (inclusive).
 * On December 29, the theme reverts to normal and the top-bar tree icon is hidden
 * until December 1 of the following year.
 */
export function isChristmasSeasonDate(date: Date = new Date()): boolean {
  return date.getMonth() === 11 && date.getDate() >= 1 && date.getDate() <= 28;
}

interface ChristmasTreeButtonProps {
  isActive: boolean;
  onClick: () => void;
  variant?: 'header' | 'nav';
}

/**
 * Compact Christmas tree toggle button for the top bar.
 */
export const ChristmasTreeButton: React.FC<ChristmasTreeButtonProps> = ({
  isActive,
  onClick,
  variant = 'nav',
}) => {
  const baseClasses =
    variant === 'nav'
      ? 'w-11 h-11 rounded-full flex items-center justify-center transition-all relative shrink-0'
      : 'w-11 h-11 rounded-full flex items-center justify-center transition-all relative shrink-0';

  const stateClasses = isActive
    ? 'bg-gradient-to-br from-[#c81e2b] to-[#14532d] border border-amber-300/80 shadow-lg shadow-red-600/35 ring-2 ring-red-500/30 scale-105 hover:brightness-110'
    : variant === 'nav'
    ? 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:border-emerald-300 dark:hover:border-emerald-700'
    : 'hover:bg-emerald-50 dark:hover:bg-emerald-950/60 border border-transparent hover:border-emerald-200 dark:hover:border-emerald-800/70';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isActive ? 'Turn off Christmas skin' : 'Turn on Christmas skin'}
      aria-pressed={isActive}
      title={isActive ? 'Christmas Skin: ON (click to disable)' : 'Switch to Christmas Skin'}
      className={`${baseClasses} ${stateClasses}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={variant === 'nav' ? 19 : 20}
        height={variant === 'nav' ? 19 : 20}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        {/* Golden Star on top */}
        <path
          d="M12 1.6l.85 1.72 1.9.28-1.38 1.34.33 1.89L12 5.93l-1.7.9.33-1.89L9.25 3.6l1.9-.28L12 1.6z"
          fill="#facc15"
          className={isActive ? 'christmas-star-glow' : ''}
        />
        {/* Pine tree tiers */}
        <path
          d="M12 5.4L7.4 10.6h2.1L6 15h2.2L4.8 19.2h14.4L15.8 15H18l-3.5-4.4h2.1L12 5.4z"
          fill={isActive ? '#22c55e' : '#16a34a'}
          stroke={isActive ? '#dcfce7' : '#15803d'}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        {/* Trunk */}
        <rect x="10.6" y="19.2" width="2.8" height="3.2" rx="0.6" fill="#92400e" />
        {/* Red & Gold ornaments */}
        <circle cx="10.4" cy="11.2" r="1.05" fill="#ef4444" />
        <circle cx="13.8" cy="13.3" r="1.05" fill="#facc15" />
        <circle cx="9.2" cy="16.5" r="1.1" fill="#facc15" />
        <circle cx="14.6" cy="17" r="1.15" fill="#ef4444" />
        <circle cx="12" cy="15.3" r="0.9" fill="#ffffff" />
      </svg>
    </button>
  );
};

/**
 * Tiny holly & berry accent pinned to the corner of the brand icon box.
 */
export const ChristmasBrandHolly: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    className="absolute -top-2 -right-2 pointer-events-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
    aria-hidden="true"
  >
    {/* Holly leaves */}
    <path
      d="M12 13c-1.5-4.5-6-6.5-9-5 1.8 2.2 1.2 4.8-1 6.5 3.5.5 6.8-.2 10-1.5z"
      fill="#16a34a"
      stroke="#052e16"
      strokeWidth="0.8"
    />
    <path
      d="M12 13c1.5-4.5 6-6.5 9-5-1.8 2.2-1.2 4.8 1 6.5-3.5.5-6.8-.2-10-1.5z"
      fill="#22c55e"
      stroke="#052e16"
      strokeWidth="0.8"
    />
    {/* Red berries */}
    <circle cx="12" cy="12.5" r="2.2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.6" />
    <circle cx="9.8" cy="14.6" r="1.9" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.6" />
    <circle cx="14.2" cy="14.6" r="1.9" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.6" />
    <circle cx="11.4" cy="11.9" r="0.55" fill="#fecaca" />
  </svg>
);

/**
 * Festive holiday ribbon + hanging twinkling Christmas string lights along the top bar.
 */
export const ChristmasTopBarDecor: React.FC = () => (
  <>
    {/* Crisp 3px candy/holiday stripe along the very top */}
    <div
      aria-hidden="true"
      className="christmas-ribbon-bar absolute top-0 left-0 right-0 h-[3px] pointer-events-none z-20"
    />
    {/* Hanging twinkling string lights beneath the top bar */}
    <div
      aria-hidden="true"
      className="absolute top-full left-0 right-0 h-7 pointer-events-none overflow-hidden select-none z-10"
    >
      <svg className="w-full h-7" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="christmas-lights-pattern"
            x="0"
            y="0"
            width="160"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            {/* Scalloped evergreen cord */}
            <path
              d="M0 1 Q40 13 80 3 Q120 13 160 1"
              fill="none"
              stroke="#14532d"
              strokeWidth="2"
            />
            {/* Tiny pine needles along cord */}
            <path
              d="M14 4 l-3 4 M26 7 l2 4 M54 7 l-2 4 M66 4 l3 4 M94 4 l-3 4 M106 7 l2 4 M134 7 l-2 4 M146 4 l3 4"
              stroke="#166534"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Bulb 1: Crimson Red */}
            <g className="christmas-bulb-a" style={{ color: '#ef4444' }}>
              <rect x="18" y="5" width="4" height="3" rx="0.7" fill="#14532d" />
              <ellipse cx="20" cy="13.5" rx="3.4" ry="5.2" fill="#ef4444" />
              <ellipse cx="19" cy="11.8" rx="1" ry="1.8" fill="#fecaca" opacity="0.85" />
            </g>

            {/* Bulb 2: Warm Gold */}
            <g className="christmas-bulb-b" style={{ color: '#facc15' }}>
              <rect x="58" y="6" width="4" height="3" rx="0.7" fill="#14532d" />
              <ellipse cx="60" cy="14.5" rx="3.4" ry="5.2" fill="#facc15" />
              <ellipse cx="59" cy="12.8" rx="1" ry="1.8" fill="#fef9c3" opacity="0.9" />
            </g>

            {/* Bulb 3: Festive Green */}
            <g className="christmas-bulb-a" style={{ color: '#22c55e', animationDelay: '0.6s' }}>
              <rect x="98" y="5" width="4" height="3" rx="0.7" fill="#14532d" />
              <ellipse cx="100" cy="13.5" rx="3.4" ry="5.2" fill="#22c55e" />
              <ellipse cx="99" cy="11.8" rx="1" ry="1.8" fill="#dcfce7" opacity="0.85" />
            </g>

            {/* Bulb 4: Warm Snow / Red Alternation */}
            <g className="christmas-bulb-b" style={{ color: '#fb7185', animationDelay: '0.9s' }}>
              <rect x="138" y="6" width="4" height="3" rx="0.7" fill="#14532d" />
              <ellipse cx="140" cy="14.5" rx="3.4" ry="5.2" fill="#fef3c7" />
              <ellipse cx="139" cy="12.8" rx="1" ry="1.8" fill="#ffffff" opacity="0.95" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="28" fill="url(#christmas-lights-pattern)" />
      </svg>
    </div>
  </>
);

const SNOWFLAKES = [
  { left: '3%', size: 10, duration: 13, delay: -2, opacity: 0.45, sway: '18px', glyph: '❄' },
  { left: '8%', size: 6, duration: 16, delay: -7, opacity: 0.35, sway: '-14px', glyph: '•' },
  { left: '14%', size: 12, duration: 15, delay: -11, opacity: 0.4, sway: '22px', glyph: '❅' },
  { left: '19%', size: 7, duration: 12, delay: -4, opacity: 0.35, sway: '-16px', glyph: '•' },
  { left: '25%', size: 11, duration: 18, delay: -9, opacity: 0.42, sway: '20px', glyph: '❄' },
  { left: '31%', size: 6, duration: 14, delay: -1, opacity: 0.32, sway: '-18px', glyph: '•' },
  { left: '37%', size: 13, duration: 17, delay: -13, opacity: 0.38, sway: '16px', glyph: '❆' },
  { left: '43%', size: 7, duration: 11, delay: -6, opacity: 0.3, sway: '-12px', glyph: '•' },
  { left: '49%', size: 10, duration: 16, delay: -3, opacity: 0.4, sway: '24px', glyph: '❄' },
  { left: '55%', size: 8, duration: 14, delay: -10, opacity: 0.34, sway: '-20px', glyph: '❅' },
  { left: '61%', size: 6, duration: 19, delay: -5, opacity: 0.3, sway: '14px', glyph: '•' },
  { left: '67%', size: 12, duration: 15, delay: -14, opacity: 0.42, sway: '-16px', glyph: '❄' },
  { left: '73%', size: 7, duration: 13, delay: -8, opacity: 0.35, sway: '18px', glyph: '•' },
  { left: '79%', size: 11, duration: 17, delay: -2, opacity: 0.38, sway: '-22px', glyph: '❆' },
  { left: '85%', size: 6, duration: 12, delay: -12, opacity: 0.32, sway: '16px', glyph: '•' },
  { left: '91%', size: 12, duration: 16, delay: -6, opacity: 0.42, sway: '-18px', glyph: '❄' },
  { left: '96%', size: 8, duration: 14, delay: -9, opacity: 0.35, sway: '12px', glyph: '❅' },
];

/**
 * Gentle, lightweight snowfall & subtle corner holly ornament overlay.
 * Completely pointer-events-none so it never interferes with staging work.
 */
export const ChristmasAmbientOverlay: React.FC = () => (
  <>
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[45] overflow-hidden select-none"
    >
      {SNOWFLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="christmas-snowflake text-white/90"
          style={
            {
              left: flake.left,
              fontSize: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              '--snow-sway': flake.sway,
              textShadow: '0 0 6px rgba(255,255,255,0.45)',
            } as React.CSSProperties
          }
        >
          {flake.glyph}
        </span>
      ))}
    </div>

    {/* Subtle festive holly & red ornament vignette in bottom-left corner */}
    <div
      aria-hidden="true"
      className="fixed bottom-4 left-4 pointer-events-none z-[45] hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0b291a]/85 border border-red-500/40 backdrop-blur-md shadow-lg shadow-black/30 select-none"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M12 12c-1.8-5-6.5-7-9.8-5.2 2 2.4 1.3 5.2-1 7 3.8.6 7.4-.3 10.8-1.8z"
          fill="#16a34a"
        />
        <path
          d="M12 12c1.8-5 6.5-7 9.8-5.2-2 2.4-1.3 5.2 1 7-3.8.6-7.4-.3-10.8-1.8z"
          fill="#22c55e"
        />
        <circle cx="12" cy="12" r="2.3" fill="#ef4444" />
        <circle cx="9.6" cy="14.3" r="2" fill="#dc2626" />
        <circle cx="14.4" cy="14.3" r="2" fill="#ef4444" />
        <circle cx="11.3" cy="11.3" r="0.6" fill="#fecaca" />
      </svg>
      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-200/95">
        Happy Holidays
      </span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle cx="12" cy="14" r="7" fill="#dc2626" stroke="#facc15" strokeWidth="1.5" />
        <rect x="9.5" y="4.5" width="5" height="3" rx="1" fill="#facc15" />
        <path d="M12 4.5V2.5" stroke="#facc15" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M9.5 11.5a4 4 0 0 1 5 0" stroke="#fef08a" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  </>
);
