import { RatioDataPoint } from '../types';

interface SparklineProps {
  data: RatioDataPoint[];
  color?: string;
}

export default function Sparkline({ data, color = 'stroke-amber-400' }: SparklineProps) {
  if (!data || data.length === 0) return null;

  const width = 120;
  const height = 36;
  const padding = 2;

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal === 0 ? 1 : maxVal - minVal;

  const points = data
    .map((d, index) => {
      const x = padding + (index / (data.length - 1)) * (width - padding * 2);
      const y =
        height -
        padding -
        ((d.value - minVal) / range) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');

  const currentX = width - padding;
  const currentY =
    height -
    padding -
    ((values[values.length - 1] - minVal) / range) * (height - padding * 2);

  return (
    <svg width={width} height={height} className="overflow-visible">
      {/* Spark path */}
      <polyline
        fill="none"
        className={`${color} stroke-[1.5]`}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      {/* End pulse indicator */}
      <circle
        cx={currentX}
        cy={currentY}
        r="3"
        className="fill-amber-400 animate-pulse"
      />
    </svg>
  );
}
