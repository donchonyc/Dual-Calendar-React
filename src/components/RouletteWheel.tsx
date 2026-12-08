import { SLICE_COLORS } from '../types/planner';

interface RouletteWheelProps {
  tasks: string[];
  rotation: number;
  isSpinning: boolean;
  spinDurationMs: number;
  onSpin: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

export function RouletteWheel({
  tasks,
  rotation,
  isSpinning,
  spinDurationMs,
  onSpin,
}: RouletteWheelProps) {
  const count = tasks.length;
  const cx = 100;
  const cy = 100;
  const r = 96;
  const sliceAngle = count > 0 ? 360 / count : 360;

  return (
    <div className="flex flex-col items-center justify-center py-1">
      <div className="-mb-2 z-10">
        <span
          className="material-symbols-outlined material-symbols-filled text-spotlight dark:text-dark-on-surface text-[24px]"
          aria-hidden="true"
        >
          arrow_drop_down
        </span>
      </div>

      <div className="relative w-52 h-52 flex items-center justify-center">
        <svg
          viewBox="0 0 200 200"
          className="w-52 h-52 rounded-full shadow-sm wheel-spin-transition"
          style={{
            transform: `rotate(${rotation}deg)`,
            transitionDuration: `${spinDurationMs}ms`,
          }}
          aria-label="할 일 룰렛 휠"
        >
          {count === 0 ? (
            <circle
              cx={cx}
              cy={cy}
              r={r}
              className="fill-light-surface-container dark:fill-dark-surface-container"
            />
          ) : (
            tasks.map((label, idx) => {
              const startAngle = idx * sliceAngle;
              const endAngle = (idx + 1) * sliceAngle;
              const start = polarToCartesian(cx, cy, r, endAngle);
              const end = polarToCartesian(cx, cy, r, startAngle);
              const largeArc = sliceAngle > 180 ? 1 : 0;
              const d =
                count === 1
                  ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`
                  : `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
              const midAngle = startAngle + sliceAngle / 2;
              const textPos = polarToCartesian(cx, cy, r * 0.62, midAngle);
              const displayLabel =
                label.length > 6 ? `${label.slice(0, 5)}…` : label;

              return (
                <g key={`${label}-${idx}`}>
                  <path
                    d={d}
                    fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={textPos.x}
                    y={textPos.y}
                    fill="#FFFFFF"
                    fontSize={count > 6 ? '9' : '10'}
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${midAngle - 90}, ${textPos.x}, ${textPos.y})`}
                  >
                    {displayLabel}
                  </text>
                </g>
              );
            })
          )}
        </svg>

        <button
          type="button"
          onClick={onSpin}
          disabled={isSpinning || count === 0}
          aria-label="룰렛 돌리기"
          className="absolute w-12 h-12 rounded-full bg-spotlight text-on-spotlight border-4 border-light-surface dark:border-dark-surface shadow-sm flex items-center justify-center text-[11px] font-bold cursor-pointer active:scale-95 transition-transform duration-150 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        >
          GO
        </button>
      </div>
    </div>
  );
}
