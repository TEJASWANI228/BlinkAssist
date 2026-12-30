import React from 'react';
import {
  Bell,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Info,
} from 'lucide-react';
import { formatDateTime } from '../constants/defaults.js';

export default function CaregiverPanel({
  patientName,
  messages,
  isConnected,
  hideDemo,
  onToggleHideDemo,
  onAcknowledge,
  onResolve,
}) {
  const visibleMessages = hideDemo ? messages.filter((m) => !m.isDemo) : messages;
  const hasDemoMessages = messages.some((m) => m.isDemo);
  const activeEmergencies = visibleMessages.filter(
    (m) => m.isEmergency && !m.resolved
  );
  const pendingCount = visibleMessages.filter((m) => !m.acknowledged).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Caregiver Panel
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Incoming communication requests for{' '}
              <span className="font-medium text-slate-800">{patientName}</span>.
              {isConnected &&
                ' Acknowledging sends "Help is coming" to the patient ESP32.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasDemoMessages && (
              <button
                type="button"
                onClick={onToggleHideDemo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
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
            <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">
              {pendingCount} Unacknowledged
            </span>
            {activeEmergencies.length > 0 && (
              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
                {activeEmergencies.length} Active Emergency
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Emergency Alert Summary */}
      {activeEmergencies.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <h3 className="text-sm font-semibold text-red-900">
              Attention Required: {activeEmergencies.length} Unresolved
              Emergency{' '}
              {activeEmergencies.length === 1 ? 'Request' : 'Requests'}
            </h3>
            <p className="mt-0.5 text-xs text-red-800">
              The emergency alarm stops once acknowledged. Mark each emergency
              as resolved when the patient is safe.
            </p>
          </div>
        </div>
      )}

      {/* Incoming Messages List */}
      <div className="space-y-3">
        {visibleMessages.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <Bell className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              {hideDemo
                ? 'No live messages yet (demo samples are hidden)'
                : 'No incoming patient messages'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Messages triggered from Blink Communication or USB ESP32 will
              appear here immediately.
            </p>
          </div>
        ) : (
          visibleMessages.map((item) => {
            const isActiveEmergency = item.isEmergency && !item.resolved;

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-5 transition-colors ${
                  isActiveEmergency
                    ? 'border-red-300 bg-red-50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.isEmergency && (
                        <AlertTriangle
                          className={`h-4 w-4 ${
                            isActiveEmergency ? 'text-red-600' : 'text-red-400'
                          }`}
                        />
                      )}
                      <h3
                        className={`text-base font-semibold ${
                          isActiveEmergency ? 'text-red-900' : 'text-slate-900'
                        }`}
                      >
                        {item.message}
                      </h3>

                      {item.isDemo && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          Demo
                        </span>
                      )}

                      {item.isEmergency && item.resolved ? (
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                          Resolved
                        </span>
                      ) : item.isEmergency ? (
                        <span className="rounded-full bg-red-200 px-2.5 py-0.5 text-xs font-semibold text-red-900">
                          Emergency
                        </span>
                      ) : null}

                      {item.acknowledged && (
                        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                          Acknowledged
                        </span>
                      )}
                    </div>

                    <div
                      className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs ${
                        isActiveEmergency ? 'text-red-800' : 'text-slate-500'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateTime(item.timestamp)}
                      </span>
                      <span>Pattern: {item.patternLabel}</span>
                      <span>Source: {item.source}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={item.acknowledged}
                      onClick={() => onAcknowledge(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                        item.acknowledged
                          ? 'cursor-default border border-slate-200 bg-slate-100 text-slate-500'
                          : 'border border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {item.acknowledged ? 'Acknowledged' : 'Acknowledge'}
                    </button>

                    {item.isEmergency && (
                      <button
                        type="button"
                        disabled={item.resolved}
                        onClick={() => onResolve(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                          item.resolved
                            ? 'cursor-default border border-teal-200 bg-teal-50 text-teal-800'
                            : 'bg-red-600 text-white hover:bg-red-700'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {item.resolved ? 'Resolved' : 'Resolve Emergency'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Single-browser limitation note */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-start gap-2.5 text-xs text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <p>
            <strong className="text-slate-700">Local demo note:</strong>{' '}
            Messages are saved in this browser&apos;s LocalStorage, so a
            separate caregiver phone will not see updates until a backend or
            Firebase sync is added.
          </p>
        </div>
      </div>
    </div>
  );
}
