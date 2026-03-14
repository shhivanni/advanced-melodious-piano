// src/services/audioEngine.js
import * as Tone from "tone";

let masterVolume;
export const instruments = {};
let currentInstrumentKey = "piano";
let isLoaded = false;

export const initAudio = async (onLoadUpdate) => {
  if (isLoaded) return;
  if (Tone.context.state !== "running") await Tone.start();

  masterVolume = new Tone.Volume(6).toDestination();

  const addInst = (name, inst) => { 
    if (inst) { instruments[name] = inst.connect(masterVolume); }
  };

  // 1. Synth
  addInst('synth', new Tone.PolySynth(Tone.Synth, { 
    oscillator: { type: 'fatsawtooth', count: 3, spread: 30 }, 
    envelope: { attack: 0.02, decay: 0.1, sustain: 0.6, release: 0.9 } 
  }));
  instruments.synth.volume.value = -8;
  
  // 2. Electric Piano
  addInst('epiano', new Tone.PolySynth(Tone.FMSynth, { 
    harmonicity: 3, modulationIndex: 10, oscillator: { type: "sine" }, 
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 1.0 } 
  }));
  instruments.epiano.volume.value = -6;
  
  // 3. Organ
  addInst('organ', new Tone.PolySynth(Tone.FMSynth, { 
    harmonicity: 4, modulationIndex: 20, oscillator: {type: "sine"}, 
    envelope: {attack: 0.01, decay: 0.1, sustain: 0.9, release: 0.2} 
  }));
  instruments.organ.volume.value = -9;
  
  // 4. Pluck (Fixed: Swapped to a plucky standard Synth to bypass NPM Monophonic bug)
  addInst('pluck', new Tone.PolySynth(Tone.Synth, { 
    oscillator: { type: "triangle" },
    envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.1 }
  }));
  instruments.pluck.volume.value = -4;
  
  // 5. Lead (Fixed: Swapped to standard Synth)
  addInst('lead', new Tone.PolySynth(Tone.Synth, { 
    oscillator: { type: "sawtooth" }, 
    envelope: { attack: 0.05, decay: 0.2, sustain: 0.6, release: 0.5 } 
  }));
  instruments.lead.volume.value = -8;
  
  // 6. Bells
  addInst('bells', new Tone.PolySynth(Tone.FMSynth, { 
    harmonicity: 8, modulationIndex: 2, oscillator : { type : "sine" } 
  }));
  instruments.bells.volume.value = -12;
  
  // 7. Drum (Fixed: Removed PolySynth wrapper, standard MembraneSynth works perfectly for single hits)
  addInst('drum', new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 6 }));
  instruments.drum.volume.value = -3;

  // 8. Piano Sampler
  const pianoInst = new Tone.Sampler({ 
      urls: { 'A0': 'A0.mp3', 'C1': 'C1.mp3', 'D#1': 'Ds1.mp3', 'F#1': 'Fs1.mp3', 'A1': 'A1.mp3', 'C2': 'C2.mp3', 'D#2': 'Ds2.mp3', 'F#2': 'Fs2.mp3', 'A2': 'A2.mp3', 'C3': 'C3.mp3', 'D#3': 'Ds3.mp3', 'F#3': 'Fs3.mp3', 'A3': 'A3.mp3', 'C4': 'C4.mp3', 'D#4': 'Ds4.mp3', 'F#4': 'Fs4.mp3', 'A4': 'A4.mp3', 'C5': 'C5.mp3', 'D#5': 'Ds5.mp3', 'F#5': 'Fs5.mp3', 'A5': 'A5.mp3', 'C6': 'C6.mp3', 'D#6': 'Ds6.mp3', 'F#6': 'Fs6.mp3', 'A6': 'A6.mp3', 'C7': 'C7.mp3', 'D#7': 'Ds7.mp3', 'F#7': 'Fs7.mp3', 'A7': 'A7.mp3', 'C8': 'C8.mp3' }, 
      baseUrl: "https://tonejs.github.io/audio/salamander/", 
      release: 1, 
      onload: () => { if(onLoadUpdate) onLoadUpdate(false); } 
  });
  addInst('piano', pianoInst);

  isLoaded = true;
};

export const setInstrument = (name) => { currentInstrumentKey = name; };
export const setVolume = (db) => { if(masterVolume) masterVolume.volume.value = db; };

export const playNote = (note) => {
  if (!isLoaded || !instruments[currentInstrumentKey]) return;
  const noteToPlay = (currentInstrumentKey === 'drum') ? 'C3' : note;
  try { instruments[currentInstrumentKey].triggerAttack(noteToPlay, Tone.now()); } catch (e) {}
};

export const stopNote = (note) => {
  if (!isLoaded || !instruments[currentInstrumentKey]) return;
  const noteToRelease = (currentInstrumentKey === 'drum') ? 'C3' : note;
  try { instruments[currentInstrumentKey].triggerRelease(noteToRelease, Tone.now() + 0.05); } catch (e) {}
};