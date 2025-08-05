import { create } from "zustand";

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  playerEngineSound: HTMLAudioElement | null;
  enemyEngineSounds: Map<number, HTMLAudioElement>;
  isMuted: boolean;
  
  // Setter functions
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setHitSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  setPlayerEngineSound: (sound: HTMLAudioElement) => void;
  
  // Control functions
  toggleMute: () => void;
  playHit: () => void;
  playSuccess: () => void;
  updatePlayerEngineSound: (speed: number) => void;
  updateEnemyEngineSound: (enemyId: number, volume: number, pitch: number) => void;
  removeEnemyEngineSound: (enemyId: number) => void;
  createEnemyEngineSound: (enemyId: number) => void;
}

// Create a global audio context for better performance
let globalAudioContext: AudioContext | null = null;
const getAudioContext = () => {
  if (!globalAudioContext) {
    globalAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    // Resume context if it's suspended (Chrome autoplay policy)
    if (globalAudioContext.state === 'suspended') {
      globalAudioContext.resume();
    }
  }
  return globalAudioContext;
};

// Function to create realistic engine sound using Web Audio API
const createEngineSound = (baseFreq: number = 120, volume: number = 0.2): HTMLAudioElement => {
  const audioContext = getAudioContext();
  const masterGain = audioContext.createGain();
  
  // Create multiple oscillators for a rich engine sound
  const oscillators: OscillatorNode[] = [];
  const gains: GainNode[] = [];
  
  // Base engine rumble (low frequency)
  const baseOsc = audioContext.createOscillator();
  const baseGain = audioContext.createGain();
  baseOsc.frequency.setValueAtTime(baseFreq, audioContext.currentTime);
  baseOsc.type = 'sawtooth';
  baseGain.gain.setValueAtTime(volume * 0.6, audioContext.currentTime);
  baseOsc.connect(baseGain);
  baseGain.connect(masterGain);
  oscillators.push(baseOsc);
  gains.push(baseGain);
  
  // Engine harmonics (mid frequency)
  const harmOsc = audioContext.createOscillator();
  const harmGain = audioContext.createGain();
  harmOsc.frequency.setValueAtTime(baseFreq * 2.5, audioContext.currentTime);
  harmOsc.type = 'square';
  harmGain.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
  harmOsc.connect(harmGain);
  harmGain.connect(masterGain);
  oscillators.push(harmOsc);
  gains.push(harmGain);
  
  // High frequency engine whine
  const whineOsc = audioContext.createOscillator();
  const whineGain = audioContext.createGain();
  whineOsc.frequency.setValueAtTime(baseFreq * 5, audioContext.currentTime);
  whineOsc.type = 'triangle';
  whineGain.gain.setValueAtTime(volume * 0.1, audioContext.currentTime);
  whineOsc.connect(whineGain);
  whineGain.connect(masterGain);
  oscillators.push(whineOsc);
  gains.push(whineGain);
  
  masterGain.connect(audioContext.destination);
  
  let isPlaying = false;
  
  // Create a realistic HTMLAudioElement-like object
  const engineSound = {
    play: () => {
      if (!isPlaying) {
        oscillators.forEach(osc => {
          try {
            osc.start();
          } catch (e) {
            // Oscillator already started
          }
        });
        isPlaying = true;
      }
      return Promise.resolve();
    },
    pause: () => {
      if (isPlaying) {
        oscillators.forEach(osc => {
          try {
            osc.stop();
          } catch (e) {
            // Already stopped
          }
        });
        isPlaying = false;
      }
    },
    get volume() {
      return masterGain.gain.value;
    },
    set volume(val: number) {
      masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, val)), audioContext.currentTime);
    },
    get playbackRate() {
      return oscillators[0].frequency.value / baseFreq;
    },
    set playbackRate(rate: number) {
      const clampedRate = Math.max(0.5, Math.min(3.0, rate));
      oscillators[0].frequency.setValueAtTime(baseFreq * clampedRate, audioContext.currentTime);
      oscillators[1].frequency.setValueAtTime(baseFreq * 2.5 * clampedRate, audioContext.currentTime);
      oscillators[2].frequency.setValueAtTime(baseFreq * 5 * clampedRate, audioContext.currentTime);
    },
    loop: true,
    currentTime: 0
  } as HTMLAudioElement;
  
  return engineSound;
};

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSound: null,
  successSound: null,
  playerEngineSound: null,
  enemyEngineSounds: new Map(),
  isMuted: true, // Start muted by default
  
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setHitSound: (sound) => set({ hitSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  setPlayerEngineSound: (sound) => set({ playerEngineSound: sound }),
  
  toggleMute: () => {
    const { isMuted, playerEngineSound } = get();
    const newMutedState = !isMuted;
    
    set({ isMuted: newMutedState });
    
    // Control player engine sound based on mute state
    if (playerEngineSound) {
      if (newMutedState) {
        playerEngineSound.pause();
      } else {
        playerEngineSound.play().catch(() => {});
      }
    }
    
    console.log(`Sound ${newMutedState ? 'muted' : 'unmuted'}`);
  },
  
  updatePlayerEngineSound: (speed: number) => {
    const { playerEngineSound, isMuted } = get();
    if (!playerEngineSound || isMuted) return;
    
    // Adjust volume and pitch based on speed
    const normalizedSpeed = Math.min(speed / 250, 1); // Max speed assumed to be 250
    playerEngineSound.volume = Math.max(0.1, 0.2 + normalizedSpeed * 0.3);
    (playerEngineSound as any).playbackRate = 0.8 + normalizedSpeed * 0.7;
  },
  
  createEnemyEngineSound: (enemyId: number) => {
    const { enemyEngineSounds, isMuted } = get();
    if (enemyEngineSounds.has(enemyId) || isMuted) return;
    
    const engineSound = createEngineSound(120 + Math.random() * 60, 0.15);
    engineSound.loop = true;
    enemyEngineSounds.set(enemyId, engineSound);
    
    engineSound.play().catch(() => {});
    set({ enemyEngineSounds: new Map(enemyEngineSounds) });
  },
  
  updateEnemyEngineSound: (enemyId: number, volume: number, pitch: number) => {
    const { enemyEngineSounds, isMuted } = get();
    const engineSound = enemyEngineSounds.get(enemyId);
    if (!engineSound || isMuted) return;
    
    engineSound.volume = Math.max(0, Math.min(volume, 0.4));
    (engineSound as any).playbackRate = Math.max(0.5, Math.min(pitch, 2.0));
  },
  
  removeEnemyEngineSound: (enemyId: number) => {
    const { enemyEngineSounds } = get();
    const engineSound = enemyEngineSounds.get(enemyId);
    if (engineSound) {
      engineSound.pause();
      enemyEngineSounds.delete(enemyId);
      set({ enemyEngineSounds: new Map(enemyEngineSounds) });
    }
  },
  
  playHit: () => {
    const { hitSound, isMuted } = get();
    if (hitSound && !isMuted) {
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.3;
      soundClone.play().catch(error => {
        console.log("Hit sound play prevented:", error);
      });
    } else if (isMuted) {
      console.log("Hit sound skipped (muted)");
    }
  },
  
  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (successSound && !isMuted) {
      successSound.currentTime = 0;
      successSound.play().catch(error => {
        console.log("Success sound play prevented:", error);
      });
    } else if (isMuted) {
      console.log("Success sound skipped (muted)");
    }
  }
}));
