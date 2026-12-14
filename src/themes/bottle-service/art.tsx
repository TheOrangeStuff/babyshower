/* Decorative artwork for the Bottle Service theme. Inline SVG keeps it crisp and fast (no image downloads). */

function DiscoBall({ x, size, drop, delay }: { x: number; size: number; drop: number; delay: string }) {
  const r = size / 2;
  const cy = drop + r;
  const id = `ball-${x}`;
  return (
    <g className="disco" style={{ animationDelay: delay, transformOrigin: `${x}px 0px` }}>
      <line x1={x} y1={0} x2={x} y2={drop} stroke="#c8a96b" strokeWidth="1" />
      <rect x={x - 3} y={drop - 4} width="6" height="5" rx="1" fill="#c8a96b" />
      <defs>
        <radialGradient id={`${id}-g`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#e7e3e6" />
          <stop offset="100%" stopColor="#b9a7a9" />
        </radialGradient>
        <clipPath id={`${id}-c`}>
          <circle cx={x} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={x} cy={cy} r={r} fill={`url(#${id}-g)`} />
      <g clipPath={`url(#${id}-c)`} stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.8" fill="none">
        {Array.from({ length: 7 }, (_, i) => {
          const y = cy - r + ((i + 1) * size) / 8;
          return <line key={`h${i}`} x1={x - r} y1={y} x2={x + r} y2={y} />;
        })}
        {Array.from({ length: 7 }, (_, i) => {
          const dx = -r + ((i + 1) * size) / 8;
          return <ellipse key={`v${i}`} cx={x} cy={cy} rx={Math.abs(dx)} ry={r} />;
        })}
      </g>
      <circle cx={x - r * 0.35} cy={cy - r * 0.4} r={r * 0.12} fill="#fff" opacity="0.9" />
      <path d={`M${x + r * 0.55} ${cy - r * 0.9} l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z`} fill="#c8a96b" opacity="0.85" />
    </g>
  );
}

export function BottleServiceHeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg className="hero-art__wash" viewBox="0 0 400 300" preserveAspectRatio="none">
        <filter id="wc">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="40" />
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <g filter="url(#wc)" opacity="0.55">
          <ellipse cx="60" cy="20" rx="170" ry="90" fill="#efb9bf" />
          <ellipse cx="360" cy="40" rx="120" ry="70" fill="#f2c6ca" />
          <ellipse cx="200" cy="0" rx="140" ry="40" fill="#f6d8da" />
        </g>
      </svg>
      <svg className="hero-art__balls hero-art__balls--left" viewBox="0 0 120 220">
        <DiscoBall x={30} size={34} drop={70} delay="0s" />
        <DiscoBall x={82} size={24} drop={120} delay="-1.6s" />
      </svg>
      <svg className="hero-art__balls hero-art__balls--right" viewBox="0 0 120 220">
        <DiscoBall x={88} size={40} drop={50} delay="-0.8s" />
        <DiscoBall x={40} size={22} drop={140} delay="-2.4s" />
      </svg>
    </div>
  );
}

/** Small pink plush dinosaur. */
export function PlushDino({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 140" aria-hidden="true">
      {/* spikes */}
      <g fill="#e98fa0">
        <path d="M58 40 l8 -14 l8 14z" />
        <path d="M76 36 l9 -15 l8 15z" />
        <path d="M96 40 l8 -13 l8 14z" />
        <path d="M113 50 l9 -10 l4 14z" />
      </g>
      {/* tail */}
      <path d="M120 82 q30 -2 36 -22 q-4 30 -34 38z" fill="#f4aab7" />
      {/* body */}
      <ellipse cx="88" cy="84" rx="42" ry="38" fill="#f6b5c0" />
      <ellipse cx="84" cy="94" rx="24" ry="22" fill="#fbd6dc" />
      {/* stitching */}
      <path d="M84 72 v44" stroke="#e98fa0" strokeWidth="1.2" strokeDasharray="3 3" fill="none" />
      {/* legs */}
      <ellipse cx="66" cy="118" rx="12" ry="9" fill="#f4aab7" />
      <ellipse cx="106" cy="118" rx="12" ry="9" fill="#f4aab7" />
      {/* head */}
      <ellipse cx="46" cy="58" rx="32" ry="26" fill="#f6b5c0" />
      <ellipse cx="28" cy="66" rx="14" ry="10" fill="#f8c3cc" />
      {/* arm */}
      <ellipse cx="62" cy="92" rx="7" ry="11" transform="rotate(25 62 92)" fill="#f4aab7" />
      {/* face */}
      <circle cx="48" cy="52" r="4" fill="#4a2b33" />
      <circle cx="49.3" cy="50.6" r="1.3" fill="#fff" />
      <ellipse cx="38" cy="64" rx="6" ry="3.5" fill="#ee8fa1" opacity="0.6" />
      <path d="M20 68 q6 5 12 1" stroke="#7a1f35" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="22" cy="62" r="1.4" fill="#c46a7c" />
      {/* bow */}
      <g fill="#7a1f35">
        <path d="M62 34 l-10 -6 v12z" />
        <path d="M62 34 l10 -6 v12z" />
        <circle cx="62" cy="34" r="3" fill="#c8a96b" />
      </g>
    </svg>
  );
}
