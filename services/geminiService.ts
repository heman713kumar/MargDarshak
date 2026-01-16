import { GoogleGenAI, ChatSession, Content, GenerativeModel } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { Message, PathwayData } from "../types";

let client: GoogleGenAI | null = null;
let chatSession: ChatSession | null = null;

export const initializeGemini = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables");
    return;
  }
  client = new GoogleGenAI({ apiKey });
};

export const startChat = async (userRole: string, userName: string): Promise<string> => {
  if (!client) initializeGemini();
  if (!client) throw new Error("Failed to initialize Gemini Client");

  const model = client.models.getGenerativeModel({
    model: "gemini-3-flash-preview",
    systemInstruction: SYSTEM_INSTRUCTION,
    generationConfig: {
      temperature: 0.7, // Balance between creative and focused
      maxOutputTokens: 2000,
    }
  }) as any; // Type casting to bypass strict type check for now if using older types

  // Using the correct `ai.chats.create` pattern
  chatSession = client.chats.create({
    model: "gemini-3-flash-preview",
    config: {
        systemInstruction: SYSTEM_INSTRUCTION,
    }
  });

  // Initial seeding to set context
  const initialPrompt = `Hello, I am a ${userRole} named ${userName}. Please introduce yourself and start the assessment.`;
  
  try {
    const response = await chatSession.sendMessage({ message: initialPrompt });
    return response.text || "Hello! I am Margdarshak. How can I help you today?";
  } catch (error) {
    console.error("Error starting chat:", error);
    return "I'm having trouble connecting right now. Please check your connection.";
  }
};

export const sendMessageToGemini = async (text: string): Promise<{ text: string; pathway?: PathwayData }> => {
  if (!chatSession) throw new Error("Chat session not initialized");

  try {
    const response = await chatSession.sendMessage({ message: text });
    const rawText = response.text || "";

    // Extract JSON pathway if present
    const jsonMatch = rawText.match(/```json:pathway([\s\S]*?)```/);
    let pathwayData: PathwayData | undefined;
    let cleanText = rawText;

    if (jsonMatch && jsonMatch[1]) {
      try {
        pathwayData = JSON.parse(jsonMatch[1].trim());
        // Remove the JSON block from the displayed text to avoid clutter
        cleanText = rawText.replace(jsonMatch[0], "").trim();
      } catch (e) {
        console.warn("Failed to parse pathway JSON", e);
      }
    }

    return { text: cleanText, pathway: pathwayData };
  } catch (error) {
    console.error("Error sending message:", error);
    return { text: "I encountered an error processing your request. Please try again." };
  }
};