export type RatioType = 'leading' | 'coincident' | 'lagging';

export interface RatioDataPoint {
  date: string;
  value: number;
}

export interface RatioDefinition {
  id: string;
  name: string;
  category: RatioType;
  description: string;
  historicalRange: string;
  averageValue: number;
  currentValue: number;
  unit: string;
  interpretation: string;
  tradingApplication: string;
  optionsHedging: string;
  volatilityIndex: number; // 0 to 100 representing dynamic vol
  history: RatioDataPoint[];
}

export interface TradeAlert {
  id: string;
  ratioId: string;
  ratioName: string;
  type: 'CRITICAL' | 'WARNING' | 'NEUTRAL' | 'OPPORTUNITY';
  severity: 'high' | 'medium' | 'low';
  title: string;
  message: string;
  direction: 'reversion' | 'momentum' | 'exhaustion' | 'neutral';
  suggestedStructure: string;
  timestamp: string;
}

export interface OptionStrategyConfig {
  name: string;
  suitability: 'High Volatility' | 'Low Volatility' | 'Bearish Reversion' | 'Bullish Momentum' | 'Tail Risk Hedge';
  legs: string[];
  maxProfit: string;
  maxLoss: string;
  breakeven: string;
  hedgeRatio: string;
}

export interface AnalysisResponse {
  sentiment: 'Bullish' | 'Bearish' | 'Range-Bound' | 'Stressed';
  hedgingUrgency: 'Immediate' | 'Strategic' | 'Lagging/Monitor';
  volatilityCommentary: string;
  actionableAlert: string;
  strategies: OptionStrategyConfig[];
  macroContext: string;
}
