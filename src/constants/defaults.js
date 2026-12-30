export const STORAGE_KEYS = {
  MESSAGES: 'blinkassist_messages_v1',
  SETTINGS: 'blinkassist_settings_v1',
};

export const BLINK_PATTERNS = [
  {
    code: 'ONE_SHORT',
    label: '1 short blink',
    defaultMessage: 'Yes',
    description: 'Single brief blink to confirm',
    isEmergency: false,
  },
  {
    code: 'TWO_SHORT',
    label: '2 short blinks',
    defaultMessage: 'No',
    description: 'Two quick blinks to decline',
    isEmergency: false,
  },
  {
    code: 'THREE_SHORT',
    label: '3 short blinks',
    defaultMessage: 'Need water',
    description: 'Three quick blinks to request water',
    isEmergency: false,
  },
  {
    code: 'ONE_LONG',
    label: '1 long blink',
    defaultMessage: 'Need assistance',
    description: 'Hold blink briefly for caregiver help',
    isEmergency: false,
  },
  {
    code: 'FOUR_SHORT',
    label: '4 short blinks',
    defaultMessage: 'Emergency',
    description: 'Rapid four-blink urgent alert',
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
  mappings: { ...DEFAULT_MAPPINGS },
};

const now = Date.now();

export const SAMPLE_MESSAGES = [
  {
    id: 'demo-1',
    pattern: 'THREE_SHORT',
    patternLabel: '3 short blinks',
    message: 'Need water',
    timestamp: new Date(now - 1000 * 60 * 12).toISOString(),
    source: 'SIMULATION',
    isEmergency: false,
    acknowledged: true,
    resolved: false,
  },
  {
    id: 'demo-2',
    pattern: 'ONE_SHORT',
    patternLabel: '1 short blink',
    message: 'Yes',
    timestamp: new Date(now - 1000 * 60 * 28).toISOString(),
    source: 'SIMULATION',
    isEmergency: false,
    acknowledged: true,
    resolved: false,
  },
  {
    id: 'demo-3',
    pattern: 'ONE_LONG',
    patternLabel: '1 long blink',
    message: 'Need assistance',
    timestamp: new Date(now - 1000 * 60 * 46).toISOString(),
    source: 'SIMULATION',
    isEmergency: false,
    acknowledged: false,
    resolved: false,
  },
  {
    id: 'demo-4',
    pattern: 'FOUR_SHORT',
    patternLabel: '4 short blinks',
    message: 'Emergency',
    timestamp: new Date(now - 1000 * 60 * 95).toISOString(),
    source: 'SIMULATION',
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
