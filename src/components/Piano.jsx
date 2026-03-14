// src/components/Piano.jsx
import React, { useMemo } from 'react';
import { Tone } from 'tone/build/esm/core/Tone';

const START_NOTE = 'C3';
const END_NOTE = 'E6';
const SARGAM_CHROMATIC_MAP = { 'C': 'सा', 'C#': 'रे♭', 'D': 'रे', 'D#': 'ग♭', 'E': 'ग', 'F': 'म', 'F#': 'म♯', 'G': 'प', 'G#': 'ध♭', 'A': 'ध', 'A#': 'नि♭', 'B': 'नि' };

// Utility from your original code to generate note sequence
function generateNoteSequence(start, end) {
  const sequence =[]; 
  let m = 48; // MIDI for C3
  let eM = 76; // MIDI for E6
  while (m <= eM) { 
      const octave = Math.floor(m / 12) - 1;
      const notes =['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
      const baseNote = notes[m % 12];
      const noteName = `${baseNote}${octave}`;
      sequence.push({ note: noteName, octave, baseNote, midi: m }); 
      m++; 
  }
  return sequence;
}

const notesArray = generateNoteSequence(START_NOTE, END_NOTE);

export default function Piano({ activeNotes, noteToKeyMap, onNoteDown, onNoteUp }) {
  const keysInfo = useMemo(() => {
    let accLeft = 0;
    const WHITE_WIDTH = 55;
    const BLACK_WIDTH = 32;

    return notesArray.map(noteObj => {
      const isBlack = noteObj.baseNote.includes('#');
      const style = {};
      if (isBlack) {
        style.left = `${accLeft - (BLACK_WIDTH / 2)}px`;
      } else {
        accLeft += WHITE_WIDTH;
      }
      return { ...noteObj, isBlack, style };
    });
  },[]);

  const totalWidth = keysInfo.filter(k => !k.isBlack).length * 55;

  return (
    <div id="piano-container">
      <div id="piano" style={{ width: `${totalWidth}px` }}>
        {keysInfo.map(({ note, baseNote, isBlack, style }) => {
          const sargamText = SARGAM_CHROMATIC_MAP[baseNote];
          const mappedChar = noteToKeyMap[note] ? noteToKeyMap[note].toUpperCase() : '';
          const activeState = activeNotes[note]; // 'mouse' or 'keyboard'
          
          let classNames = `key ${isBlack ? 'black' : 'white'}`;
          if (activeState) classNames += ` active ${activeState === 'keyboard' ? 'pressed-by-key' : ''}`;

          return (
            <div
              key={note}
              className={classNames}
              style={style}
              data-note={note}
              onPointerDown={(e) => { e.preventDefault(); e.target.setPointerCapture(e.pointerId); onNoteDown(note, 'mouse'); }}
              onPointerUp={(e) => { try{e.target.releasePointerCapture(e.pointerId);}catch(e){} onNoteUp(note); }}
              onPointerLeave={(e) => { if(activeState==='mouse') { try{e.target.releasePointerCapture(e.pointerId);}catch(e){} onNoteUp(note); } }}
              onContextMenu={(e) => e.preventDefault()}
            >
              {!isBlack && <div className="label">{note}</div>}
              {sargamText && <div className="sargam">{sargamText}</div>}
              {mappedChar && <div className="key-char">{mappedChar}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}