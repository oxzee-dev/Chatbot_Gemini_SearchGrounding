import { GroundingChunk } from "@google/genai";

export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: number;
  groundingMetadata?: GroundingChunk[];
  isThinking?: boolean;
}

export enum AgentState {
  IDLE = 'IDLE',
  PLANNING = 'PLANNING',
  SEARCHING = 'SEARCHING',
  SYNTHESIZING = 'SYNTHESIZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface GraphNodeStatus {
  id: string;
  label: string;
  state: 'pending' | 'active' | 'completed' | 'error';
  description?: string;
}
