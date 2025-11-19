import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, Role } from "../types";

const API_KEY = process.env.API_KEY || '';

// Initialize the client
// Note: In a real production app, you might want to recreate this per request or handle errors if key is missing
const ai = new GoogleGenAI({ apiKey: API_KEY });

export const streamGeminiResponse = async (
  history: Message[],
  newMessage: string,
  onChunk: (text: string) => void,
  onGrounding: (chunks: any[]) => void,
  onStateChange: (state: string) => void // Hook to simulate agent state updates
): Promise<string> => {
  
  if (!API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY");
  }

  // Simulate Planning State
  onStateChange('PLANNING');
  await new Promise(resolve => setTimeout(resolve, 600)); 

  // Determine if we need search based on simple heuristic or always on for RAG
  const needsSearch = true; 
  
  if (needsSearch) {
    onStateChange('SEARCHING');
  }

  try {
    const modelId = 'gemini-2.5-flash';
    
    // Construct history for the chat
    // We only send text parts for simplicity in this demo context
    const chat = ai.chats.create({
      model: modelId,
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }],
      })),
      config: {
        // Enable Google Search Grounding
        tools: [{ googleSearch: {} }],
      }
    });

    const resultStream = await chat.sendMessageStream({ 
      message: newMessage 
    });

    let fullText = '';
    let groundingChunks: any[] = [];

    // Transition to Synthesizing once stream starts
    let hasStartedStreaming = false;

    for await (const chunk of resultStream) {
      const responseChunk = chunk as GenerateContentResponse;
      
      if (!hasStartedStreaming) {
        onStateChange('SYNTHESIZING');
        hasStartedStreaming = true;
      }

      // Extract text
      if (responseChunk.text) {
        fullText += responseChunk.text;
        onChunk(fullText);
      }

      // Extract Grounding Metadata
      const chunks = responseChunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        groundingChunks = [...groundingChunks, ...chunks];
        onGrounding(groundingChunks);
      }
    }

    onStateChange('COMPLETE');
    return fullText;

  } catch (error) {
    console.error("Gemini API Error:", error);
    onStateChange('ERROR');
    throw error;
  }
};
