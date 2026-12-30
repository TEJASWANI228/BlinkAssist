export const STORAGE_KEYS = {
  MESSAGES: 'blinkassist_messages_v2',
  SETTINGS: 'blinkassist_settings_v2',
};

/**
 * Deliberate blink patterns designed to avoid false triggers from natural blinking.
 * - Normal blinking (~100–300 ms) is ignored.
 * - Long blinks (>= longBlinkMs, default 600 ms) are counted in sequence.
 * - A continuous long eye closure (>= emergencyHoldMs, default 2500 ms) triggers Emergency.
 */
export const BLINK_PATTERNS = [
  {
    code: 'ONE_LONG',
    label: '1 long blink',
    defaultMessage: 'Yes',
    description: 'One deliberate long blink to confirm',
    isEmergency: false,
  },
  {
    code: 'TWO_LONG',
    label: '2 long blinks',
    defaultMessage: 'No',
    description: 'Two deliberate long blinks to decline',
    isEmergency: false,
  },
  {
    code: 'THREE_LONG',
    label: '3 long blinks',
    defaultMessage: 'Need water',
    description: 'Three deliberate long blinks to request water',
    isEmergency: false,
  },
  {
    code: 'FOUR_LONG',
    label: '4 long blinks',
    defaultMessage: 'Need assistance',
    description: 'Four deliberate long blinks for caregiver help',
    isEmergency: false,
  },
  {
    code: 'LONG_HOLD',
    label: 'Long eye closure',
    defaultMessage: 'Emergency',
    description: 'Hold eyes closed (2.5s+) for immediate urgent alert',
    isEmergency: true,
  },
];

export const DEFAULT_MAPPINGS = BLINK_PATTERNS.reduce((acc, pattern) => {
  acc[pattern.code] = pattern.defaultMessage;
  return acc;
}, {});

export const DEFAULT_SETTINGS = {
  patientName: 'Aarav Sharma',
  voiceEnabled: true,
  cancelDelaySeconds: 5,
  longBlinkMs: 600,
  emergencyHoldMs: 2500,
  mappings: { ...DEFAULT_MAPPINGS },
};

const now = Date.now();

export const SAMPLE_MESSAGES = [
  {
    id: 'demo-1',
    pattern: 'THREE_LONG',
    patternLabel: '3 long blinks',
    message: 'Need water',
    timestamp: new Date(now - 1000 * 60 * 12).toISOString(),
    source: 'SIMULATION',
    isDemo: true,
    isEmergency: false,
    acknowledged: true,
    resolved: false,
  },
  {
    id: 'demo-2',
    pattern: 'ONE_LONG',
    patternLabel: '1 long blink',
    message: 'Yes',
    timestamp: new Date(now - 1000 * 60 * 28).toISOString(),
    source: 'SIMULATION',
    isDemo: true,
    isEmergency: false,
    acknowledged: true,
    resolved: false,
  },
  {
    id: 'demo-3',
    pattern: 'FOUR_LONG',
    patternLabel: '4 long blinks',
    message: 'Need assistance',
    timestamp: new Date(now - 1000 * 60 * 46).toISOString(),
    source: 'SIMULATION',
    isDemo: true,
    isEmergency: false,
    acknowledged: false,
    resolved: false,
  },
  {
    id: 'demo-4',
    pattern: 'LONG_HOLD',
    patternLabel: 'Long eye closure',
    message: 'Emergency',
    timestamp: new Date(now - 1000 * 60 * 95).toISOString(),
    source: 'SIMULATION',
    isDemo: true,
    isEmergency: true,
    acknowledged: true,
    resolved: true,
  },
];

export function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
