interface VeanLogoProps {
  height?: number;
}

export function VeanLogo({ height = 20 }: VeanLogoProps) {
  return (
    <svg viewBox="0 0 240 60" height={height} role="img" aria-label="Vean">
      <text
        x="10"
        y="42"
        fontFamily="Geist, sans-serif"
        fontSize="34"
        fontWeight="900"
        letterSpacing="0.22em"
        fill="currentColor"
      >
        VEAN
      </text>
      <circle cx="168" cy="36" r="4.5" fill="currentColor" />
    </svg>
  );
}
