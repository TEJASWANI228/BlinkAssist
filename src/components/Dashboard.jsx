import React from 'react';
import {
  Eye,
  WifiOff,
  Usb,
  MessageSquare,
  AlertTriangle,
  Activity,
  Clock,
  PauseCircle,
  EyeOff,
} from 'lucide-react';
import { formatDateTime } from '../constants/defaults.js';

export default function Dashboard({
  patientName,
  messages,
  isConnected,
  isPaused,
  hideDemo,
  onToggleHideDemo,
  onNavigate,
}) {
  const visibleMessages = hideDemo ? messages.filter((m) => !m.isDemo) : messages;
  const hasDemoMessages = messages.some((m) => m.isDemo);
  const latestMessage = visibleMessages[0] || null;
  const totalMessages = visibleMessages.length;
  const unresolvedEmergencyCount = visibleMessages.filter(
    (m) => m.isEmergency && !m.resolved
  ).length;
  const recentMessages = visibleMessages.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-teal-100 bg-teal-50 text-teal-700">
              <Eye className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                BlinkAssist
              </h2>
              <p className="text-sm text-slate-600">
                Give Every Blink a Voice &middot; Patient:{' '}
                <span className="font-medium text-slate-800">{patientName}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isPaused && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                <PauseCircle className="h-3.5 w-3.5" />
                <span>Paused (Ignoring Blinks)</span>
              </div>
            )}

            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                isConnected
                  ? 'border-teal-200 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {isConnected ? (
                <>
                  <Usb className="h-3.5 w-3.5 text-teal-700" />
                  <span>ESP32 Connected via USB</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-slate-500" />
                  <span>Hardware Not Connected</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Device Status
            </span>
            {isConnected ? (
              <Usb className="h-4 w-4 text-teal-600" />
            ) : (
              <WifiOff className="h-4 w-4 text-slate-400" />
            )}
          </div>
          <p className="mt-3 text-lg font-semibold text-slate-900">
            {isConnected ? 'Connected' : 'Not Connected'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isConnected ? 'USB Web Serial active' : 'Simulation mode active'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Latest Message
            </span>
            <MessageSquare className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-3 truncate text-lg font-semibold text-slate-900">
            {latestMessage ? latestMessage.message : 'No messages yet'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {latestMessage
              ? `${latestMessage.patternLabel} · ${formatDateTime(latestMessage.timestamp)}`
              : 'Send a blink pattern to begin'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total Messages
            </span>
            <Activity className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-900">
            {totalMessages}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {hideDemo ? 'Excluding demo samples' : 'Saved in local storage'}
          </p>
        </div>

        <div
          className={`rounded-xl border p-5 ${
            unresolvedEmergencyCount > 0
              ? 'border-red-200 bg-red-50'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-medium uppercase tracking-wide ${
                unresolvedEmergencyCount > 0 ? 'text-red-700' : 'text-slate-500'
              }`}
            >
              Unresolved Emergencies
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                unresolvedEmergencyCount > 0 ? 'text-red-600' : 'text-slate-400'
              }`}
            />
          </div>
          <p
            className={`mt-3 text-2xl font-semibold ${
              unresolvedEmergencyCount > 0 ? 'text-red-800' : 'text-slate-900'
            }`}
          >
            {unresolvedEmergencyCount}
          </p>
          <p
            className={`mt-1 text-xs ${
              unresolvedEmergencyCount > 0 ? 'text-red-700' : 'text-slate-500'
            }`}
          >
            {unresolvedEmergencyCount > 0
              ? 'Requires immediate attention'
              : 'No active emergency alerts'}
          </p>
        </div>
      </div>

      {/* Recent Communication History */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-teal-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Recent Communication History
            </h3>
          </div>
          <div className="flex items-center gap-3">
            {hasDemoMessages && (
              <button
                type="button"
                onClick={onToggleHideDemo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                {hideDemo ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Show Demo</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Hide Demo</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('caregiver')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              Open Caregiver Panel
            </button>
          </div>
        </div>

        {recentMessages.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-slate-500">
              {hideDemo
                ? 'No live messages yet (demo samples are hidden).'
                : 'No communication history yet.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="mt-3 rounded-lg bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700"
            >
              Go to Blink Communication
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Message</th>
                  <th className="px-5 py-3">Pattern</th>
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentMessages.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      <span className="inline-flex flex-wrap items-center gap-2">
                        {item.isEmergency && (
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                        )}
                        {item.message}
                        {item.isDemo && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                            Demo
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {item.patternLabel}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {formatDateTime(item.timestamp)}
                    </td>
                    <td className="px-5 py-3.5">
                      {item.isEmergency && item.resolved ? (
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                          Resolved
                        </span>
                      ) : item.isEmergency ? (
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                          Emergency Active
                        </span>
                      ) : item.acknowledged ? (
                        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                          Acknowledged
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
