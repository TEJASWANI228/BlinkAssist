import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Menu,
  Eye,
  AlertTriangle,
  Check,
  CheckCircle2,
  X,
} from 'lucide-react';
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
import { startEmergencyAlarm, stopEmergencyAlarm } from './utils/alarm.js';
import {
  Esp32SerialClient,
  isWebSerialSupported,
} from './utils/serial.js';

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
  const [isPaused, setIsPaused] = useState(false);
  const [hideDemo, setHideDemo] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [serialError, setSerialError] = useState('');
  const [lastTriggered, setLastTriggered] = useState(null);
  const [pendingCommand, setPendingCommand] = useState(null);

  const serialRef = useRef(null);
  const countdownRef = useRef(null);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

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

  // Repeating emergency alarm while any emergency is unacknowledged
  const unacknowledgedEmergencies = messages.filter(
    (m) => m.isEmergency && !m.acknowledged
  );
  const unresolvedEmergencies = messages.filter(
    (m) => m.isEmergency && !m.resolved
  );

  useEffect(() => {
    if (unacknowledgedEmergencies.length > 0) {
      startEmergencyAlarm();
    } else {
      stopEmergencyAlarm();
    }
    return () => stopEmergencyAlarm();
  }, [unacknowledgedEmergencies.length]);

  const clearCountdown = useCallback(() => {
    if (countdownRef.current) {
      window.clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  const commitMessage = useCallback(
    (definition, messageText, source) => {
      const newMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        pattern: definition.code,
        patternLabel: definition.label,
        message: messageText,
        timestamp: new Date().toISOString(),
        source,
        isDemo: false,
        isEmergency: definition.isEmergency,
        acknowledged: false,
        resolved: false,
      };

      setMessages((prev) => [newMessage, ...prev]);
      setLastTriggered(newMessage);
      speakMessage(messageText, settings.voiceEnabled);
      return newMessage;
    },
    [settings.voiceEnabled]
  );

  /**
   * Unified command handler for both USB Web Serial (ESP32) and Simulation Mode.
   * Accepts: ONE_LONG, TWO_LONG, THREE_LONG, FOUR_LONG, LONG_HOLD.
   */
  const processBlinkCommand = useCallback(
    (pattern, source = 'SIMULATION') => {
      if (isPausedRef.current) {
        return null;
      }

      const normalized = String(pattern).trim().toUpperCase();
      const definition = BLINK_PATTERNS.find((p) => p.code === normalized);
      if (!definition) {
        return null;
      }

      const messageText =
        settings.mappings[normalized] || definition.defaultMessage;

      // Emergencies bypass the cancel countdown and fire immediately
      if (definition.isEmergency || settings.cancelDelaySeconds <= 0) {
        clearCountdown();
        setPendingCommand(null);
        return commitMessage(definition, messageText, source);
      }

      // Start cancel countdown for non-emergency messages
      clearCountdown();
      const totalSeconds = settings.cancelDelaySeconds;
      setPendingCommand({
        definition,
        message: messageText,
        patternLabel: definition.label,
        source,
        secondsLeft: totalSeconds,
        totalSeconds,
      });

      countdownRef.current = window.setInterval(() => {
        setPendingCommand((current) => {
          if (!current) {
            clearCountdown();
            return null;
          }
          if (current.secondsLeft <= 1) {
            clearCountdown();
            commitMessage(
              current.definition,
              current.message,
              current.source
            );
            return null;
          }
          return { ...current, secondsLeft: current.secondsLeft - 1 };
        });
      }, 1000);

      return null;
    },
    [
      settings.mappings,
      settings.cancelDelaySeconds,
      clearCountdown,
      commitMessage,
    ]
  );

  // Expose globally for easy console testing during a demo
  useEffect(() => {
    window.processBlinkCommand = processBlinkCommand;
    return () => {
      delete window.processBlinkCommand;
      clearCountdown();
    };
  }, [processBlinkCommand, clearCountdown]);

  const handleCancelPending = () => {
    clearCountdown();
    setPendingCommand(null);
  };

  const handleSendPendingNow = () => {
    if (!pendingCommand) return;
    const { definition, message, source } = pendingCommand;
    clearCountdown();
    setPendingCommand(null);
    commitMessage(definition, message, source);
  };

  const handleToggleConnect = async () => {
    setSerialError('');

    if (isConnected && serialRef.current) {
      await serialRef.current.disconnect();
      serialRef.current = null;
      setIsConnected(false);
      return;
    }

    if (!isWebSerialSupported()) {
      setSerialError(
        'Web Serial API is not supported in this browser. Open BlinkAssist in Chrome or Edge on a laptop to connect the ESP32 over USB.'
      );
      return;
    }

    try {
      const client = new Esp32SerialClient();
      await client.connect({
        onLine: (line) => processBlinkCommand(line, 'USB ESP32'),
        onDisconnect: () => {
          setIsConnected(false);
          serialRef.current = null;
        },
      });
      serialRef.current = client;
      setIsConnected(true);
      // Push active calibration thresholds to ESP32
      await client.sendLine(
        `CAL:${settings.longBlinkMs},${settings.emergencyHoldMs}`
      );
    } catch (err) {
      if (err?.name !== 'NotFoundError') {
        setSerialError(
          err?.message || 'Could not open serial port. Check your USB cable.'
        );
      }
      setIsConnected(false);
    }
  };

  const handleSaveSettings = async (nextSettings) => {
    setSettings(nextSettings);
    if (serialRef.current && isConnected) {
      await serialRef.current.sendLine(
        `CAL:${nextSettings.longBlinkMs},${nextSettings.emergencyHoldMs}`
      );
    }
  };

  const handleAcknowledge = async (id) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === id ? { ...msg, acknowledged: true } : msg
      )
    );
    if (serialRef.current && isConnected) {
      await serialRef.current.sendLine('ACK');
    }
  };

  const handleResolve = async (id) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === id ? { ...msg, resolved: true, acknowledged: true } : msg
      )
    );
    if (serialRef.current && isConnected) {
      await serialRef.current.sendLine('RESOLVED');
    }
  };

  const handleClearHistory = () => {
    setMessages([]);
    setLastTriggered(null);
  };

  const visibleMessages = hideDemo ? messages.filter((m) => !m.isDemo) : messages;
  const unacknowledgedCount = visibleMessages.filter((m) => !m.acknowledged).length;
  const topEmergency = unresolvedEmergencies[0] || null;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        unacknowledgedCount={unacknowledgedCount}
        isConnected={isConnected}
        isPaused={isPaused}
        serialSupported={isWebSerialSupported()}
        onToggleConnect={handleToggleConnect}
        onTogglePause={() => setIsPaused((prev) => !prev)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Global Emergency Alert Banner — visible on EVERY screen */}
        {topEmergency && (
          <div
            role="alert"
            className="sticky top-0 z-30 border-b border-red-700 bg-red-600 px-4 py-3 text-white sm:px-6"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <div className="text-sm font-semibold">
                  EMERGENCY: {settings.patientName} &mdash; &ldquo;
                  {topEmergency.message}&rdquo;
                  {unresolvedEmergencies.length > 1 && (
                    <span className="ml-2 rounded-full bg-red-800 px-2 py-0.5 text-xs">
                      +{unresolvedEmergencies.length - 1} more
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!topEmergency.acknowledged && (
                  <button
                    type="button"
                    onClick={() => handleAcknowledge(topEmergency.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Acknowledge &amp; Silence
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleResolve(topEmergency.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Resolve
                </button>
              </div>
            </div>
          </div>
        )}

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

        {/* Serial Error Notice */}
        {serialError && (
          <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <span>{serialError}</span>
              <button
                type="button"
                onClick={() => setSerialError('')}
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {activeSection === 'dashboard' && (
            <Dashboard
              patientName={settings.patientName}
              messages={messages}
              isConnected={isConnected}
              isPaused={isPaused}
              hideDemo={hideDemo}
              onToggleHideDemo={() => setHideDemo((prev) => !prev)}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'simulator' && (
            <BlinkSimulator
              mappings={settings.mappings}
              voiceEnabled={settings.voiceEnabled}
              isConnected={isConnected}
              isPaused={isPaused}
              longBlinkMs={settings.longBlinkMs}
              emergencyHoldMs={settings.emergencyHoldMs}
              cancelDelaySeconds={settings.cancelDelaySeconds}
              lastTriggered={lastTriggered}
              pendingCommand={pendingCommand}
              onTriggerPattern={processBlinkCommand}
              onCancelPending={handleCancelPending}
              onSendPendingNow={handleSendPendingNow}
              onTogglePause={() => setIsPaused((prev) => !prev)}
            />
          )}

          {activeSection === 'caregiver' && (
            <CaregiverPanel
              patientName={settings.patientName}
              messages={messages}
              isConnected={isConnected}
              hideDemo={hideDemo}
              onToggleHideDemo={() => setHideDemo((prev) => !prev)}
              onAcknowledge={handleAcknowledge}
              onResolve={handleResolve}
            />
          )}

          {activeSection === 'settings' && (
            <Settings
              settings={settings}
              isConnected={isConnected}
              onSaveSettings={handleSaveSettings}
              onClearHistory={handleClearHistory}
              messageCount={messages.length}
            />
          )}
        </main>
      </div>
    </div>
  );
}
