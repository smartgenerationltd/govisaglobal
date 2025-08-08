import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { VisaInfo, Source } from '../types';

const getPrompt = (nationality: string, destination: string, purpose: string) => `
    You are an expert visa information assistant. Your primary function is to provide accurate, up-to-date visa information by leveraging real-time web search results.

    For a citizen of ${nationality} planning to travel to ${destination} for the purpose of "${purpose}", generate a complete visa information package.

    Your response MUST be a single, valid JSON object and nothing else. Do not include any explanatory text, markdown formatting like \`\`\`json, or any characters outside of the JSON object.

    The JSON object must contain the following fields:
    - "nationality": The user's nationality (e.g., "${nationality}").
    - "destination": The user's destination country (e.g., "${destination}").
    - "visaExemption": A string detailing visa-free travel conditions (e.g., "Visa-free for up to 90 days"). If a visa is required, this must be null.
    - "eVisaAvailable": A boolean. True if an e-visa is an option.
    - "eVisaDetails": A string with e-visa process details and an application link if available. Null if not applicable.
    - "visaOnArrivalAvailable": A boolean. True if visa on arrival is an option.
    - "visaOnArrivalDetails": A string with visa on arrival process details and conditions. Null if not applicable.
    - "visaType": A string with the name of the most common visa for the purpose. (e.g., "Schengen Tourist (Type C)"). Use "N/A" if visa-free.
    - "processingTime": A string for the estimated processing time (e.g., "15-30 days"). Use "N/A" if visa-free.
    - "cost": A string for the estimated cost (e.g., "€80 EUR"). Use "N/A" if visa-free.
    - "visaValidity": A string for the typical visa validity (e.g., "90 days within a 180-day period"). Use "N/A" if visa-free.
    - "allowedEntries": A string for the number of entries (e.g., "Single", "Multiple"). Use "N/A" if visa-free.
    - "requirements": An array of strings, listing all required documents. An empty array if no visa is needed.
    - "embassyDetails": An object with "name", "address", "phone", "email", "website". All fields should be strings. Use "N/A" where information is not available.
    - "applicationTips": An array of strings with 3-5 helpful tips.
    - "faqs": An array of objects, each with a "question" and "answer" string, for 3-5 common questions.

    Base all information on the search results provided. If specific information isn't available, use "N/A" or an appropriate empty value (null, empty array).
  `;


// This is an async handler for a serverless function environment.
export default async function (req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ message: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { nationality, destination, purpose } = await req.json();

    if (!nationality || !destination || !purpose) {
      return new Response(JSON.stringify({ message: 'Missing required fields: nationality, destination, purpose' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = getPrompt(nationality, destination, purpose);

    const result: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
      },
    });

    let visaInfo: VisaInfo;
    let text = result.text.trim();
    
    // The model might wrap the JSON in markdown, so we extract it.
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (jsonMatch && jsonMatch[1]) {
        text = jsonMatch[1];
    }
    
    try {
      visaInfo = JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse JSON from model response:", text);
      throw new Error("The AI model returned an invalid data format. Please try again.");
    }

    // Extract grounding sources
    const groundingMetadata = result.candidates?.[0]?.groundingMetadata;
    const sources: Source[] = groundingMetadata?.groundingChunks
        ?.map((chunk: any) => chunk.web)
        .filter((web: any) => web && web.uri && web.title)
        .map((web: any) => ({ uri: web.uri, title: web.title }))
        // Remove duplicates
        .filter((source: Source, index: number, self: Source[]) =>
            index === self.findIndex((s) => s.uri === source.uri)
        ) || [];

    const responsePayload = { ...visaInfo, sources };

    return new Response(JSON.stringify(responsePayload), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error("Error in visa-info API:", error);
    const errorMessage = error.message || 'An unknown error occurred.';
    return new Response(JSON.stringify({ message: `An error occurred while fetching visa information from the AI model. ${errorMessage}` }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
