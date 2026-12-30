import React from 'react';
import {
  Eye,
  WifiOff,
  MessageSquare,
  AlertTriangle,
  Activity,
  Clock,
} from 'lucide-react';
import { formatDateTime } from '../constants/defaults.js';

export default function Dashboard({
  patientName,
  messages,
  onNavigate,
}) {
  const latestMessage = messages[0] || null;
  const totalMessages = messages.length;
  const emergencyCount = messages.filter((m) => m.isEmergency).length;
  const recentMessages = messages.slice(0, 6);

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

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 sm:self-auto">
            <WifiOff className="h-3.5 w-3.5 text-slate-500" />
            <span>Simulated Status: Hardware Not Connected</span>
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
            <WifiOff className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-3 text-lg font-semibold text-slate-900">
            Not Connected
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Simulation mode active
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
            Saved in local storage
          </p>
        </div>

        <div
          className={`rounded-xl border p-5 ${
            emergencyCount > 0
              ? 'border-red-200 bg-red-50'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-medium uppercase tracking-wide ${
                emergencyCount > 0 ? 'text-red-700' : 'text-slate-500'
              }`}
            >
              Emergency Alerts
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                emergencyCount > 0 ? 'text-red-600' : 'text-slate-400'
              }`}
            />
          </div>
          <p
            className={`mt-3 text-2xl font-semibold ${
              emergencyCount > 0 ? 'text-red-800' : 'text-slate-900'
            }`}
          >
            {emergencyCount}
          </p>
          <p
            className={`mt-1 text-xs ${
              emergencyCount > 0 ? 'text-red-700' : 'text-slate-500'
            }`}
          >
            Total recorded emergency signals
          </p>
        </div>
      </div>

      {/* Recent Communication History */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-teal-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Recent Communication History
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('caregiver')}
            className="text-xs font-medium text-teal-700 hover:text-teal-800"
          >
            Open Caregiver Panel
          </button>
        </div>

        {recentMessages.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-slate-500">
              No communication history yet.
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
                      <span className="inline-flex items-center gap-2">
                        {item.isEmergency && (
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                        )}
                        {item.message}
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
