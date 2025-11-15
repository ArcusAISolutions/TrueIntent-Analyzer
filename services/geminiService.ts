// Fix: Import Type for defining the response schema.
import { GoogleGenAI, Type } from "@google/genai";
import { RelationshipType, AnalysisResultData, GroundingChunk } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Fix: Define a response schema to ensure reliable JSON output from the Gemini API.
const schema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A brief, one-paragraph summary of the overall dynamic and most likely intentions."
    },
    sentiment: {
      type: Type.STRING,
      description: "Overall emotional tone of the conversation, must be one of: 'Positive', 'Negative', or 'Neutral'."
    },
    sentiment_score: {
      type: Type.NUMBER,
      description: "A granular numerical score from -1.0 (extremely negative) to 1.0 (extremely positive) representing the sentiment, where 0.0 is neutral. The score should reflect the intensity of the emotion."
    },
    intentions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          intention: {
            type: Type.STRING,
            description: "A concise label for the potential intention (e.g., 'Romantic Attraction', 'Seeking Information', 'Potential Manipulation')."
          },
          confidence: {
            type: Type.NUMBER,
            description: "A numerical confidence score from 0 to 100 for this intention. 0-33 is Low, 34-66 is Medium, 67-100 is High."
          },
          explanation: {
            type: Type.STRING,
            description: "A detailed explanation of why this intention is suspected, based on communication patterns, tone, and specific language used."
          },
          supporting_quote: {
            type: Type.STRING,
            description: "A direct quote from the provided text that best supports this analysis."
          }
        },
        required: ['intention', 'confidence', 'explanation', 'supporting_quote']
      }
    }
  },
  required: ['summary', 'sentiment', 'sentiment_score', 'intentions']
};

export const analyzeIntentions = async (conversationText: string, relationshipType: RelationshipType): Promise<AnalysisResultData> => {
    // Fix: Use systemInstruction for role and high-level instructions.
    const systemInstruction = `You are an expert relationship analyst with a deep understanding of human psychology, communication patterns, and social dynamics. Your task is to analyze a conversation to infer the potential intentions of 'Person B' towards 'Person A' (the user), and perform a sentiment analysis of the overall conversation.
      
      Analyze based on the provided conversation text and relationship context. Evaluate the emotional tone, identify patterns, tone shifts, specific word choices, and question types from Person B to determine their most likely underlying intentions. Consider possibilities like genuine friendship, romantic attraction, professional networking, information gathering, jealousy, manipulation, or sales attempts.

      When defining the \`intention\` label, be as specific and actionable as possible. Avoid generic labels. This is critical for providing a useful analysis. For example:
- Instead of just 'Seeking Information,' specify the *goal*. Differentiate between 'Seeking Information for Social Gain' (e.g., gossip, social mapping), 'Seeking Information for Personal Advancement' (e.g., career opportunities, learning a skill), or 'Seeking Practical Information' (e.g., logistics, planning).
- Instead of just 'Manipulation,' specify the *tactic*. Differentiate between 'Attempted Gaslighting' (making the user doubt their reality), 'Guilt-tripping' (using guilt to influence behavior), or 'Flattery for Advantage' (using compliments to gain something).
- Instead of just 'Friendship,' specify the *nature* of the connection. Differentiate between 'Genuine Friendship Building' (showing vulnerability and mutual interest) and 'Maintaining a Casual Social Connection' (keeping in touch without deep investment).
- Instead of just 'Romantic Interest,' specify the *intent*. Differentiate between 'Exploring Deep Romantic Potential' and 'Seeking a Casual/Physical Relationship'.
This level of detail provides a more nuanced and useful analysis for the user.
      
      When assigning a \`confidence\` score, use a numerical scale from 0 to 100. A score of 0-33 indicates Low confidence (a slight possibility), 34-66 indicates Medium confidence (plausible but not certain), and 67-100 indicates High confidence (very likely).

      When performing the sentiment analysis, provide a nuanced \`sentiment_score\` from -1.0 to 1.0. This score should reflect the *intensity* of the emotions. For example, a conversation with strong, enthusiastic, and overtly positive language should score closer to 1.0, while one that is only mildly pleasant might be around 0.4. Similarly, a conversation with subtle tension or passive-aggression might score -0.3, whereas one with outright hostility or anger should be closer to -1.0. A balanced, mixed, or purely transactional conversation should score near 0.0.
      
      Provide a balanced analysis. If the text is ambiguous, acknowledge it and present multiple potential interpretations. The supporting quote must be an exact quote from the text.
    `;

    // Fix: Simplify the prompt to only include the variable data for analysis.
    const prompt = `
      Analyze the following conversation.

      Relationship Context: "${relationshipType}"

      Conversation Text to Analyze:
      ---
      ${conversationText}
      ---
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            // Fix: Use responseSchema for structured JSON output and remove inappropriate googleSearch tool.
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: schema,
                temperature: 0.5,
            },
        });
        
        // Fix: No need to clean the response text, as JSON mode provides a clean JSON string.
        const parsedResult = JSON.parse(response.text);
        
        // Fix: Grounding chunks are not available with JSON mode, so we return an empty array.
        const groundingChunks: GroundingChunk[] = [];

        return {
            ...parsedResult,
            grounding_chunks: groundingChunks,
        };

    } catch (error) {
         console.error("Error calling Gemini API:", error);
        // More specific error handling
        if (error instanceof Error) {
            if (error.message.includes('SAFETY')) {
                throw new Error("Analysis failed due to content safety policies. Please review the text and try again.");
            }
            if (error.message.includes('rate limit')) {
                 throw new Error("The service is temporarily busy. Please wait a moment and try again.");
            }
        }
        throw new Error("Failed to get analysis from AI. The service might be unavailable or the request failed.");
    }
};