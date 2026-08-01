import { GoogleGenAI } from '@google/genai';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', aiConfigured: !!ai });
});

// AI Copilot Query Endpoint
app.post('/api/ai/copilot', async (req, res) => {
  try {
    const { prompt, storeContext } = req.body;
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is missing. Please set GEMINI_API_KEY in Secrets panel.',
      });
    }

    const systemInstruction = `You are the AI Chief Inventory & Business Strategy Assistant for the retail store "${storeContext?.storeName || 'Retail Store'}".
Your job is to analyze current inventory levels, sales history, price trends, and demand forecasts to answer questions, highlight low-stock risks, recommend reorder points, suggest pricing/discount optimizations, and deliver actionable insights for store owners.
Always provide crisp, numeric, business-focused advice. Use currency symbol ${storeContext?.currency || '₹'}.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Store Inventory Snapshot:
${JSON.stringify(storeContext, null, 2)}

User Question: ${prompt}`,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return res.json({ answer: response.text });
  } catch (err: any) {
    console.error('Gemini Copilot Error:', err);
    return res.status(500).json({ error: err.message || 'Failed to generate AI insights' });
  }
});

// AI Forecast Explanation Endpoint
app.post('/api/ai/forecast-explain', async (req, res) => {
  try {
    const { productName, horizon, currentStock, avgDailySales, predicted30Days, prophetModel, lstmModel } = req.body;
    if (!ai) {
      return res.json({
        explanation: `Automated ML Forecast Summary: The ensemble forecast for ${productName} combines Prophet (trend/seasonality) and LSTM (recurrent memory) models. With average daily sales of ${avgDailySales} units and current stock of ${currentStock}, predicted demand for the next ${horizon} days shows steady consumption.`,
      });
    }

    const prompt = `Product: ${productName}
Current Stock: ${currentStock}
Avg Daily Sales: ${avgDailySales}
Predicted 30-Day Sales: ${predicted30Days}
Forecast Horizon: ${horizon} Days
Prophet Model MAE: ${prophetModel?.mae}, MAPE: ${prophetModel?.mape}%
LSTM Model MAE: ${lstmModel?.mae}, MAPE: ${lstmModel?.mape}%

Please generate a concise 3-bullet analysis explaining:
1. Demand drivers (seasonality, day-of-week patterns, recent trend)
2. Prophet vs. LSTM model performance comparison
3. Concrete inventory advice (reorder date, stockout risk mitigation)`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an expert Machine Learning & Retail Forecasting Specialist. Keep explanation executive and structured in 3 bullet points.',
        temperature: 0.6,
      },
    });

    return res.json({ explanation: response.text });
  } catch (err: any) {
    console.error('Forecast Explanation Error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// Setup Vite Development / Static Production Handler
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
