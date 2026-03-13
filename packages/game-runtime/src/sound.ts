export type SoundScheduler = {
  playPhase: (phase: 'windup' | 'release' | 'impact') => void;
};

export function createSoundScheduler(): SoundScheduler {
  let audioContext: AudioContext | null = null;

  const ensureContext = () => {
    if (typeof window === 'undefined' || typeof AudioContext === 'undefined') {
      return null;
    }

    if (!audioContext) {
      audioContext = new AudioContext();
    }

    if (audioContext.state === 'suspended') {
      void audioContext.resume();
    }

    return audioContext;
  };

  const playTone = (frequency: number, durationMs: number, type: OscillatorType, gainValue: number) => {
    const context = ensureContext();

    if (!context) {
      return;
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start(now);
    oscillator.stop(now + durationMs / 1000);
  };

  return {
    playPhase(phase) {
      switch (phase) {
        case 'windup':
          playTone(196, 170, 'triangle', 0.028);
          return;
        case 'release':
          playTone(392, 110, 'sawtooth', 0.018);
          return;
        case 'impact':
          playTone(128, 240, 'square', 0.032);
      }
    },
  };
}
