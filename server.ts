import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { BASE_RATIOS, MARKET_REGIMES } from './src/data.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper to lazily initialize GoogleGenAI client to prevent crashing on module load if key is missing
function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not defined.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Helper to provide standard trade alerts periodically or statically based on data
function calculateAlerts() {
  const alerts = [
    {
      id: 'alert-g-o',
      ratioId: 'gold-oil',
      ratioName: 'Gold-to-Oil Ratio',
      type: 'CRITICAL',
      severity: 'high',
      title: 'Extreme Dislocation Alert',
      message: 'The Gold-to-Oil Ratio is outstandingly high at 72.4x, sitting near all-time historical highs (the norm is 15-20x). This signals significant risk aversion or an incredibly oversold energy sector.',
      direction: 'reversion',
      suggestedStructure: 'Sell Gold options premium and Buy Crude Oil calls (USO) / Long duration energy LEAPs.',
      timestamp: new Date().toISOString()
    },
    {
      id: 'alert-g-s',
      ratioId: 'gold-silver',
      ratioName: 'Gold-to-Silver Ratio',
      type: 'OPPORTUNITY',
      severity: 'medium',
      title: 'Silver Undervaluation Trigger',
      message: 'At 81:1, Silver is historically undervalued relative to Gold. High ratios typically resolve in aggressive silver outperformance during the initial stages of cyclical bottoms.',
      direction: 'reversion',
      suggestedStructure: 'Buy silver (SLV) bull call spreads / Sell out-of-the-money puts on SLV.',
      timestamp: new Date().toISOString()
    },
    {
      id: 'alert-pmi',
      ratioId: 'pmi-ism',
      ratioName: 'Manufacturing PMI',
      type: 'WARNING',
      severity: 'medium',
      title: 'Cyclical Contraction Ongoing',
      message: 'PMI registered a reading of 48.5, indicating minor multi-month contraction. Capital is hiding in defensive long-duration treasuries and bullion assets.',
      direction: 'neutral',
      suggestedStructure: 'Establish portfolio equity collars / Buy downside put spreads on index ETFs (SPY, DIA).',
      timestamp: new Date().toISOString()
    }
  ];
  return alerts;
}

// REST Endpoints
app.get('/api/ratios', (req, res) => {
  try {
    res.json({ success: true, ratios: BASE_RATIOS });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/regimes', (req, res) => {
  try {
    res.json({ success: true, regimes: MARKET_REGIMES });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/alerts', (req, res) => {
  try {
    res.json({ success: true, alerts: calculateAlerts() });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Secure API endpoint for Gemini-powered cross-asset ratio and hedge design analysis
app.post('/api/analyze-ratio', async (req, res) => {
  try {
    const { ratioId, customPrompt } = req.body;
    
    // Find the ratio in our definitions
    const ratio = BASE_RATIOS.find(r => r.id === ratioId);
    if (!ratio) {
      return res.status(404).json({ success: false, error: 'Ratio definition not found' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(200).json({
        success: true,
        analysis: {
          sentiment: 'Stressed',
          hedgingUrgency: 'Strategic',
          volatilityCommentary: 'Gemini API is currently waiting for a configured key. In the meantime, this is a local analysis of the ratio: the current reading shows extreme defensive pressure.',
          actionableAlert: 'Position cautiously. When Gold-to-Oil ratios climb past 30:1, defensive assets are highly inflated relative to raw cyclical energy, creating strong reversion targets.',
          strategies: [
            {
              name: 'Gold Put / Oil Call Spread',
              suitability: 'Bearish Reversion',
              legs: [
                'Buy 1x Oct 2026 USO $75 Call (Crude Proxy)',
                'Sell 1x Oct 2026 GLD $260 Put (Gold Proxy)'
              ],
              maxProfit: 'Uncapped on USO growth, bounded by put strike credit',
              maxLoss: 'Limited if USO rises, down to GLD strike $260',
              breakeven: 'USO $75 spot equivalent',
              hedgeRatio: '0.35 Net Positive Delta'
            }
          ],
          macroContext: `${ratio.name} currently stands at ${ratio.currentValue} ${ratio.unit} compared to its historical average of ${ratio.averageValue} ${ratio.unit}. This indicates structural deviations in ${ratio.category} market indicators.`
        }
      });
    }

    // Prepare systemic prompt for Gemini
    const systemInstruction = `You are a state-of-the-art derivatives and macro-economic hedging strategist. 
Your goal is to perform rigorous cross-asset ratios analysis for institutional-grade hedging. 
You are analyzing the "${ratio.name}" with a current value of "${ratio.currentValue} ${ratio.unit}", compared to its historical average of "${ratio.averageValue} ${ratio.unit}" (historical range: "${ratio.historicalRange}").
Categorized as a "${ratio.category}" indicator.
Description: "${ratio.description}"
Interpretation background: "${ratio.interpretation}"
Standard trading application: "${ratio.tradingApplication}"
Suggested hedging guidelines: "${ratio.optionsHedging}"

Provide a sophisticated JSON report with strict options hedging structures, real-time volatility estimates, and actionable alerts.
Always ensure the output fits the defined JSON schema perfectly.`;

    const userContent = customPrompt 
      ? `Provide a thorough options hedge analysis considering this specific request from the trader: "${customPrompt}"`
      : `Generate a standard professional hedging advisory and trade alerts report for the selected ratio. Include 2-3 specific option strategy leg structures with explicit strikes and maturities based on present pricing context.`;

    // Query server-side Gemini with structured JSON output schema
    const googleAI = getAI();
    const response = await googleAI.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userContent,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['sentiment', 'hedgingUrgency', 'volatilityCommentary', 'actionableAlert', 'strategies', 'macroContext'],
          properties: {
            sentiment: {
              type: Type.STRING,
              description: 'Primary market sentiment class: Bullish, Bearish, Range-Bound, or Stressed.'
            },
            hedgingUrgency: {
              type: Type.STRING,
              description: 'Urgency of deploying hedges: Immediate, Strategic, or Lagging/Monitor.'
            },
            volatilityCommentary: {
              type: Type.STRING,
              description: 'Insightful real-world analysis of options implied volatility, correlations, and volatility skew indices.'
            },
            actionableAlert: {
              type: Type.STRING,
              description: 'A sharp 1-2 sentence trade trigger alert describing of high-probability shifts.'
            },
            macroContext: {
              type: Type.STRING,
              description: 'In-depth macro-economic reasoning about why this ratio is at this level and historical parallels.'
            },
            strategies: {
              type: Type.ARRAY,
              description: 'Best-suited option structures for hedging or mean reversion.',
              items: {
                type: Type.OBJECT,
                required: ['name', 'suitability', 'legs', 'maxProfit', 'maxLoss', 'breakeven', 'hedgeRatio'],
                properties: {
                  name: { type: Type.STRING, description: 'Name of the option strategy (e.g. Ratio Call Spread, Risk Reversal, Collar)' },
                  suitability: { type: Type.STRING, description: 'Under what volatility regime this works best.' },
                  legs: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Specific option position legs (buy/sell, details, strike guidance).'
                  },
                  maxProfit: { type: Type.STRING, description: 'Maximum theoretical profit.' },
                  maxLoss: { type: Type.STRING, description: 'Maximum potential loss.' },
                  breakeven: { type: Type.STRING, description: 'Breakeven conditions on prices.' },
                  hedgeRatio: { type: Type.STRING, description: 'Recommended delta, gamma, or relative portfolio hedge ratio.' }
                }
              }
            }
          }
        }
      }
    });

    const parsedResponse = JSON.parse(response.text?.trim() || '{}');
    res.json({ success: true, analysis: parsedResponse });
  } catch (err: any) {
    console.error('Gemini Analysis Error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error occurred during macro analysis.' });
  }
});

// Secure endpoint for interactive AI Chat with custom strategy advice
app.post('/api/chat-ratio', async (req, res) => {
  try {
    const { ratioId, message, chatHistory } = req.body;
    
    // Find the ratio in our definitions
    const ratio = BASE_RATIOS.find(r => r.id === ratioId);
    if (!ratio) {
      return res.status(404).json({ success: false, error: 'Ratio definition not found' });
    }

    if (!process.env.GEMINI_API_KEY) {
      // High fidelity local mock response reflecting actual trader wisdom
      let fallbackText = `[Offline Mode] Here is institutional strategic advice for the match: **${ratio.name}**. `;
      if (message.toLowerCase().includes('simulate') || message.toLowerCase().includes('strike') || message.toLowerCase().includes('leg')) {
        fallbackText += `For this ratio (${ratio.currentValue}${ratio.unit} vs average ${ratio.averageValue}${ratio.unit}), a simulated collar structure would write out-of-the-month Calls at a +1.5 Std Dev level and utilize the premium credits to purchase direct Out-Of-The-Money delta-0.25 Put contracts on the core outperforming leg. Select a 120-day duration to capture the mean-reversion cycle.`;
      } else if (message.toLowerCase().includes('history') || message.toLowerCase().includes('parallel') || message.toLowerCase().includes('recession')) {
        fallbackText += `This setup is highly comparable to the commodities pressure phases of 1998, 2008, and the volatility decompression of 2020. Severe deviations in ${ratio.name} typically imply extreme sovereign flight-to-safety or energy supply shocks that precede broad index volatility.`;
      } else {
        fallbackText += `Under current parameters (${ratio.currentValue} relative to ${ratio.averageValue}), we suggest maintaining a high defense score. Tactical allocation indicates utilizing ${ratio.tradingApplication} while structuring direct options protective overlays using: ${ratio.optionsHedging}. Type 'simulate option legs' or 'historical parallels' to learn more.`;
      }
      return res.json({ success: true, response: fallbackText });
    }

    // Format chat history for Gemini
    const historyContext = (chatHistory || [])
      .map((m: { role: string; content: string }) => `${m.role === 'user' ? 'Trader' : 'Advisor'}: ${m.content}`)
      .join('\n');

    const prompt = `You are an elite cross-asset derivatives strategist and macro-economic advisor embedded in the RatioEdge™ terminal.
You are having an interactive chat with an institutional currency and commodity derivatives trader about the: "${ratio.name}" (Current active value: "${ratio.currentValue} ${ratio.unit}" and baseline average: "${ratio.averageValue} ${ratio.unit}").

Context of this ratio:
Category: ${ratio.category}
Description: ${ratio.description}
Interpretation: ${ratio.interpretation}
Standard Trading Application: ${ratio.tradingApplication}
Suggested options hedging guideline: ${ratio.optionsHedging}

Below is the previous conversation history:
${historyContext}

Trader's new inquiry: "${message}"

Write a concise, highly strategic, jargon-aware response (maximum 3 short paragraphs). Maintain a calm, analytical, and highly professional asset management tone. Refer to specific derivatives structures (delta hedging, call spreads, premium overlays) and volatility environments appropriately. Do not use generic pleasantries.`;

    const googleAI = getAI();
    const response = await googleAI.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ success: true, response: response.text });
  } catch (err: any) {
    console.error('Gemini Chat Error:', err);
    res.status(500).json({ success: false, error: err.message || 'Error occurred during AI chat dialogue.' });
  }
});

// Setup Vite Dev server dynamically or production bundle directories
async function serveApp() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Under production, serve the static files from the build output directory
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server starting securely on http://0.0.0.0:${PORT}`);
  });
}

serveApp();
