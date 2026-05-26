import { RatioDefinition, RatioType } from './types';

// Helper to generate realistic historical trend leading up to May 2026
function generateHistoricalData(
  startVal: number,
  endVal: number,
  noise: number,
  trendType: 'up' | 'down' | 'peak' | 'trough' | 'volatile'
): { date: string; value: number }[] {
  const points: { date: string; value: number }[] = [];
  const totalMonths = 24;
  const baseDate = new Date('2024-05-01');

  for (let i = 0; i <= totalMonths; i++) {
    const d = new Date(baseDate.getTime());
    d.setMonth(baseDate.getMonth() + i);
    const dateStr = d.toISOString().split('T')[0].substring(0, 7); // YYYY-MM
    
    // Progress ratio from 0 to 1
    const p = i / totalMonths;
    let base = startVal + (endVal - startVal) * p;

    // Apply trend shape
    if (trendType === 'peak') {
      const multiplier = Math.sin(p * Math.PI); // peaks in the middle
      base += multiplier * (startVal * 0.4);
    } else if (trendType === 'trough') {
      const multiplier = -Math.sin(p * Math.PI); // dips in the middle
      base += multiplier * (startVal * 0.3);
    } else if (trendType === 'volatile') {
      base += Math.sin(p * Math.PI * 4) * (startVal * 0.15);
    }

    // Add randomized noise based on date-seed for consistency
    const seed = Math.sin(i * 1234.5);
    const randomNoise = seed * noise;
    
    // Round to 2 decimals
    const num = parseFloat((base + randomNoise).toFixed(2));
    points.push({ date: dateStr, value: num });
  }

  // Ensure last point exactly matches current value
  points[points.length - 1].value = endVal;
  return points;
}

export const BASE_RATIOS: RatioDefinition[] = [
  {
    id: 'gold-oil',
    name: 'Gold-to-Oil Ratio',
    category: 'leading',
    description: 'Measures how many barrels of crude oil can be purchased with one ounce of gold. Serves as a primary barometer for global growth contraction, deflationary alarms, or energy market dislocations.',
    historicalRange: '10:1 (cheap oil/strong gold) to 30:1 (expensive oil/weak gold). Baseline average: 15-20.',
    averageValue: 18.0,
    currentValue: 72.4, // Spiked in late 2025/early 2026 to extreme 70-80:1 levels
    unit: 'x',
    interpretation: 'EXTREME DEFENSIVE OVERVALUATION. Financial safety assets are extremely rich relative to energy demand. High ratios indicate severe cyclical demand contraction or profound geopolitical distress.',
    tradingApplication: 'Extremely high ratio (above 30:1) suggests a high-probability "Short Gold / Long Crude Oil" mean-reversion trade. It acts as a major contrarian indicator for rotating away from defensive metals into high-beta energy equities.',
    optionsHedging: 'Perfect for constructing ratio spread options. For downside protection, purchase out-of-the-money puts on gold (GLD) financed by premium-collecting call writing on crude proxy (USO). Alternatively, buy USO LEAP calls.',
    volatilityIndex: 88,
    history: generateHistoricalData(22.5, 72.4, 2.5, 'up')
  },
  {
    id: 'gold-silver',
    name: 'Gold-to-Silver Ratio (GSR)',
    category: 'leading',
    description: 'Measures the price of one gold ounce relative to one silver ounce. Tracks monetary defensive demand versus industrial resource optimism.',
    historicalRange: '40:1 (reflation peak) to 100:1 (crisis trough). Baseline average: 50-80.',
    averageValue: 65.0,
    currentValue: 81.0, // Calculated at Gold $2,752 and Silver $34
    unit: 'x',
    interpretation: 'MODERATE DEFENSIVE ACCELERATION. GSR above 80 indicate silver is historically undervalued compared to gold, reflecting moderate dampening of industrial demand.',
    tradingApplication: 'Rotations: Go long active physical silver or silver miners (SIL, SLV) and short gold (GLD) at levels above 80 for mean reversion, as silver typically advances with higher velocity once growth expectations bottom.',
    optionsHedging: 'Long SLV call options or short GLD / long SLV put spreads. Volatility plays inside precious metals utilizing call spreads on SLV to ride industrial recovery.',
    volatilityIndex: 45,
    history: generateHistoricalData(68.0, 81.0, 1.2, 'up')
  },
  {
    id: 'usd-gold',
    name: 'USD Index to Gold',
    category: 'leading',
    description: 'Tracks the US Dollar Index (DXY) relative to spot Gold. Captures sovereign default protection, fiat dilution, and the inverse liquidity effect of the global reserve token.',
    historicalRange: 'DXY 1% change historically pressures Gold in reverse. Range varies heavily with real-rates.',
    averageValue: 1.0,
    currentValue: 0.038, // 104.5 / 2752
    unit: 'ratio',
    interpretation: 'DE-ANCHORED FIAT VALUATION. Gold is heavily outperforming the dollar despite persistent DXY index strength, indicating underlying structural fiat debasement concerns and aggressive central bank diversification.',
    tradingApplication: 'Hedge against double-peak inflation and macro sovereign stress. When standard inverse correlation breaks (both gold & dollar rise), it points to a systemic safe-haven regime.',
    optionsHedging: 'Options-hedging suggests buying gold call options (GLD) paired with put spreads on DXY (UUP) to hedge dollar shocks or real-interest rate surprises.',
    volatilityIndex: 62,
    history: generateHistoricalData(0.048, 0.038, 0.002, 'down')
  },
  {
    id: 'metals-usd',
    name: 'Metals Index to USD',
    category: 'leading',
    description: 'Ratios industrial copper and base metals prices against the US Dollar Index (DXY). Captures global manufacturing momentum and physical liquidity.',
    historicalRange: 'A 1% DXY drop drives metals up 0.3-0.7%. Weak ratio signals global manufacturing contraction.',
    averageValue: 2.5,
    currentValue: 1.82,
    unit: 'ratio',
    interpretation: 'MANUFACTURING WEAKNESS. Weak ratio signals high interest rates and sluggish industrial demand, especially in key infrastructure and real estate segments.',
    tradingApplication: 'Serves as an early trigger for global resource exposure. Decline signals rotation out of raw mining equities (FCX, rio) into cash cashflow defensive sectors.',
    optionsHedging: 'Excellent for options hedging of cyclical equities. Implement copper put options or purchase put spreads on Freeport-McMoRan (FCX) during metals-to-USD declines.',
    volatilityIndex: 58,
    history: generateHistoricalData(2.1, 1.82, 0.05, 'down')
  },
  {
    id: 'dow-gold',
    name: 'Dow-to-Gold Ratio',
    category: 'coincident',
    description: 'Compares the Dow Jones Industrial Average against spot Gold. Reflects wealth preference between paper corporate growth assets and tangible sovereign insurance.',
    historicalRange: 'Historical extremes: 40:1 (extreme equities overvaluation) to 1:1 (equities depression). Average: 12-18.',
    averageValue: 15.0,
    currentValue: 14.5, // e.g. Dow 39,900 / Gold 2,752
    unit: 'x',
    interpretation: 'EQUILIBRIUM IN RE-ALIGNMENT. Real-assets are capturing defensive flows as equities growth tests high valuations. Equities are becoming relatively cheaper against safe gold.',
    tradingApplication: 'Strategic Asset Allocation: rotate into hard assets when Dow-to-Gold exceeds 22, and rotate aggressively back into corporate equities when ratio dips below 5.',
    optionsHedging: 'Collar equity portfolios (long puts on DIA financed by writing covered calls) when Dow-Gold feels bloated, or hedge by adding pure Out-Of-The-Money GLD call options.',
    volatilityIndex: 32,
    history: generateHistoricalData(18.2, 14.5, 0.4, 'down')
  },
  {
    id: 'oil-gold',
    name: 'Oil-to-Gold Ratio',
    category: 'leading',
    description: 'The inverse of gold-to-oil. Measures cyclical reflation impulses. High indicates raw inflation and growth, low indicates defensive contraction.',
    historicalRange: '0.03 to 0.10. High range represents hyper-inflation oil shocks, low range represents growth crash.',
    averageValue: 0.05,
    currentValue: 0.013, // 36 / 2752
    unit: 'ratio',
    interpretation: 'DEEP CYCLICAL BOTTOMING. Energy pricing remains in extreme distress relative to structural inflation hedges, presenting highly asymmetric long-term asset entry pricing.',
    tradingApplication: 'Tilt into energy stocks (XLE, XOP) as this ratio spikes from deep bottoms (mean-reversion play) and decrease duration risk of high-multiple growth equities.',
    optionsHedging: 'Structured risk-reversals: selling USO puts and buying USO out of the money calls when ratio tests historically depressed bottoms.',
    volatilityIndex: 75,
    history: generateHistoricalData(0.045, 0.013, 0.003, 'down')
  },
  {
    id: 'pmi-ism',
    name: 'Manufacturing PMI',
    category: 'leading',
    description: 'Global standard Purchasing Managers Index representing business surveys on orders, jobs, and delivery speeds in manufacturing.',
    historicalRange: 'Above 50 represents expansion, below 50 represents contraction. Major cycles bottom around 44-46.',
    averageValue: 50.0,
    currentValue: 48.5,
    unit: 'index',
    interpretation: 'MILD CONTRACTION. Manufacturing states are lagging under high borrowing costs, indicating a quiet economic deceleration which supports defensive duration hedges.',
    tradingApplication: 'Buy energy, copper, and financial shares when PMI crosses back above 51. Sell or accumulate tail risk hedging options when PMI drops below 49 from peaks.',
    optionsHedging: 'PMI contraction is a primary signal to buy index VIX call options, DIA put spreads, or direct duration call options like TLT to play softening yields.',
    volatilityIndex: 50,
    history: generateHistoricalData(51.8, 48.5, 0.6, 'trough')
  },
  {
    id: 'commodity-currencies',
    name: 'Commodity FX vs USD',
    category: 'coincident',
    description: 'Represents a basket of resource-exporting sovereign currencies (AUD, CAD, NOK, NZD) relative to the US Dollar Index DXY.',
    historicalRange: 'Strong proxy for global risk sentiment. High values signal broad resources demand.',
    averageValue: 0.72,
    currentValue: 0.665,
    unit: 'index',
    interpretation: 'MODERATE RISK-OFF. Dollar premium remains elevated as global growth shows dispersion and commodity flows concentrate. Risk-off sentiment keeps US dollar in premium.',
    tradingApplication: 'Decide whether commodity hedging should occur in raw metal/energy option layers or at the FX currency hedging layers. Helps audit broad capital risk.',
    optionsHedging: 'Long AUD/USD call spreads during initial base-metal breakouts, or hedge raw export margins by buying USD puts / AUD calls options.',
    volatilityIndex: 38,
    history: generateHistoricalData(0.71, 0.665, 0.012, 'volatile')
  },
  {
    id: 'copper-gold',
    name: 'Copper-to-Gold Ratio',
    category: 'leading',
    description: 'Tracks industrial copper prices divided by safe-haven gold. A primary barometer of real economic expansion versus systemic stress. Rising ratio signals inflation/expansion; dropping ratio signals industrial slowdown/safety.',
    historicalRange: 'Typical range: 0.15 to 0.25 (x1000). Average base: 0.19.',
    averageValue: 0.19,
    currentValue: 0.145,
    unit: 'ratio',
    interpretation: 'SEVERE INDUSTRIAL RETRENCHMENT. Safe-haven gold has significantly outpaced base copper, signaling defensive capital allocation and manufacturing deceleration.',
    tradingApplication: 'Aggressive mean-reversion rotation: Buy Base Metals (FCX, CPER) and write calls on Gold (GLD) as standard deviations bottom out.',
    optionsHedging: 'Buy CPER out-of-the-money calls funded by GLD covered call premium.',
    volatilityIndex: 52,
    history: generateHistoricalData(0.21, 0.145, 0.005, 'down')
  },
  {
    id: 'yield-spread',
    name: 'US 10Y-2Y Treasury Spread',
    category: 'leading',
    description: 'Measures the difference between 10-year and 2-year US government bond yields. An inverted curve (negative reading) serves as a legendary cyclical recession indicator.',
    historicalRange: '-1.5% to +2.5%. Long-term average: +1.0%.',
    averageValue: 1.0,
    currentValue: -0.15,
    unit: '%',
    interpretation: 'DE-INVERSION UNDER TIGHT REGIME. An extended inversion indicates the Federal Reserve has held short rates high relative to structural growth estimates, pointing towards recessionary risk.',
    tradingApplication: 'Buy duration protection. When yield curve de-inverts under high-inflation regimes, rotate out of banks into long-dated treasury calls (TLT).',
    optionsHedging: 'Purchase TLT calls or sell put spreads on interest-rate sensitive sectors like Real Estate (XLRE).',
    volatilityIndex: 68,
    history: generateHistoricalData(-0.85, -0.15, 0.05, 'volatile')
  }
];

export interface MarketRegime {
  name: string;
  description: string;
  pmiSignal: string;
  goldOilSignal: string;
  recommendedHedging: string;
  vixProfile: 'Low' | 'Elevated' | 'Spiking';
}

export const MARKET_REGIMES: MarketRegime[] = [
  {
    name: 'Defensive / Recessionary',
    description: 'Triggered when Manufacturing PMI is below 49 and the Gold-to-Oil ratio is rapidly elevating or above 30. Global credit is tight, real growth slows, and paper portfolios face tail risks.',
    pmiSignal: 'PMI < 49 (Contraction)',
    goldOilSignal: 'Gold-to-Oil Ratio > 30 (Extreme Safe Haven demand)',
    recommendedHedging: 'Buy gold call options, long treasury call options (TLT), portfolio index put options.',
    vixProfile: 'Spiking'
  },
  {
    name: 'Reflationary / Cyclical Expansion',
    description: 'Characterized by rising Manufacturing PMI above 50 and falling Gold-to-Oil ratios back toward 15-20. Inflation accelerates, energy demands surge, and cash assets get diluted.',
    pmiSignal: 'PMI > 50 (Expansion)',
    goldOilSignal: 'Gold-to-Oil Ratio < 18 (Energy outperforming)',
    recommendedHedging: 'Buy crude oil calls (USO) or copper calls (CPER), sell premium in indices (collars).',
    vixProfile: 'Low'
  },
  {
    name: 'Stagflationary / De-anchoring',
    description: 'Both USD and Gold advance side-by-side as real assets see physical supply shocks and currency degradation. Inflation is high but structural business growth is stalled.',
    pmiSignal: 'PMI fluctuates 48-52',
    goldOilSignal: 'Extremely volatile cross rates',
    recommendedHedging: 'Gold-Silver ratios become precious, write rich out of the money spreads, construct risk reversals.',
    vixProfile: 'Elevated'
  }
];
