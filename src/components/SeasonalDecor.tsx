export function MoviesLogo({ className = "h-9 lg:h-11 w-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 68"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Movies"
    >
      {/* Clapperboard body */}
      <rect x="6" y="24" width="46" height="38" rx="8" fill="#ffffff" />
      {/* Clapper top */}
      <g transform="rotate(-14 8 24)">
        <rect x="6" y="13" width="46" height="10" rx="4" fill="#ffffff" />
        <path d="M15 13L21 23H15L9 13H15Z" fill="#050505" />
        <path d="M29 13L35 23H29L23 13H29Z" fill="#050505" />
        <path d="M43 13L49 23H43L37 13H43Z" fill="#050505" />
      </g>
      {/* Cute winking face */}
      <path
        d="M17 38C18.5 35.5 22 35.5 23.5 38"
        stroke="#050505"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="38" cy="38" r="3" fill="#050505" />
      <path
        d="M21 47C24.5 52 34.5 52 38 47"
        stroke="#050505"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Pixel Santa Hat */}
      <g transform="translate(29, 2)">
        <rect x="8" y="0" width="8" height="4" fill="#e8384f" />
        <rect x="4" y="4" width="14" height="4" fill="#e8384f" />
        <rect x="2" y="8" width="18" height="4" fill="#e8384f" />
        <rect x="16" y="2" width="6" height="4" fill="#a3203a" />
        <rect x="20" y="6" width="5" height="5" fill="#ffffff" />
        <rect x="0" y="12" width="22" height="5" rx="2" fill="#ffffff" />
      </g>
    </svg>
  );
}

export function SnowCapOverlay({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 14"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute -top-[7px] left-4 right-4 w-[calc(100%-32px)] h-[14px] z-20 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M16 10 L16 6 L28 6 L28 3 L52 3 L52 6 L72 6 L72 2 L106 2 L106 6 L132 6 L132 3 L168 3 L168 5 L202 5 L202 2 L242 2 L242 6 L274 6 L274 3 L312 3 L312 6 L348 6 L348 3 L376 3 L376 7 L386 7 L386 10 Z"
        fill="#ffffff"
      />
      <rect x="42" y="10" width="8" height="3" fill="#e5e7eb" />
      <rect x="120" y="10" width="10" height="3" fill="#e5e7eb" />
      <rect x="256" y="10" width="8" height="3" fill="#e5e7eb" />
      <rect x="330" y="10" width="10" height="3" fill="#e5e7eb" />
    </svg>
  );
}

const BULB_COLORS = ["#e8384f", "#facc15", "#22c55e", "#38bdf8", "#f97316", "#a855f7"];

export function HolidayStringLights() {
  const bulbs = Array.from({ length: 16 }, (_, i) => BULB_COLORS[i % BULB_COLORS.length]);
  return (
    <div
      className="pointer-events-none absolute -bottom-[11px] left-5 right-5 flex items-start justify-between z-10"
      aria-hidden="true"
    >
      {bulbs.map((color, idx) => (
        <div key={idx} className="flex flex-col items-center">
          <span className="block w-[2px] h-[3px] bg-zinc-700" />
          <span
            className="block w-[6px] h-[7px] rounded-b-sm"
            style={{
              backgroundColor: color,
              boxShadow: `0 0 8px 1px ${color}99`,
            }}
          />
        </div>
      ))}
    </div>
  );
}

const FLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  size: i % 7 === 0 ? 7 : i % 3 === 0 ? 4 : 3,
  isStar: i % 7 === 0,
  duration: `${10 + (i % 9) * 2.2}s`,
  delay: `-${(i * 1.7) % 14}s`,
  opacity: i % 2 === 0 ? 0.65 : 0.38,
}));

export function SnowfallOverlay({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      {FLAKES.map((f) => (
        <div
          key={f.id}
          className="animate-snow absolute -top-4"
          style={{
            left: f.left,
            animationDuration: f.duration,
            animationDelay: f.delay,
            opacity: f.opacity,
          }}
        >
          {f.isStar ? (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="#ffffff">
              <rect x="4" y="0" width="2" height="10" />
              <rect x="0" y="4" width="10" height="2" />
              <rect x="2" y="2" width="2" height="2" />
              <rect x="6" y="2" width="2" height="2" />
              <rect x="2" y="6" width="2" height="2" />
              <rect x="6" y="6" width="2" height="2" />
            </svg>
          ) : (
            <span
              className="block bg-white"
              style={{ width: f.size, height: f.size }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export function PixelWinterFooterArt() {
  return (
    <div className="relative flex flex-col items-center select-none" aria-label="Movies Winter Scene">
      <svg
        width="540"
        height="58"
        viewBox="0 0 540 58"
        className="w-full max-w-[540px] h-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Snow horizon glow */}
        <defs>
          <linearGradient id="snowbank" x1="0" y1="0" x2="540" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="18%" stopColor="rgba(255,255,255,0.65)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.9)" />
            <stop offset="82%" stopColor="rgba(255,255,255,0.65)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <rect x="20" y="48" width="500" height="4" rx="2" fill="url(#snowbank)" />

        {/* Small Left Pine */}
        <rect x="98" y="34" width="4" height="14" fill="#6b4423" />
        <rect x="92" y="34" width="16" height="4" fill="#1b5e20" />
        <rect x="94" y="30" width="12" height="4" fill="#2e7d32" />
        <rect x="97" y="26" width="6" height="4" fill="#ffffff" />

        {/* Tall Left Pine */}
        <rect x="122" y="38" width="6" height="10" fill="#6b4423" />
        <rect x="112" y="34" width="26" height="6" fill="#1b5e20" />
        <rect x="115" y="28" width="20" height="6" fill="#2e7d32" />
        <rect x="118" y="22" width="14" height="6" fill="#388e3c" />
        <rect x="121" y="16" width="8" height="6" fill="#ffffff" />
        <rect x="123" y="12" width="4" height="4" fill="#facc15" />

        {/* Pixel Snowman */}
        <rect x="150" y="36" width="16" height="12" rx="2" fill="#ffffff" />
        <rect x="152" y="24" width="12" height="11" rx="2" fill="#ffffff" />
        <rect x="151" y="33" width="14" height="3" fill="#e8384f" />
        <rect x="155" y="27" width="2" height="2" fill="#111111" />
        <rect x="160" y="27" width="2" height="2" fill="#111111" />
        <rect x="158" y="29" width="4" height="2" fill="#f97316" />
        <rect x="153" y="20" width="10" height="4" fill="#18181b" />

        {/* Lime Green Movies Clapperboard */}
        <g transform="translate(194, 15)">
          <rect x="0" y="11" width="28" height="22" rx="4" fill="#8ed82c" />
          <g transform="rotate(-12 0 11)">
            <rect x="0" y="3" width="28" height="7" rx="2" fill="#a3e635" />
            <rect x="4" y="3" width="4" height="7" fill="#050505" />
            <rect x="13" y="3" width="4" height="7" fill="#050505" />
            <rect x="22" y="3" width="4" height="7" fill="#050505" />
          </g>
          <rect x="6" y="18" width="4" height="4" fill="#050505" />
          <rect x="17" y="18" width="4" height="4" fill="#050505" />
          <rect x="9" y="25" width="9" height="3" fill="#050505" />
        </g>

        {/* Wordmark */}
        <text
          x="230"
          y="42"
          fill="#8ed82c"
          fontFamily="Montserrat, Inter, sans-serif"
          fontWeight="800"
          fontSize="16"
          letterSpacing="0.06em"
        >
          MOVIES
        </text>

        {/* Gift Boxes */}
        <rect x="334" y="38" width="14" height="10" fill="#e8384f" />
        <rect x="340" y="38" width="2" height="10" fill="#facc15" />
        <rect x="334" y="42" width="14" height="2" fill="#facc15" />

        <rect x="356" y="41" width="10" height="7" fill="#22c55e" />
        <rect x="360" y="41" width="2" height="7" fill="#e8384f" />

        {/* Right Pines */}
        <rect x="384" y="38" width="6" height="10" fill="#6b4423" />
        <rect x="374" y="34" width="26" height="6" fill="#1b5e20" />
        <rect x="377" y="28" width="20" height="6" fill="#2e7d32" />
        <rect x="380" y="22" width="14" height="6" fill="#388e3c" />
        <rect x="383" y="16" width="8" height="6" fill="#ffffff" />
        <rect x="385" y="12" width="4" height="4" fill="#facc15" />

        <rect x="414" y="36" width="4" height="12" fill="#6b4423" />
        <rect x="408" y="36" width="16" height="4" fill="#1b5e20" />
        <rect x="410" y="32" width="12" height="4" fill="#2e7d32" />
        <rect x="413" y="28" width="6" height="4" fill="#ffffff" />
      </svg>
    </div>
  );
}
