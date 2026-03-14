// src/components/MagicInput.jsx
import React, { useState } from 'react';
import { cleanupNotesAI } from '../services/aiService';

export default function MagicInput({ onSequenceReady }) {
  const [rawText, setRawText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleAIProcess = async () => {
    if (!rawText.trim()) return;
    setIsLoading(true);
    setErrorMsg("");
    
    try {
      const rawAiResponse = await cleanupNotesAI(rawText);
      console.log("AI Output received:", rawAiResponse);
      
      let parsedArray =[];

      try {
        // Step 1: Try to parse as perfect JSON
        let cleanString = rawAiResponse.replace(/```json/gi, '').replace(/```/g, '').trim();
        const arrayMatch = cleanString.match(/\[[\s\S]*\]/);
        
        if (!arrayMatch) throw new Error("No brackets found");
        parsedArray = JSON.parse(arrayMatch[0]);

      } catch (parseError) {
        console.warn("JSON Parse failed. Using Indestructible Regex Fallback...");
        
        // ==========================================
        // THE INDESTRUCTIBLE FALLBACK
        // This regex scans ANY text and rips out musical notes (e.g., C4, Eb, F#5)
        // ==========================================
        const noteRegex = /([a-gA-G][#b]?)(\d?)/g;
        const fallbackMatches = [...rawAiResponse.matchAll(noteRegex)];
        
        if (fallbackMatches.length > 0) {
          parsedArray = fallbackMatches.map(match => {
            let noteStr = match[1].charAt(0).toUpperCase() + match[1].slice(1);
            let octaveStr = match[2] || "4"; // If AI forgot the number, force it to 4
            return noteStr + octaveStr;
          });
        } else {
          throw new Error("Could not find any musical notes in the text.");
        }
      }

      // Step 3: Final Check
      if (!Array.isArray(parsedArray) || parsedArray.length === 0) {
        throw new Error("Resulting sequence was empty.");
      }

      const cleanNotesString = parsedArray.join(", ");
      onSequenceReady(parsedArray, cleanNotesString);

    } catch (error) {
      console.error("Magic Input Error:", error);
      setErrorMsg("Failed to process notes cleanly. Please type simple notes (e.g., C4 D4 E4).");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full bg-[var(--control-bg)] p-5 rounded-xl border border-[var(--control-border)] shadow-lg transition-all mb-4">
      <h3 className="text-lg font-bold text-[var(--sargam-color)] mb-2 flex items-center gap-2">
         ✨ AI Magic Rhythm Notation
      </h3>
      <p className="text-sm text-gray-400 mb-3">
        Type notes messily (e.g., <code className="text-[var(--key-char-color)] bg-black/30 px-1 rounded">Sa Re Ga</code> or <code className="text-[var(--key-char-color)] bg-black/30 px-1 rounded">c d# f</code>).
      </p>
      
      <textarea
        className="w-full p-3 rounded-md bg-[var(--bg-color)] text-[var(--text-color)] border border-[var(--control-border)] focus:outline-none focus:ring-2 focus:ring-[var(--sargam-color)] mb-3"
        rows="2"
        placeholder="Type your notes here..."
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
      />
      
      {errorMsg && <p className="text-[var(--error-color)] text-sm mb-3">{errorMsg}</p>}
      
      <button
        onClick={handleAIProcess}
        disabled={isLoading || !rawText.trim()}
        className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold py-2 rounded-md transition disabled:opacity-50 flex justify-center items-center gap-2"
      >
        {isLoading ? "Analyzing..." : "Process with AI"}
      </button>
    </div>
  );
}