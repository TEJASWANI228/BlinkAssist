/**
 * Speak a message aloud using the browser's built-in Web Speech API.
 * Safe no-op if speech synthesis is unavailable.
 */
export function speakMessage(text, enabled = true) {
  if (!enabled || !text) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore browser speech synthesis errors in restricted environments
  }
}
