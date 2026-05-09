import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json({ limit: '20mb' }));

const apiKey = process.env.GEMINI_API_KEY;

app.post('/api/classify', async (req, res) => {
  console.log('--- Incoming Classification Request (Direct API v1) ---');
  try {
    const { image, mimeType } = req.body;

    if (!image) {
      console.warn('Bad Request: Missing image data');
      return res.status(400).json({ error: 'No image data provided' });
    }

    console.log(`Processing image: ${mimeType || 'image/jpeg'} (${Math.round(image.length / 1024)} KB)`);

    const prompt = `
      Analyze this food surplus image and provide a structured JSON response for redistribution coordination.
      Identify:
      - food_type (be specific, e.g., "Fresh Vegetable Salad", "Artisan Sourdough Loaves")
      - food_category (must be one of: "Cooked Meals", "Bakery Items", "Fresh Produce", "Dry Goods", "Dairy & Eggs")
      - logistics_feasibility (e.g., "High", "Medium", "Low" based on fragility and perishability)
      - logistics_cost_est (estimated delivery cost, e.g., "₹40 - ₹65")
      - redistribution_priority (one of: "Urgent (Expires Soon)", "High", "Medium", "Standard")
      - spoilage_risk (estimated time window, e.g., "4-6 hours", "2 days")
      - confidence (percentage as number, e.g., 92)

      Return ONLY the raw JSON object. No markdown, no backticks, no extra text.
    `;

    const payload = {
      contents: [{
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType || 'image/jpeg',
              data: image
            }
          }
        ]
      }]
    };

    console.log('Calling Gemini v1 API...');
    const startTime = Date.now();
    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    const duration = Date.now() - startTime;

    if (!response.ok) {
      console.error('Gemini API Error:', JSON.stringify(data, null, 2));
      throw new Error(data.error?.message || 'Gemini API Error');
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      console.error('Empty Response Data:', JSON.stringify(data, null, 2));
      throw new Error('Empty response from Gemini');
    }

    console.log(`Gemini Response received in ${duration}ms.`);
    
    // Clean up response text in case of markdown blocks
    const cleanedText = text.replace(/```json|```/g, '').trim();
    
    const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('JSON Extraction Failed. Raw text:', text);
      throw new Error('Failed to parse JSON from AI response');
    }

    const analysis = JSON.parse(jsonMatch[0]);
    console.log('Food Analysis Result:', analysis.food_type, `(${analysis.confidence}%)`);
    
    res.json(analysis);

  } catch (error: any) {
    console.error('--- AI Classification Error ---');
    console.error('Message:', error.message);
    
    // Fallback response for UI stability - only used as a last resort
    res.json({
        food_type: "Unidentified Food Item",
        food_category: "Cooked Meals",
        logistics_feasibility: "Medium",
        logistics_cost_est: "₹50 - ₹100",
        redistribution_priority: "Medium",
        spoilage_risk: "Unknown",
        confidence: 45,
        isFallback: true
    });
  }
});

app.listen(port, () => {
  console.log(`FoodLens AI Server (Operational v1) running at http://localhost:${port}`);
});
