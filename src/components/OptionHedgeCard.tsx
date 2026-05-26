import React from 'react';
import { OptionStrategyConfig } from '../types';
import { Target, AlertCircle, ShieldAlert } from 'lucide-react';

interface OptionHedgeCardProps {
  strategy: OptionStrategyConfig;
}

export default function OptionHedgeCard({ strategy }: OptionHedgeCardProps) {
  return (
    <div className="bg-[#141416]/60 border border-white/5 rounded-xl p-4 shadow-lg flex flex-col gap-3 hover:border-white/10 transition-all">
      <div className="flex items-center justify-between">
        <h4 className="font-serif italic font-semibold text-white text-sm md:text-base flex items-center gap-1.5">
          <Target className="w-4 h-4 text-amber-500" />
          {strategy.name}
        </h4>
        <span className="font-mono text-[9px] bg-emerald-500/15 text-emerald-450 px-2 py-0.5 border border-emerald-500/30 rounded-full font-medium">
          {strategy.suitability}
        </span>
      </div>

      {/* Contract Legs Setup block */}
      <div className="bg-white/5 border border-white/5 rounded-lg p-3">
        <span className="text-[10px] text-slate-500 font-mono block uppercase tracking-wider mb-1.5 font-bold">
          Structured Option Position Legs
        </span>
        <ul className="space-y-1">
          {strategy.legs.map((leg, index) => (
            <li key={index} className="font-mono text-xs text-slate-200 flex items-start gap-1.5 font-light">
              <span className="text-amber-500 font-bold select-none">[L{index + 1}]</span>
              <span>{leg}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Financial Matrix Ledger */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs border-t border-white/5 pt-3">
        <div>
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Max Profit Potential</span>
          <span className="font-medium text-slate-350">{strategy.maxProfit}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 font-mono block uppercase text-right font-light">Risk Ceiling (Max Loss)</span>
          <span className="font-medium text-rose-400 block text-right">{strategy.maxLoss}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 font-mono block uppercase">Contract Breakeven</span>
          <span className="font-medium text-slate-350 font-mono text-xs">{strategy.breakeven}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 font-mono block uppercase text-right">Target Portfolio Hedge Ratio</span>
          <span className="font-mono text-xs font-semibold text-amber-400 block text-right">
            {strategy.hedgeRatio}
          </span>
        </div>
      </div>
    </div>
  );
}
