interface LogoProps {
  className?: string;
  size?: number;
}

export function AuraLogo({ className = '', size = 32 }: LogoProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aura-grad" x1="24" y1="4" x2="24" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF8C00" />
          <stop offset="50%" stopColor="#FF6B00" />
          <stop offset="100%" stopColor="#E85D00" />
        </linearGradient>
        <linearGradient id="aura-glow" x1="24" y1="0" x2="24" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FF6B00" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer aura ring — subtle energy halo */}
      <circle
        cx="24"
        cy="24"
        r="22"
        stroke="url(#aura-glow)"
        strokeWidth="1.5"
        fill="none"
        opacity="0.6"
      />

      {/* Stylized "A" — angular peak form */}
      <path
        d="M24 6L8 40h5.5l3.5-8h12l3.5 8H38L24 6zm-5.5 20L24 14.5 29.5 26h-11z"
        fill="url(#aura-grad)"
      />

      {/* Energy accent — small flame/spark at the peak */}
      <path
        d="M24 3l-1.5 3.5L24 6l1.5-.5L24 3z"
        fill="#FFAA00"
        opacity="0.8"
      />
    </svg>
  );
}
