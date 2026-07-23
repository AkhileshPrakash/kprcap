import { percentColor } from "@/lib/attendance";

interface Props {
  value: number; // percent 0..100
  label?: string;
  size?: number;
  color?: string; // css color
  track?: string;
}

export function CircleStat({ value, label, size = 140, color, track = "rgba(255,255,255,0.08)" }: Props) {
  const c = color ?? percentColor(value);
  const r = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const dash = (clamped / 100) * circ;
  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={10} fill="none" />
          <circle
            cx={size / 2} cy={size / 2} r={r}
            stroke={c} strokeWidth={10} fill="none"
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          />
        </svg>
        <div
          className="absolute inset-0 flex items-center justify-center rounded-full text-lg font-bold text-white"
          style={{ margin: 12, backgroundColor: c }}
        >
          {clamped}%
        </div>
      </div>
      {label && <div className="mt-2 text-sm">{label}</div>}
    </div>
  );
}
