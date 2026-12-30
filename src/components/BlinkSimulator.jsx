import React from 'react';
import {
  Radio,
  AlertTriangle,
  Volume2,
  VolumeX,
  CheckCircle2,
  Cpu,
  PauseCircle,
  PlayCircle,
  Usb,
  Send,
  X,
} from 'lucide-react';
import { BLINK_PATTERNS, formatTime } from '../constants/defaults.js';

export default function BlinkSimulator({
  mappings,
  voiceEnabled,
  isConnected,
  isPaused,
  longBlinkMs,
  emergencyHoldMs,
  cancelDelaySeconds,
  lastTriggered,
  pendingCommand,
  onTriggerPattern,
  onCancelPending,
  onSendPendingNow,
  onTogglePause,
}) {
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
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-semibold tracking-wide ${
                  isConnected
                    ? 'border-teal-200 bg-teal-50 text-teal-800'
                    : 'border-sky-200 bg-sky-50 text-sky-800'
                }`}
              >
                {isConnected ? 'USB DEVICE CONNECTED' : 'SIMULATION MODE'}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Uses deliberate long blinks ({longBlinkMs}ms+) so natural blinking
              never triggers false messages. Hold eyes closed (
              {(emergencyHoldMs / 1000).toFixed(1)}s+) for Emergency.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTogglePause}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                isPaused
                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isPaused ? (
                <>
                  <PlayCircle className="h-4 w-4" />
                  <span>Resume Detection</span>
                </>
              ) : (
                <>
                  <PauseCircle className="h-4 w-4" />
                  <span>Pause Mode</span>
                </>
              )}
            </button>

            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              {voiceEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-teal-600" />
                  <span>Voice On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-slate-400" />
                  <span>Voice Off</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Pause Mode Banner */}
      {isPaused && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-3">
            <PauseCircle className="h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                Pause Mode Active
              </p>
              <p className="text-xs text-amber-800">
                Incoming blinks are ignored while the patient is resting.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onTogglePause}
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Resume
          </button>
        </div>
      )}

      {/* Cancel Countdown Banner */}
      {pendingCommand && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">
                Sending in {pendingCommand.secondsLeft}s&hellip;
              </p>
              <p className="mt-0.5 text-base font-semibold text-slate-900">
                &ldquo;{pendingCommand.message}&rdquo;{' '}
                <span className="text-xs font-normal text-slate-600">
                  ({pendingCommand.patternLabel})
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCancelPending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
              <button
                type="button"
                onClick={onSendPendingNow}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                <Send className="h-3.5 w-3.5" />
                Send Now
              </button>
            </div>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-sky-100">
            <div
              className="h-full rounded-full bg-sky-600 transition-all duration-1000 ease-linear"
              style={{
                width: `${
                  (pendingCommand.secondsLeft /
                    Math.max(1, pendingCommand.totalSeconds)) *
                  100
                }%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Recognized Pattern Output */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Latest Sent Message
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
                  Pattern: {lastTriggered.patternLabel} (
                  <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                    {lastTriggered.pattern}
                  </code>
                  ) &middot; {lastTriggered.source} at{' '}
                  {formatTime(lastTriggered.timestamp)}
                </p>
              </div>
            </div>
            <span className="self-start rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 sm:self-auto">
              Saved to History
            </span>
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-500">
            Click a deliberate blink pattern button below (or send it from your
            ESP32 over USB). Non-emergency messages include a{' '}
            {cancelDelaySeconds}-second cancel countdown; emergencies send
            immediately.
          </p>
        )}
      </div>

      {/* 5 Deliberate Blink Pattern Buttons */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BLINK_PATTERNS.map((item) => {
          const message = mappings[item.code] || item.defaultMessage;
          const isEmergency = item.isEmergency;

          return (
            <button
              key={item.code}
              type="button"
              onClick={() => onTriggerPattern(item.code, 'SIMULATION')}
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
                {isEmergency
                  ? 'Trigger Emergency Immediately'
                  : `Simulate ${item.label}`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Hardware Integration Info */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-start gap-3">
          {isConnected ? (
            <Usb className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
          ) : (
            <Cpu className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
          )}
          <div className="text-xs text-slate-600">
            <p className="font-semibold text-slate-800">
              {isConnected
                ? 'ESP32 Connected via Web Serial (USB)'
                : 'Hardware Integration Ready (Web Serial USB)'}
            </p>
            <p className="mt-1">
              Both USB serial lines from the ESP32 and simulation buttons call{' '}
              <code className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-slate-800">
                processBlinkCommand(pattern)
              </code>{' '}
              with{' '}
              <span className="font-medium text-slate-700">
                ONE_LONG, TWO_LONG, THREE_LONG, FOUR_LONG, LONG_HOLD
              </span>
              . When a caregiver clicks Acknowledge, BlinkAssist sends{' '}
              <code className="rounded border border-slate-200 bg-white px-1 py-0.5 font-mono text-slate-800">
                ACK
              </code>{' '}
              back to the ESP32.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
