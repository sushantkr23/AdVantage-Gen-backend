const { GoogleGenerativeAI } = require('@google/generative-ai');

const MODELS = ['gemini-2.5-flash', 'gemini-flash-latest'];

class TextGenerationService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  async generateCampaignCopy(prompt, brandVoice = 'Professional') {
    const voicePrompts = {
      Witty:         'humorous, clever, and playful with wordplay',
      Professional:  'formal, sophisticated, and business-appropriate',
      Urgent:        'time-sensitive, action-driven with FOMO elements',
      Inspirational: 'uplifting, motivational, and aspirational',
    };

    const fullPrompt = `You are a professional social media copywriter.
Generate ad copy for this campaign:

Product/Theme: ${prompt}
Brand Voice: ${brandVoice} - ${voicePrompts[brandVoice] || voicePrompts.Professional}

Return ONLY a valid JSON object (no markdown, no code blocks) with exactly these keys:
{
  "headline": "catchy headline max 60 chars",
  "caption": "engaging caption max 220 chars",
  "hashtags": ["tag1","tag2","tag3","tag4","tag5","tag6","tag7","tag8","tag9","tag10"],
  "cta": "call to action text"
}`;

    let lastError;

    for (const modelName of MODELS) {
      try {
        const model = this.genAI.getGenerativeModel({ model: modelName });

        // Retry up to 3 times on 503
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            const result = await model.generateContent(fullPrompt);
            const text = result.response.text().trim();
            const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
            if (jsonMatch) return JSON.parse(jsonMatch[0]);
            throw new Error('Invalid JSON in response');
          } catch (err) {
            if (err.status === 503 && attempt < 3) {
              await new Promise(r => setTimeout(r, 2000 * attempt));
              continue;
            }
            throw err;
          }
        }
      } catch (error) {
        lastError = error;
        // 429 quota or 404 not found — try next model
        if (error.status === 429 || error.status === 404) continue;
        // Other errors — also try next model
        continue;
      }
    }

    console.error('Text generation error:', lastError?.message);
    throw new Error('Failed to generate copy');
  }
}

module.exports = new TextGenerationService();
