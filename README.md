# 🎹 Advanced Melodious Dark Piano 

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Firebase](https://img.shields.io/badge/firebase-%23039BE5.svg?style=for-the-badge&logo=firebase)
![Tone.js](https://img.shields.io/badge/Tone.js-black?style=for-the-badge)

> A highly interactive, beautiful, and intelligent browser-based piano. Features studio-quality synths, Indian Classical (Sargam) notation, and an AI-powered **"Magic Mode"** that turns anyone into a maestro.


---

## ✨ Key Features

*   🎵 **Studio-Quality Instruments**: Choose from Piano, Warm Synth, Electric Piano, Organ, Plucked String, Synth Lead, Glockenspiel Bells, and Drum Hits. Powered by `Tone.js`.
*   🌗 **Gorgeous UI & Themes**: Meticulously crafted CSS with 3D key pressing effects, glowing active states, and a seamless Dark/Light mode toggle.
*   🎹 **Bilingual Notations**: Keys display both standard Scientific Pitch Notation (C4, D4) and Indian Classical Sargam (Sa, Re, Ga).
*   ⌨️ **Dynamic Key Mapping**: Play using your mouse or computer keyboard. Shift the keyboard mapping by 7 semitones dynamically using the `Left` and `Right` arrow keys.

### 🪄 The Flagship Feature: AI Magic Mode
Want to play a complex song but don't have the finger coordination? 
1. Enter **Magic Mode**.
2. Type in your notes as messily as you want (e.g., `Sa Re Ga` or `c d# f`).
3. Our **2-Agent AI Architecture** translates your text into perfect scientific pitch notation.
4. **Mash ANY key on your keyboard rhythmically** to play the translated song perfectly in time!

---

## 🧠 Technical Architecture

### Indestructible AI Note Parsing
To ensure maximum reliability against LLM hallucinations, this app utilizes a robust, multi-layered AI pipeline:
1. **Agent 1 (The Thinker - 120B Model):** Interprets messy human input, understands octave defaults, and translates Indian Classical/Plain text into Standard Notation.
2. **Agent 2 (The Formatter - 20B Model):** Strictly enforces JSON array formatting.
3. **The Indestructible Regex Fallback:** If the AI proxy forces a server-sent stream or hallucinates markdown formatting, a custom JavaScript Regex engine intercepts the response, extracts the musical notes, and feeds them securely to the Tone.js audio engine. **Zero crashes, guaranteed.**

---

## 🚀 Getting Started

### Prerequisites
*   Node.js installed on your machine.
*   A Firebase project with **Anonymous Authentication** enabled.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/advanced-melodious-piano.git
   cd advanced-melodious-piano
   ```

2. **Install dependencies:**
   *(Note: Tone.js v14.8.49 is strictly used to maintain legacy synth polyphony compatibility).*
   ```bash
   npm install
   ```

3. **Configure Firebase:**
   Open `src/services/firebaseSetup.js` and replace the placeholder config with your actual Firebase Project credentials:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     // ...
   };
   ```

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to the `localhost` URL provided by Vite!

---

## 🎮 How to Play

### Manual Mode
*   **White Keys:** Middle keyboard row (`A`, `S`, `D`, `F`, `G`, `H`, `J`, `K`, `L`, `;`, `'`)
*   **Black Keys:** Top keyboard row (`W`, `E`, `T`, `Y`, `U`, `O`, `P`, `[`, `]`, `\`)
*   **Shift Range:** Use the `Arrow Left` and `Arrow Right` keys to instantly shift the keyboard map by 7 semitones.

### Magic Mode
1. Click the **Magic Mode** checkbox in the control bar.
2. In the text area, type a song (e.g., `C4 D4 E4 F4 G4`).
3. Click **Process with AI**.
4. Once loaded, tap *any* key on your keyboard to advance through the notes rhythmically.

---

## 🛠️ Tech Stack

*   **Frontend Framework:** React (via Vite)
*   **Styling:** Tailwind CSS + Vanilla CSS (for complex 3D key gradients)
*   **Audio Engine:** Tone.js (v14.8.49)
*   **Authentication & AI Gateway:** Firebase Auth & Custom Cloud Functions Proxy
*   **AI Models:** `openai/gpt-oss-120b` & `openai/gpt-oss-20b`

---

