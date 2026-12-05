export function Rhythm({ className }: { className: string }) {
  return (
    <svg
      className={className}
      data-motion
      viewBox="0 0 1440 350"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="rhythm-color"
          x1="0"
          y1="0"
          x2="0"
          y2="350"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="var(--rhythm-cobalt)" />
          <stop offset=".35" stopColor="var(--rhythm-emerald)" />
          <stop offset=".65" stopColor="var(--rhythm-amber)" />
          <stop offset="1" stopColor="var(--rhythm-ember)" />
        </linearGradient>
      </defs>
      <g
        stroke="url(#rhythm-color)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray=".1 18"
      >
        {[163, 441, 719, 997, 1275].map((cx) => (
          <ellipse key={cx} cx={cx} cy="175" rx="156" ry="165" />
        ))}
      </g>
    </svg>
  );
}
