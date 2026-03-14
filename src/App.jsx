// src/App.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { initAudio, playNote, stopNote, setInstrument, setVolume } from './services/audioEngine';
import { authenticateSilently } from './services/firebaseSetup';
import MagicInput from './components/MagicInput';
import Piano from './components/Piano';

const whiteKeyChars = "asdfghjkl;'".split('');
const blackKeyChars = "wetyuop[]\\".split('');

export default function App() {
  const [theme, setTheme] = useState('dark');
  const[isLoading, setIsLoading] = useState(true);
  
  // Controls state
  const [instrument, setInst] = useState('piano');
  const [volume, setVol] = useState(6);
  
  // Mapping State
  const [mappingOffset, setMappingOffset] = useState(0);
  const [activeNotes, setActiveNotes] = useState({}); // { 'C4': 'keyboard' | 'mouse' }
  
  // Magic Mode State
  const [isMagicMode, setIsMagicMode] = useState(false);
  const[magicSequence, setMagicSequence] = useState([]);
  const [magicString, setMagicString] = useState("");
  const [magicPointer, setMagicPointer] = useState(0);

  useEffect(() => {
    authenticateSilently();
    initAudio((loading) => setIsLoading(loading));
  },[]);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if(newTheme === 'light') document.documentElement.classList.add('light');
    else document.documentElement.classList.remove('light');
  };

  // Compute Mapping exactly like your original script
  const { keyMap, noteToKeyMap, aKeyNote } = useMemo(() => {
    const kMap = {}; const nToKMap = {};
    const baseMidi = 60 + mappingOffset; // 60 is C4

    // Helper to find note by midi
    const getNoteByMidi = (m) => {
        const notes =['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const oct = Math.floor(m/12) - 1; return `${notes[m%12]}${oct}`;
    };

    let wMidi = baseMidi;
    for (let char of whiteKeyChars) {
      while(getNoteByMidi(wMidi).includes('#')) wMidi++;
      const note = getNoteByMidi(wMidi);
      kMap[char] = note; nToKMap[note] = char;
      wMidi++;
    }

    let bMidi = baseMidi + 1;
    for (let char of blackKeyChars) {
      while(!getNoteByMidi(bMidi).includes('#')) bMidi++;
      const note = getNoteByMidi(bMidi);
      kMap[char] = note; nToKMap[note] = char;
      bMidi++;
    }

    return { keyMap: kMap, noteToKeyMap: nToKMap, aKeyNote: getNoteByMidi(baseMidi) };
  }, [mappingOffset]);

  const handleNoteDown = useCallback((note, source = 'keyboard') => {
    playNote(note);
    setActiveNotes(prev => ({ ...prev, [note]: source }));
  },[]);

  const handleNoteUp = useCallback((note) => {
    stopNote(note);
    setActiveNotes(prev => {
      const next = { ...prev };
      delete next[note];
      return next;
    });
  },[]);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = async (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA', 'RANGE'].includes(document.activeElement.tagName)) return;
      
      if (e.key === 'ArrowLeft') { e.preventDefault(); setMappingOffset(p => p - 7); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); setMappingOffset(p => p + 7); return; }

      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;

      await initAudio(); // Start context

      if (isMagicMode && magicSequence.length > 0) {
        // ANY key press in magic mode triggers the sequence
        const currentNote = magicSequence[magicPointer];
        handleNoteDown(currentNote, 'keyboard');
      } else {
        // Manual Map
        const noteToPlay = keyMap[e.key.toLowerCase()];
        if (noteToPlay && !activeNotes[noteToPlay]) handleNoteDown(noteToPlay, 'keyboard');
      }
    };

    const handleKeyUp = (e) => {
      if (isMagicMode && magicSequence.length > 0) {
         const currentNote = magicSequence[magicPointer];
         handleNoteUp(currentNote);
         setMagicPointer(p => (p + 1) % magicSequence.length);
      } else {
        const noteToStop = keyMap[e.key.toLowerCase()];
        if (noteToStop) handleNoteUp(noteToStop);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => { window.removeEventListener('keydown', handleKeyDown); window.removeEventListener('keyup', handleKeyUp); };
  },[keyMap, activeNotes, isMagicMode, magicSequence, magicPointer, handleNoteDown, handleNoteUp]);

  return (
    <div className="flex flex-col items-center p-5 w-full">
      <header className="text-center mb-6">
        <h1 className="font-light text-4xl tracking-wide mb-2">Advanced Melodious Dark Piano V3</h1>
        {/* <h1 className="font-light text-2xl text-[var(--sargam-color)]">- By Ram Bapat -</h1> */}
      </header>

      {/* Control Strip Exact Replica */}
      <div className="controls bg-[var(--control-bg)] p-4 rounded-lg border border-[var(--control-border)] mb-8 flex flex-wrap justify-center items-center gap-6 shadow-md w-11/12 max-w-4xl">
        <div className="flex items-center gap-2">
          <label className="font-bold">Sound:</label>
          <select 
            className="p-2 border border-[var(--control-border)] rounded bg-[var(--bg-color)] text-[var(--text-color)] outline-none focus:ring-2 focus:ring-[var(--sargam-color)]"
            value={instrument} 
            onChange={(e) => { setInst(e.target.value); setInstrument(e.target.value); initAudio(); }}
          >
             <option value="piano">Piano</option>
             <option value="synth">Warm Synth</option>
             <option value="epiano">Electric Piano</option>
             <option value="organ">Organ</option>
             <option value="pluck">Plucked String</option>
             <option value="lead">Synth Lead</option>
             <option value="bells">Glockenspiel Bells</option>
             <option value="drum">Drum Hit</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="font-bold">Volume:</label>
          <input 
            type="range" min="-30" max="12" step="1" value={volume} 
            onChange={(e) => { setVol(e.target.value); setVolume(e.target.value); }}
            className="cursor-pointer"
          />
          <span className="text-sm text-gray-400 min-w-[40px] text-right">{volume >= 0 ? '+' : ''}{volume} dB</span>
        </div>

        {isLoading && <span className="text-[var(--sargam-color)] italic">Loading Samples...</span>}

        <div className="text-sm text-gray-300 bg-black/20 px-3 py-1 rounded whitespace-nowrap">
          Map: <code className="font-bold text-[var(--key-char-color)]">a</code> = {aKeyNote}
        </div>

        {/* New Controls for V2: Theme & Mode */}
        <div className="flex items-center gap-4 ml-auto border-l pl-4 border-gray-500">
          <button onClick={toggleTheme} className="p-2 bg-black/20 rounded hover:bg-black/40 transition">
             {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <label className="flex items-center gap-2 cursor-pointer font-bold text-purple-400">
            <input type="checkbox" checked={isMagicMode} onChange={(e) => { setIsMagicMode(e.target.checked); setMagicPointer(0); }} className="w-4 h-4 accent-purple-500"/>
            Magic Mode
          </label>
        </div>
      </div>

      {isMagicMode && (
        <div className="w-full max-w-4xl mb-6">
          <MagicInput onSequenceReady={(seq, str) => { setMagicSequence(seq); setMagicString(str); setMagicPointer(0); }} />
          {magicSequence.length > 0 && (
             <div className="text-center mt-2 p-2 bg-purple-900/30 border border-purple-500 rounded text-purple-300">
                <p>Sequence Ready! Mash ANY key to play rhythmically.</p>
                <p className="font-mono text-xs opacity-70 mt-1">{magicString}</p>
             </div>
          )}
        </div>
      )}

      {/* The Exact Visual Piano */}
      <Piano activeNotes={activeNotes} noteToKeyMap={noteToKeyMap} onNoteDown={handleNoteDown} onNoteUp={handleNoteUp} />

      <footer className="mt-8 text-sm text-gray-400 text-center leading-relaxed max-w-2xl">
        <p>Click/Tap keys or use your computer keyboard. Sound sustains while held.</p>
        <p>Use <strong className="text-[var(--sargam-color)]">Left/Right Arrows</strong> to shift keyboard mapping (by 7 semitones).</p>
        <p>Keyboard: Middle Row (<code className="bg-[var(--control-bg)] px-1 rounded text-[var(--key-char-color)]">A S D F...</code>) = White Keys, Top Row (<code className="bg-[var(--control-bg)] px-1 rounded text-[var(--key-char-color)]">W E T Y...</code>) = Black Keys</p>
      </footer>
    </div>
  );
}