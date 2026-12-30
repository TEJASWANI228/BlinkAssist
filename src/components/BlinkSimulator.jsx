import React, { useState } from 'react';
import {
  Radio,
  AlertTriangle,
  Volume2,
  VolumeX,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import { BLINK_PATTERNS, formatTime } from '../constants/defaults.js';

export default function BlinkSimulator({
  mappings,
  voiceEnabled,
  onTriggerPattern,
}) {
  const [lastTriggered, setLastTriggered] = useState(null);

  const handlePatternClick = (code) => {
    const record = onTriggerPattern(code, 'SIMULATION');
    if (record) {
      setLastTriggered(record);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-semibold text-slate-900">
                Blink Communication
              </h2>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-xs font-semibold tracking-wide text-sky-800">
                SIMULATION MODE
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Select a blink pattern below to simulate input from the ESP32 and
              IR eye-blink sensor.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 sm:self-auto">
            {voiceEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-teal-600" />
                <span>Voice Output On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-slate-400" />
                <span>Voice Output Off</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Emergency Alert Banner when emergency is triggered */}
      {lastTriggered?.isEmergency && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-xl border border-red-300 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <h3 className="text-sm font-semibold text-red-900">
                Emergency Alert Triggered
              </h3>
              <p className="text-xs text-red-800">
                Pattern <strong>{lastTriggered.patternLabel}</strong> sent{' '}
                <strong>&ldquo;{lastTriggered.message}&rdquo;</strong> at{' '}
                {formatTime(lastTriggered.timestamp)}. Caregiver panel has been
                notified.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLastTriggered(null)}
            className="self-start rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100 sm:self-auto"
          >
            Dismiss Banner
          </button>
        </div>
      )}

      {/* Recognized Pattern Output */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Latest Recognized Output
        </p>
        {lastTriggered ? (
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {lastTriggered.isEmergency ? (
                <AlertTriangle className="h-6 w-6 text-red-600" />
              ) : (
                <CheckCircle2 className="h-6 w-6 text-teal-600" />
              )}
              <div>
                <p className="text-lg font-semibold text-slate-900">
                  {lastTriggered.message}
                </p>
                <p className="text-xs text-slate-500">
                  Recognized pattern: {lastTriggered.patternLabel} (
                  <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                    {lastTriggered.pattern}
                  </code>
                  ) at {formatTime(lastTriggered.timestamp)}
                </p>
              </div>
            </div>
            <span className="self-start rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 sm:self-auto">
              Saved to History
            </span>
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-500">
            Click any blink pattern button below to test recognition, local
            storage logging, and browser text-to-speech.
          </p>
        )}
      </div>

      {/* 5 Blink Pattern Buttons */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BLINK_PATTERNS.map((item) => {
          const message = mappings[item.code] || item.defaultMessage;
          const isEmergency = item.isEmergency;

          return (
            <button
              key={item.code}
              type="button"
              onClick={() => handlePatternClick(item.code)}
              className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                isEmergency
                  ? 'border-red-200 bg-white hover:border-red-300 hover:bg-red-50'
                  : 'border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      isEmergency
                        ? 'bg-red-100 text-red-800'
                        : 'bg-teal-50 text-teal-800'
                    }`}
                  >
                    {isEmergency ? (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    ) : (
                      <Radio className="h-3.5 w-3.5" />
                    )}
                    {item.label}
                  </span>
                  <code className="text-[11px] font-medium text-slate-400">
                    {item.code}
                  </code>
                </div>

                <p
                  className={`mt-4 text-lg font-semibold ${
                    isEmergency ? 'text-red-800' : 'text-slate-900'
                  }`}
                >
                  {message}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {item.description}
                </p>
              </div>

              <div
                className={`mt-5 inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold ${
                  isEmergency
                    ? 'bg-red-600 text-white'
                    : 'bg-teal-600 text-white'
                }`}
              >
                Simulate {item.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Hardware Prep Note */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-start gap-3">
          <Cpu className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
          <div className="text-xs text-slate-600">
            <p className="font-semibold text-slate-800">
              Hardware Integration Ready (Not Connected)
            </p>
            <p className="mt-1">
              Every button calls the unified{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-800 border border-slate-200">
                processBlinkCommand(pattern)
              </code>{' '}
              handler accepting{' '}
              <span className="font-medium text-slate-700">
                ONE_SHORT, TWO_SHORT, THREE_SHORT, ONE_LONG, FOUR_SHORT
              </span>
              . No ESP32 networking or Firebase backend is active in this demo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
