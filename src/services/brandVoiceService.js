class BrandVoiceService {
  constructor() {
    this.voiceProfiles = {
      Witty: {
        tone: "humorous, clever, playful",
        style: "uses puns, wordplay, and unexpected twists",
        vocabulary: "casual, modern, internet-savvy",
        sentenceStructure: "short, punchy, with occasional asides"
      },
      Professional: {
        tone: "formal, sophisticated, authoritative",
        style: "clear, concise, business-appropriate",
        vocabulary: "industry-appropriate, precise, measured",
        sentenceStructure: "well-structured, complete sentences"
      },
      Urgent: {
        tone: "pressing, exciting, time-sensitive",
        style: "creates FOMO, uses action words",
        vocabulary: "dynamic, powerful, persuasive",
        sentenceStructure: "short, imperative sentences"
      },
      Inspirational: {
        tone: "uplifting, motivational, aspirational",
        style: "storytelling, emotional connection",
        vocabulary: "positive, encouraging, visionary",
        sentenceStructure: "flowing, rhythmic, engaging"
      }
    };
  }
  
  getVoiceProfile(voice) {
    return this.voiceProfiles[voice] || this.voiceProfiles.Professional;
  }
  
  async enhancePrompt(basePrompt, voice, additionalContext = {}) {
    const profile = this.getVoiceProfile(voice);
    
    let enhancedPrompt = basePrompt;
    
    // Add tone and style instructions
    enhancedPrompt = `[Tone: ${profile.tone}]\n[Style: ${profile.style}]\n[Vocabulary: ${profile.vocabulary}]\n${basePrompt}`;
    
    // Add context if provided
    if (additionalContext.targetAudience) {
      enhancedPrompt += `\n[Target Audience: ${additionalContext.targetAudience}]`;
    }
    
    if (additionalContext.brandValues) {
      enhancedPrompt += `\n[Brand Values: ${additionalContext.brandValues}]`;
    }
    
    return enhancedPrompt;
  }
  
  getVoiceExamples(voice) {
    const examples = {
      Witty: [
        "Coffee so good, even your Monday morning will crack a smile ☕😄",
        "Our coffee doesn't do Mondays. Ever. #CoffeeLogic"
      ],
      Professional: [
        "Elevate your daily ritual with our premium single-origin coffee",
        "Experience exceptional quality in every cup"
      ],
      Urgent: [
        "Limited batch alert! 24 hours only ⏰",
        "Your perfect cup awaits - order now before it's gone!"
      ],
      Inspirational: [
        "Start your journey to greatness with the perfect cup",
        "Every great story begins with a moment of inspiration"
      ]
    };
    
    return examples[voice] || examples.Professional;
  }
}

module.exports = new BrandVoiceService();