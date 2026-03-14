// src/services/aiService.js
import { getAuth } from "firebase/auth";

const API_URL = "https://masteraiproxy-whrhzzz3ca-el.a.run.app";

export const generateAIResponse = async ({ model, messages, temperature = 0.1, stream = false }) => {
  const auth = getAuth();
  if (!auth.currentUser) throw new Error("User must be logged in to use AI.");
  
  const token = await auth.currentUser.getIdToken();

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ model, messages, temperature, stream })
  });

  if (!response.ok) {
    throw new Error(`AI Request Failed: ${response.statusText}`);
  }

  const text = await response.text();

  try {
    // Try standard JSON first
    const data = JSON.parse(text);
    return data.choices?.[0]?.message?.content || data.content || data.reasoning || "";
  } catch (err) {
    // If it's a stream, parse it piece by piece
    let fullContent = "";
    const lines = text.split("\n");
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("data:") && !trimmed.includes("[DONE]")) {
        try {
          // Safely extract the JSON part of the chunk
          const jsonStart = trimmed.indexOf('{');
          if (jsonStart !== -1) {
            const jsonStr = trimmed.slice(jsonStart);
            const chunk = JSON.parse(jsonStr);
            
            // This handles BOTH Standard OpenAI and YOUR Custom Proxy format
            const content = chunk.choices?.[0]?.delta?.content || 
                            chunk.choices?.[0]?.message?.content || 
                            chunk.content || 
                            chunk.reasoning || 
                            "";
            fullContent += content;
          }
        } catch (e) {
          // Silently ignore broken chunks
        }
      }
    }
    
    // IF EVERYTHING FAILS, return the raw text instead of crashing!
    return fullContent || text;
  }
};

export const cleanupNotesAI = async (rawNotes) => {
  // Agent 1: Thinker
  const prompt1 = `
    Convert this musical input into standard scientific pitch notation.
    If an octave is missing, default to octave 4.
    Input: "${rawNotes}"
    Output ONLY a plain comma-separated list of notes like: C4, D#4, E4.
  `;

  const translationResult = await generateAIResponse({
    model: "openai/gpt-oss-120b",
    messages:[
      { role: "system", content: "You are a music transcriber. Output ONLY notes." },
      { role: "user", content: prompt1 }
    ],
    temperature: 0.1
  });

  // Agent 2: Strict JSON Formatter
  const prompt2 = `
    Take this text: "${translationResult}"
    Format it as a strict JSON array of strings.
    It MUST start exactly with [ and end exactly with ].
    Example: ["C4", "D4"]
  `;

  const jsonResult = await generateAIResponse({
    model: "openai/gpt-oss-20b",
    messages:[
      { role: "system", content: "You are a JSON generator. You only speak in brackets []." },
      { role: "user", content: prompt2 }
    ],
    temperature: 0.0
  });

  return jsonResult;
};