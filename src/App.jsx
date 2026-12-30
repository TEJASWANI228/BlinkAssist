import React, { useState, useEffect, useCallback } from 'react';
import { Menu, Eye } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './components/Dashboard.jsx';
import BlinkSimulator from './components/BlinkSimulator.jsx';
import CaregiverPanel from './components/CaregiverPanel.jsx';
import Settings from './components/Settings.jsx';
import {
  STORAGE_KEYS,
  BLINK_PATTERNS,
  DEFAULT_SETTINGS,
  SAMPLE_MESSAGES,
} from './constants/defaults.js';
import { speakMessage } from './utils/speech.js';

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [settings, setSettings] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.SETTINGS, null);
    if (!saved) return DEFAULT_SETTINGS;
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      mappings: {
        ...DEFAULT_SETTINGS.mappings,
        ...(saved.mappings || {}),
      },
    };
  });

  const [messages, setMessages] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.MESSAGES, null);
    return Array.isArray(saved) ? saved : SAMPLE_MESSAGES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  /**
   * Unified handler prepared for future ESP32 + IR eye-blink sensor integration.
   * Accepts pattern codes: ONE_SHORT, TWO_SHORT, THREE_SHORT, ONE_LONG, FOUR_SHORT.
   */
  const processBlinkCommand = useCallback(
    (pattern, source = 'SIMULATION') => {
      const definition = BLINK_PATTERNS.find((p) => p.code === pattern);
      if (!definition) {
        console.warn(`Unknown blink pattern received: ${pattern}`);
        return null;
      }

      const messageText =
        settings.mappings[pattern] || definition.defaultMessage;

      const newMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        pattern: definition.code,
        patternLabel: definition.label,
        message: messageText,
        timestamp: new Date().toISOString(),
        source,
        isEmergency: definition.isEmergency,
        acknowledged: false,
        resolved: false,
      };

      setMessages((prev) => [newMessage, ...prev]);
      speakMessage(messageText, settings.voiceEnabled);

      return newMessage;
    },
    [settings.mappings, settings.voiceEnabled]
  );

  // Expose globally for easy console/hackathon testing without physical ESP32 hardware
  useEffect(() => {
    window.processBlinkCommand = processBlinkCommand;
    return () => {
      delete window.processBlinkCommand;
    };
  }, [processBlinkCommand]);

  const handleAcknowledge = (id) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === id ? { ...msg, acknowledged: true } : msg
      )
    );
  };

  const handleResolve = (id) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === id ? { ...msg, resolved: true, acknowledged: true } : msg
      )
    );
  };

  const handleClearHistory = () => {
    setMessages([]);
  };

  const unacknowledgedCount = messages.filter((m) => !m.acknowledged).length;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        unacknowledgedCount={unacknowledgedCount}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-100 bg-teal-50 text-teal-700">
              <Eye className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold text-slate-900">
              BlinkAssist
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {activeSection === 'dashboard' && (
            <Dashboard
              patientName={settings.patientName}
              messages={messages}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'simulator' && (
            <BlinkSimulator
              mappings={settings.mappings}
              voiceEnabled={settings.voiceEnabled}
              onTriggerPattern={processBlinkCommand}
            />
          )}

          {activeSection === 'caregiver' && (
            <CaregiverPanel
              patientName={settings.patientName}
              messages={messages}
              onAcknowledge={handleAcknowledge}
              onResolve={handleResolve}
            />
          )}

          {activeSection === 'settings' && (
            <Settings
              settings={settings}
              onSaveSettings={setSettings}
              onClearHistory={handleClearHistory}
              messageCount={messages.length}
            />
          )}
        </main>
      </div>
    </div>
  );
}
