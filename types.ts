
export interface GroundingChunk {
  web: {
    uri: string;
    title: string;
  };
}

export interface GroundingMetadata {
  groundingChunks: GroundingChunk[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  groundingMetadata?: GroundingMetadata;
}
