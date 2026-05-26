import React, { useMemo } from 'react';
import * as d3 from 'd3';

interface VolatilityD3ChartProps {
  baseValue: number;
  ratioId: string;
}

export default function VolatilityD3Chart({ baseValue, ratioId }: VolatilityD3ChartProps) {
  // Generate a consistent pseudo-random walk of 30 days of IV values based on ratioId & baseValue
  const data = useMemo(() => {
    const points: { day: number; value: number }[] = [];
    let current = baseValue;
    
    // Simple deterministic LCG random generator for stable seed walks
    let seed = ratioId.charCodeAt(0) + (ratioId.charCodeAt(ratioId.length - 1) || 12) + baseValue;
    const rand = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    // Walk backwards from day 30 to day 1
    for (let i = 29; i >= 0; i--) {
      // Small random change (-4 to +4)
      const change = (rand() - 0.5) * 8;
      current = Math.min(100, Math.max(10, current + change * (i === 0 ? 0 : 1)));
      points.unshift({ day: 30 - i, value: parseFloat(current.toFixed(1)) });
    }
    
    // Ensure the final day matches our actual current baseValue
    points[points.length - 1].value = baseValue;
    return points;
  }, [baseValue, ratioId]);

  // Dimensions
  const width = 300;
  const height = 80;
  const padding = { top: 8, right: 10, bottom: 18, left: 30 };

  // D3 Scales
  const xScale = d3.scaleLinear()
    .domain([1, 30])
    .range([padding.left, width - padding.right]);

  const yScale = d3.scaleLinear()
    .domain([0, 100])
    .range([height - padding.bottom, padding.top]);

  // D3 Area Generator
  const areaGenerator = d3.area<{ day: number; value: number }>()
    .x(d => xScale(d.day))
    .y0(height - padding.bottom)
    .y1(d => yScale(d.value))
    .curve(d3.curveMonotoneX);

  // D3 Line Generator
  const lineGenerator = d3.line<{ day: number; value: number }>()
    .x(d => xScale(d.day))
    .y(d => yScale(d.value))
    .curve(d3.curveMonotoneX);

  const areaPath = areaGenerator(data) || '';
  const linePath = lineGenerator(data) || '';

  const minVal = Math.min(...data.map(d => d.value));
  const maxVal = Math.max(...data.map(d => d.value));

  return (
    <div className="bg-[#141416]/40 border border-white/5 rounded-lg p-3">
      <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mb-2">
        <span className="uppercase tracking-wider font-semibold">30-Day Vol History (Implied Index)</span>
        <span className="text-slate-400">Range: {minVal.toFixed(0)}% - {maxVal.toFixed(0)}%</span>
      </div>
      <div className="relative w-full h-[80px]">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="volGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d97706" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#d97706" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line 
            x1={padding.left} 
            y1={yScale(50)} 
            x2={width - padding.right} 
            y2={yScale(50)} 
            className="stroke-white/5 stroke-[0.5]" 
            strokeDasharray="2 2"
          />
          <line 
            x1={padding.left} 
            y1={yScale(80)} 
            x2={width - padding.right} 
            y2={yScale(80)} 
            className="stroke-white/5 stroke-[0.5]" 
            strokeDasharray="2 2"
          />

          {/* Left Y Axis labels */}
          <text x={padding.left - 5} y={yScale(20) + 3} className="fill-slate-600 font-mono text-[8px] text-right" textAnchor="end">20%</text>
          <text x={padding.left - 5} y={yScale(50) + 3} className="fill-slate-600 font-mono text-[8px] text-right" textAnchor="end">50%</text>
          <text x={padding.left - 5} y={yScale(80) + 3} className="fill-slate-600 font-mono text-[8px] text-right" textAnchor="end">80%</text>

          {/* Bottom Day 1 & Day 30 indicators */}
          <text x={padding.left} y={height - 3} className="fill-slate-600 font-mono text-[7px]" textAnchor="start">-30 Days</text>
          <text x={width - padding.right} y={height - 3} className="fill-slate-600 font-mono text-[7px]" textAnchor="end">Current</text>

          {/* Area Path */}
          <path d={areaPath} fill="url(#volGrad)" />

          {/* Volt line */}
          <path d={linePath} fill="none" className="stroke-amber-500/80 stroke-1.5" strokeLinecap="round" />

          {/* Pulsing endpoint dot */}
          <circle 
            cx={xScale(30)} 
            cy={yScale(baseValue)} 
            r="3" 
            className="fill-amber-500 stroke-[#0c0c0e] stroke-1"
          />
        </svg>
      </div>
    </div>
  );
}
