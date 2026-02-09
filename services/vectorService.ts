import { GoogleGenAI } from "@google/genai";
import { getDB } from './db';
import { AnalysisSession, RelationshipType } from '../types';
import { DataSanitizer } from '../utils/textUtils';

// Initialize client lazily
let ai: GoogleGenAI | null = null;

const getAI = () => {
    if (!ai) {
        const apiKey = process.env.API_KEY || import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("API Key is missing. Please set VITE_GEMINI_API_KEY in your environment.");
        }
        ai = new GoogleGenAI({ apiKey });
    }
    return ai;
};

// Calculate cosine similarity between two vectors
function cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) return 0;
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export const vectorService = {
    // Generate embedding for a text string
    async generateEmbedding(text: string): Promise<number[]> {
        try {
            // Use the new SDK syntax for embeddings
            const aiInstance = getAI();
            const result = await aiInstance.models.embedContent({
                model: "text-embedding-004",
                contents: [{ parts: [{ text }] }]
            });
            // The new SDK returns 'embeddings' array or single 'embedding' depending on call
            // For single content, it's usually result.embedding.values
            return result.embedding?.values || [];
        } catch (error) {
            console.error("Error generating embedding:", error);
            throw error; // Propagate error but handle gracefully in caller
        }
    },

    // Save a session and its embedding to IndexedDB
    async saveSession(session: AnalysisSession) {
        const db = await getDB();

        // Generate embedding for the conversation text
        // We truncate if too long to avoid token limits, taking the most recent part
        const cleanedText = DataSanitizer.cleanConversationText(session.conversationText);
        const textToEmbed = cleanedText.slice(-2000);
        try {
            if (!textToEmbed.trim()) {
                await db.put('sessions', session);
                return;
            }
            const embedding = await this.generateEmbedding(textToEmbed);
            if (!embedding.length) {
                await db.put('sessions', session);
                return;
            }
            await db.put('sessions', session);
            await db.put('vectors', {
                id: session.id,
                embedding,
                text: cleanedText,
                timestamp: session.timestamp,
                relationshipType: session.relationshipType,
                summary: session.analysisResult?.summary,
                sentiment: session.analysisResult?.sentiment,
            });
            console.log(`Saved session ${session.id} to Vector Vault.`);
        } catch (e) {
            console.warn("Failed to generate embedding for session:", e);
            // Still save the session even if embedding fails
            await db.put('sessions', session);
        }
    },

    // Find most similar past conversations
    async findSimilar(
        queryText: string,
        options: { limit?: number; relationshipType?: RelationshipType; minSimilarity?: number } = {}
    ): Promise<any[]> {
        try {
            const db = await getDB();
            const queryEmbedding = await this.generateEmbedding(queryText.slice(-2000));
            if (!queryEmbedding.length) return [];
            const allVectors = await db.getAll('vectors');

            if (!allVectors || allVectors.length === 0) return [];

            // Calculate similarity for all stored vectors
            const scored = allVectors.map(vec => ({
                ...vec,
                similarity: cosineSimilarity(queryEmbedding, vec.embedding)
            }));

            // Sort by similarity descending and take top N
            const { limit = 3, relationshipType, minSimilarity = 0.6 } = options;
            return scored
                .filter(s => s.similarity > minSimilarity)
                .filter(s => !relationshipType || s.relationshipType === relationshipType)
                .sort((a, b) => b.similarity - a.similarity)
                .slice(0, limit);
        } catch (e) {
            console.warn("Similarity search failed:", e);
            return [];
        }
    }
};
