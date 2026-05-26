import React, { useState, useEffect, useRef } from 'react';
import { RatioDefinition, RatioDataPoint } from '../types';
import { AreaChart, LineChart, TrendingUp, Info } from 'lucide-react';

interface RatioChartProps {
  ratio: RatioDefinition;
}

export default function RatioChart({ ratio }: RatioChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 320 });
  const [chartType, setChartType] = useState<'line' | 'area'>('area');
  
  // Interaction states for hover tooltips
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [hoverY, setHoverY] = useState<number | null>(null);

  // Responsive handler via ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const { width, height } = entry.contentRect;
        // Keep bounds reasonable
        setDimensions({
          width: Math.max(width, 300),
          height: Math.max(height, 280),
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const data = ratio.history || [];
  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-zinc-400 font-mono text-sm border border-dashed border-zinc-200 rounded-lg">
        No active historical series available.
      </div>
    );
  }

  // Sizing margins for axes labels
  const margin = { top: 20, right: 30, bottom: 40, left: 55 };
  const plotWidth = dimensions.width - margin.left - margin.right;
  const plotHeight = dimensions.height - margin.top - margin.bottom;

  // Extract values and bounds
  const values = data.map((d) => d.value);
  const historicalAvg = ratio.averageValue;

  // Find min and max values to render, including average and current points
  const rawMin = Math.min(...values, historicalAvg);
  const rawMax = Math.max(...values, historicalAvg);
  const paddingCoeff = 0.15; // 15% buffer top/bottom
  const valRange = rawMax - rawMin === 0 ? 1 : rawMax - rawMin;
  
  const yMin = Math.max(0, rawMin - valRange * paddingCoeff);
  const yMax = rawMax + valRange * paddingCoeff;
  const yRange = yMax - yMin;

  // Coord conversions
  const getX = (index: number) => {
    return margin.left + (index / (data.length - 1)) * plotWidth;
  };

  const getY = (val: number) => {
    return margin.top + plotHeight - ((val - yMin) / yRange) * plotHeight;
  };

  // Build grid coordinate paths
  const gridLinesY = 4; // Number of horizontal grid lines
  const gridYValues = Array.from({ length: gridLinesY + 1 }, (_, i) => {
    return yMin + (i * yRange) / gridLinesY;
  });

  // Main data line points string
  const linePoints = data
    .map((d, i) => `${getX(i).toFixed(1)},${getY(d.value).toFixed(1)}`)
    .join(' ');

  // Under-shading path for Area style
  const areaPoints = data.length > 0 
    ? `${linePoints} ${getX(data.length - 1).toFixed(1)},${(margin.top + plotHeight).toFixed(1)} ${getX(0).toFixed(1)},${(margin.top + plotHeight).toFixed(1)}`
    : '';

  // Standard historical premium range boundaries (Shading band)
  // E.g. 10:1 to 30:1 for Gold-to-Oil ratio
  let showRefBand = false;
  let bandMin = 0;
  let bandMax = 0;
  if (ratio.id === 'gold-oil') {
    showRefBand = true;
    bandMin = 10;
    bandMax = 30;
  } else if (ratio.id === 'gold-silver') {
    showRefBand = true;
    bandMin = 50;
    bandMax = 80;
  } else if (ratio.id === 'dow-gold') {
    showRefBand = true;
    bandMin = 12;
    bandMax = 18;
  }

  // Calculate coordinates of normal value band
  const bandTopY = Math.max(margin.top, getY(bandMax));
  const bandBottomY = Math.min(margin.top + plotHeight, getY(bandMin));
  const bandHeight = Math.max(0, bandBottomY - bandTopY);

  // Mouse move scrubber
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (!containerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xCoord = e.clientX - rect.left - margin.left;
    
    // Find nearest data point index
    const indexProgress = xCoord / plotWidth;
    let index = Math.round(indexProgress * (data.length - 1));
    index = Math.max(0, Math.min(data.length - 1, index));

    const pointX = getX(index);
    const pointY = getY(data[index].value);

    setHoverIndex(index);
    setHoverX(pointX);
    setHoverY(pointY);
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
    setHoverX(null);
    setHoverY(null);
  };

  // Calculate deviation metrics
  const percentageDev = ((ratio.currentValue - ratio.averageValue) / ratio.averageValue) * 100;
  const isExtreme = Math.abs(percentageDev) > 50;

  return (
    <div className="bg-[#0c0c0e] border border-white/5 rounded-xl p-5 shadow-inner flex flex-col h-full transition-all duration-200">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif italic font-semibold text-lg text-white tracking-tight">
              {ratio.name}
            </h3>
            <span className="font-mono text-[9px] px-2 py-0.5 bg-white/5 border border-white/10 rounded-full text-slate-400 uppercase tracking-wider">
              {ratio.category}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl font-light">
            {ratio.description}
          </p>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2 self-start md:self-center font-mono text-xs">
          <div className="flex bg-white/5 border border-white/10 p-0.5 rounded-lg text-slate-400">
            <button
              id={`chart-btn-area-${ratio.id}`}
              onClick={() => setChartType('area')}
              className={`p-1.5 rounded-md transition-all ${
                chartType === 'area' ? 'bg-white/10 text-white shadow-sm' : 'hover:text-white'
              }`}
              title="Area Chart"
            >
              <AreaChart className="w-4 h-4" />
            </button>
            <button
              id={`chart-btn-line-${ratio.id}`}
              onClick={() => setChartType('line')}
              className={`p-1.5 rounded-md transition-all ${
                chartType === 'line' ? 'bg-white/10 text-white shadow-sm' : 'hover:text-white'
              }`}
              title="Line Chart"
            >
              <LineChart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid Stats HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-3 bg-white/5 border border-white/5 rounded-lg mb-4 font-mono">
        <div>
          <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            Current Figure
          </span>
          <span className="text-lg font-bold text-white">
            {ratio.currentValue}
            <span className="text-xs text-slate-400 font-normal ml-0.5">{ratio.unit}</span>
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            Historical Avg
          </span>
          <span className="text-lg font-medium text-amber-300">
            {ratio.averageValue}
            <span className="text-xs text-slate-400 ml-0.5">{ratio.unit}</span>
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            Relative Deviation
          </span>
          <span
            className={`text-lg font-bold ${
              percentageDev > 0 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {percentageDev > 0 ? '+' : ''}
            {percentageDev.toFixed(1)}%
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            System Risk Alert
          </span>
          <span
            className={`text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded ${
              isExtreme ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
            }`}
          >
            {isExtreme ? 'DISLOG REGION' : 'STABLE BASELINE'}
          </span>
        </div>
      </div>

      {/* Main Responsive SVG Canvas Container */}
      <div ref={containerRef} className="relative flex-1 min-h-[220px] select-none">
        
        {/* Floating Tooltip inside container */}
        {hoverIndex !== null && hoverX !== null && hoverY !== null && (
          <div
            className="absolute z-10 bg-[#1c1c1e] text-white p-2.5 rounded shadow-2xl border border-white/20 font-mono text-xs pointer-events-none"
            style={{
              left: `${hoverX - 60}px`,
              top: `${Math.max(0, hoverY - 65)}px`,
              transform: 'translate3d(0, 0, 0)',
            }}
          >
            <div className="font-semibold text-slate-450">{data[hoverIndex].date}</div>
            <div className="text-sm font-bold text-amber-400 mt-0.5">
              Reading: {data[hoverIndex].value} {ratio.unit}
            </div>
            {ratio.averageValue > 0 && (
              <div className="text-[10px] text-slate-450">
                Dev: {(((data[hoverIndex].value - ratio.averageValue) / ratio.averageValue) * 100).toFixed(1)}%
              </div>
            )}
          </div>
        )}

        <svg
          width={dimensions.width}
          height={dimensions.height}
          className="absolute inset-0 cursor-crosshair overflow-visible"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <defs>
            <linearGradient id="chartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#d4af37', stopOpacity: 0.25 }} />
              <stop offset="100%" style={{ stopColor: '#d4af37', stopOpacity: 0 }} />
            </linearGradient>
          </defs>

          {/* Shaded Reference Band (Normal Historical Density, e.g. 10 to 30) */}
          {showRefBand && bandHeight > 0 && (
            <g>
              <rect
                x={margin.left}
                y={bandTopY}
                width={plotWidth}
                height={bandHeight}
                className="fill-white/[0.03]"
              />
              <text
                x={margin.left + 8}
                y={bandTopY + 14}
                className="fill-slate-500 font-mono text-[9px] uppercase tracking-wider font-semibold"
              >
                Historical Normal Range ({bandMin} - {bandMax})
              </text>
            </g>
          )}

          {/* Grid lines & Y axis labels */}
          <g className="stroke-white/5 stroke-[0.75]" strokeDasharray="3 3">
            {gridYValues.map((val, i) => {
              const yPos = getY(val);
              return (
                <line
                  key={`grid-y-${i}`}
                  x1={margin.left}
                  y1={yPos}
                  x2={margin.left + plotWidth}
                  y2={yPos}
                />
              );
            })}
          </g>

          {/* Y Axis text labels */}
          <g className="fill-slate-500 font-mono text-[10px] text-right">
            {gridYValues.map((val, i) => {
              const yPos = getY(val);
              return (
                <text
                  key={`label-y-${i}`}
                  x={margin.left - 8}
                  y={yPos + 4}
                  textAnchor="end"
                >
                  {val.toFixed(1)}
                </text>
              );
            })}
          </g>

          {/* X Axis monthly text labels (Sample some keys to not clutter) */}
          <g className="fill-slate-500 font-mono text-[10px]">
            {data.map((d, i) => {
              // Show every 4th label to preserve space
              if (i % 4 !== 0 && i !== data.length - 1) return null;
              const xPos = getX(i);
              return (
                <text
                  key={`label-x-${i}`}
                  x={xPos}
                  y={margin.top + plotHeight + 18}
                  textAnchor="middle"
                >
                  {d.date.substring(2)}
                </text>
              );
            })}
          </g>

          {/* Dash line for historical average */}
          <line
            x1={margin.left}
            y1={getY(historicalAvg)}
            x2={margin.left + plotWidth}
            y2={getY(historicalAvg)}
            className="stroke-amber-500/40 stroke-[1.25]"
            strokeDasharray="4 4"
          />
          <text
            x={margin.left + plotWidth - 110}
            y={getY(historicalAvg) - 5}
            className="fill-amber-400 font-mono text-[9px] uppercase tracking-wider font-semibold opacity-80"
          >
            Avg: {historicalAvg.toFixed(1)} {ratio.unit}
          </text>

          {/* Main Chart Paths */}
          {chartType === 'area' && areaPoints && (
            <path
              d={`M ${areaPoints}`}
              fill="url(#chartGrad)"
            />
          )}

          <polyline
            fill="none"
            className="stroke-amber-500 stroke-2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={linePoints}
          />

          {/* Interactive Scrubbing Crosshair line */}
          {hoverIndex !== null && hoverX !== null && hoverY !== null && (
            <g>
              {/* Vertical line */}
              <line
                x1={hoverX}
                y1={margin.top}
                x2={hoverX}
                y2={margin.top + plotHeight}
                className="stroke-white/20 stroke-[0.75]"
                strokeDasharray="2 2"
              />
              {/* Horizontal line */}
              <line
                x1={margin.left}
                y1={hoverY}
                x2={margin.left + plotWidth}
                y2={hoverY}
                className="stroke-white/20 stroke-[0.75]"
                strokeDasharray="2 2"
              />
              {/* Scrub intersection dot */}
              <circle
                cx={hoverX}
                cy={hoverY}
                r="4.5"
                className="fill-amber-500 stroke-[#0c0c0e] stroke-2"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Footer Info Box */}
      <div className="flex gap-2 items-start mt-4 bg-white/5 border border-white/5 p-3 rounded-lg text-xs text-slate-400 leading-normal">
        <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
        <div className="font-light">
          <span className="font-semibold text-slate-205">Practical Hedging Rule: </span>
          {ratio.optionsHedging}
        </div>
      </div>
    </div>
  );
}
