/**
 * Repeating audible emergency alarm using the browser Web Audio API.
 * Plays a short two-tone beep pattern every 1.4 seconds until stopped.
 */
let audioCtx = null;
let alarmTimer = null;

function playBeepPair() {
  try {
    if (!audioCtx) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const now = audioCtx.currentTime;
    const tones = [
      { start: now, freq: 880, duration: 0.16 },
      { start: now + 0.22, freq: 660, duration: 0.16 },
    ];

    for (const tone of tones) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(tone.freq, tone.start);
      gain.gain.setValueAtTime(0.001, tone.start);
      gain.gain.exponentialRampToValueAtTime(0.22, tone.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, tone.start + tone.duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(tone.start);
      osc.stop(tone.start + tone.duration + 0.02);
    }
  } catch {
    // Ignore autoplay/audio restriction errors
  }
}

export function startEmergencyAlarm() {
  if (alarmTimer) return;
  playBeepPair();
  alarmTimer = window.setInterval(playBeepPair, 1400);
}

export function stopEmergencyAlarm() {
  if (alarmTimer) {
    window.clearInterval(alarmTimer);
    alarmTimer = null;
  }
}
