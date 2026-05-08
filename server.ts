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
      Analyze this waste image and provide a structured JSON response.
      Identify:
      - waste_type (be specific, e.g., "Crushed PET Bottle")
      - category (must be one of: "Recyclable Waste", "Food Waste", "E-Waste", "Reusable Goods", "Hazardous Waste")
      - recyclability (e.g., "High", "Medium", "Low", "None")
      - estimated_value (e.g., "₹12/kg")
      - recommended_action (e.g., "Send to Marketplace", "Redistribute to NGO", "Safe Disposal")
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
    console.log('Classification Result:', analysis.waste_type, `(${analysis.confidence}%)`);
    
    res.json(analysis);

  } catch (error: any) {
    console.error('--- AI Classification Error ---');
    console.error('Message:', error.message);
    
    // Fallback response for UI stability - only used as a last resort
    res.json({
        waste_type: "Unidentified Material",
        category: "Recyclable Waste",
        recyclability: "Medium",
        estimated_value: "₹5-10/kg",
        recommended_action: "Manual verification required",
        confidence: 45,
        isFallback: true
    });
  }
});

app.listen(port, () => {
  console.log(`Binify AI Server (Stable v1) running at http://localhost:${port}`);
});
