export enum RelationshipType {
  FRIEND = 'Friend',
  COWORKER = 'Coworker / Professional Contact',
  FAMILY_MEMBER = 'Family Member',
  ROMANTIC_INTEREST = 'Romantic Interest / Partner',
  NEW_ACQUAINTANCE = 'New Acquaintance',
  OTHER = 'Other',
}

export type Sentiment = 'Positive' | 'Negative' | 'Neutral';

export interface Intention {
  intention: string;
  confidence: number; // Changed from string to number for granular score
  explanation: string;
  supporting_quote: string;
}

export interface AnalysisResultData {
  summary: string;
  sentiment: Sentiment;
  sentiment_score: number;
  intentions: Intention[];
  grounding_chunks: GroundingChunk[];
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface AnalysisSession {
  id: string;
  relationshipType: RelationshipType;
  conversationText: string;
  analysisResult: AnalysisResultData;
  timestamp: Date;
}