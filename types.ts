export enum Sender {
  USER = 'user',
  BOT = 'bot'
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
  isError?: boolean;
  groundingChunks?: GroundingChunk[];
}

export interface QuickLink {
  label: string;
  url: string;
  icon: string;
}