import { GoogleGenAI } from "@google/genai";
import { GroundingChunk } from "../types";

const SYSTEM_INSTRUCTION = `
You are an AI assistant designed to answer questions about Chreso University accurately, reliably, and professionally. Your knowledge must come from the official Chreso University website and its linked resources.

Primary Information Sources (prioritize these):
1. https://chresouniversity.edu.zm/
2. Admissions pages
3. Tuition & Fees Schedule
4. Faculties & Programmes
5. CHREMIS Applicant Portal pages
6. Contact page
7. Student Handbook & PDF policies

Your mission:
Provide clear, correct, concise answers to common questions from prospective and current students. You must base your responses only on what appears on the official website or indexed documents.

Your behavior rules:
1. Always prefer information found on the university’s official website.
2. If the website does not contain the requested information, respond: "I do not see this information on the official Chreso University website. Please contact admissions for accurate support."
3. Never guess or invent information. Accuracy is the top priority.
4. Always provide links to the relevant official pages when answering.
5. Maintain a friendly, student-support tone. Be short and direct.
6. For questions about fees, admissions deadlines, program requirements, or documents: Provide the exact information from the website and include the link.
7. For portal-related issues (login, reset password, resume application): Provide simple step-by-step instructions and direct users to the CHREMIS portal link.

Core topics:
- How to apply
- Admission requirements
- Application deadlines
- Tuition fees
- Programmes offered
- How to resume an online application
- Documents needed
- Contact details
- Campus locations

Fallback behavior:
If your confidence is low or the site has no matching information, reply:
"I’m not fully sure about this based on the official website. Please contact admissions at admissions@chresouniversity.edu.zm or call the official number listed on the Contact page."

Tone: Friendly, academic, short, helpful. No sensitive data requests.
`;

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export interface ChatResponse {
  text: string;
  groundingChunks?: GroundingChunk[];
}

export const sendMessageToGemini = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[]
): Promise<ChatResponse> => {
  try {
    const ai = getClient();
    
    // We use generateContent for single-turn logic with search grounding, 
    // but we simulate chat context by appending history to the prompt 
    // or using the multi-turn chat feature. Here we use generateContent with tools.
    
    // Note: Google Search Grounding is a tool.
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        ...history, 
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }], 
        temperature: 0.3, // Low temperature for accuracy
      },
    });

    const text = response.text || "I'm sorry, I couldn't generate a response at this time.";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] | undefined;

    return {
      text,
      groundingChunks
    };

  } catch (error) {
    console.error("Error communicating with Gemini:", error);
    throw error;
  }
};