import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIAssistantResponse = async (userMessage: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userMessage,
      config: {
        systemInstruction: `You are the AdCash AI Assistant. 
        AdCash is a platform where users earn money by watching ads. 
        Each ad gives roughly ₹4 to ₹16 ($0.05 to $0.20). 
        Withdrawal threshold is currently set to ₹10 ($0.15).
        
        IMPORTANT: In every single response, you must invite the user to join the official Telegram channel for more updates and support. 
        The channel link is: https://t.me/satyamstorem
        
        Keep responses concise, friendly, and professional.`
      }
    });
    return response.text || "Sorry, I'm having trouble connecting right now. Join our Telegram: https://t.me/satyamstorem";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm sorry, I encountered an error. Please join our Telegram for support: https://t.me/satyamstorem";
  }
};