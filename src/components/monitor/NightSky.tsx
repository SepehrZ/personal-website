const stars = [[22, 18, 0.9], [48, 34, 0.7], [70, 14, 0.8], [96, 40, 0.7], [142, 48, 0.9], [14, 46, 0.6]];

/* The same night sky on every panel type. "black" is how dark that panel gets, "glow" is the light around bright things on mini LED. */
export function NightSky({ black, hills, glow }: { black: string; hills: string; glow?: boolean }) {
  return (
    <svg viewBox="0 0 160 90" aria-hidden="true">
      {glow && (
        <radialGradient id="fGl">
          <stop offset="0" stopColor="#cfd6e6" stopOpacity=".55" />
          <stop offset="1" stopColor="#cfd6e6" stopOpacity="0" />
        </radialGradient>
      )}
      <rect width="160" height="90" fill={black} />
      {glow && <circle cx="120" cy="26" r="32" fill="url(#fGl)" />}
      <circle cx="120" cy="26" r="11" fill="#f4f2e8" />
      {stars.map(([x, y, size]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={size} fill="#fff" />
          {glow && <circle cx={x} cy={y} r="7" fill="url(#fGl)" opacity=".5" />}
        </g>
      ))}
      <path d="M0 74 26 56 48 68 78 48 110 70 134 60 160 72V90H0Z" fill={hills} />
    </svg>
  );
}
