interface TeamCalendarIconProps {
  filled?: boolean;
  className?: string;
}

export function TeamCalendarIcon({
  filled = false,
  className = 'w-[22px] h-[22px]',
}: TeamCalendarIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Calendar frame */}
      <rect
        x="3"
        y="4.5"
        width="18"
        height="16.5"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
        fill={filled ? 'currentColor' : 'none'}
        fillOpacity={filled ? 0.14 : 0}
      />
      {/* Top calendar rings */}
      <path
        d="M8 2.5V5.5M16 2.5V5.5M3 9H21"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Two team members inside calendar */}
      <circle
        cx="9.5"
        cy="13.2"
        r="1.7"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="14.7"
        cy="13.2"
        r="1.5"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6.4 18.2C6.8 16.5 8 15.8 9.5 15.8C11 15.8 12.2 16.5 12.6 18.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M12.9 18.2C13.2 16.8 14 16.1 15.2 16.1C16.3 16.1 17.2 16.8 17.6 18.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
