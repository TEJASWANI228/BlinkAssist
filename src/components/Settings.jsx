import React, { useState } from 'react';
import {
  Save,
  Volume2,
  Trash2,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { BLINK_PATTERNS, DEFAULT_MAPPINGS } from '../constants/defaults.js';

export default function Settings({
  settings,
  onSaveSettings,
  onClearHistory,
  messageCount,
}) {
  const [patientName, setPatientName] = useState(settings.patientName);
  const [voiceEnabled, setVoiceEnabled] = useState(settings.voiceEnabled);
  const [mappings, setMappings] = useState({ ...settings.mappings });
  const [feedback, setFeedback] = useState('');

  const showFeedback = (text) => {
    setFeedback(text);
    setTimeout(() => setFeedback(''), 2500);
  };

  const handleMappingChange = (code, value) => {
    setMappings((prev) => ({ ...prev, [code]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedName = patientName.trim() || 'Patient';
    const cleanedMappings = {};
    for (const pattern of BLINK_PATTERNS) {
      cleanedMappings[pattern.code] =
        (mappings[pattern.code] || '').trim() || pattern.defaultMessage;
    }

    onSaveSettings({
      patientName: cleanedName,
      voiceEnabled,
      mappings: cleanedMappings,
    });
    setPatientName(cleanedName);
    setMappings(cleanedMappings);
    showFeedback('Settings saved to local storage.');
  };

  const handleResetMappings = () => {
    setMappings({ ...DEFAULT_MAPPINGS });
    showFeedback('Mappings reset to default values. Click Save to apply.');
  };

  const handleClearClick = () => {
    onClearHistory();
    showFeedback('Communication history cleared.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-slate-900">Settings</h2>
        <p className="mt-1 text-sm text-slate-600">
          Customize patient profile, blink-to-message mappings, voice output, and
          saved history. All changes are stored locally in your browser.
        </p>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient Profile & Voice */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <h3 className="text-sm font-semibold text-slate-900">
            General Preferences
          </h3>

          <div className="max-w-md">
            <label
              htmlFor="patient-name"
              className="block text-xs font-medium text-slate-700"
            >
              Patient Name
            </label>
            <input
              id="patient-name"
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Enter patient name"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-3">
              <Volume2 className="h-5 w-5 text-teal-600" />
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Voice Output (Text-to-Speech)
                </p>
                <p className="text-xs text-slate-500">
                  Speak detected blink messages aloud using the browser.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={voiceEnabled}
              onClick={() => setVoiceEnabled((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                voiceEnabled ? 'bg-teal-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  voiceEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Blink-to-Message Mappings */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Blink-to-Message Mappings
              </h3>
              <p className="text-xs text-slate-500">
                Edit the message spoken and displayed for each blink pattern.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetMappings}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {BLINK_PATTERNS.map((pattern) => (
              <div
                key={pattern.code}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {pattern.label}
                  </p>
                  <p className="text-xs text-slate-400">{pattern.code}</p>
                </div>

                <input
                  type="text"
                  value={mappings[pattern.code] ?? ''}
                  onChange={(e) =>
                    handleMappingChange(pattern.code, e.target.value)
                  }
                  aria-label={`Message for ${pattern.label}`}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 sm:w-72"
                />
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700"
            >
              <Save className="h-4 w-4" />
              Save Settings
            </button>
          </div>
        </div>
      </form>

      {/* Danger Zone: Clear History */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Clear Communication History
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Remove all {messageCount} saved messages from local storage. This
              cannot be undone.
            </p>
          </div>
          <button
            type="button"
            disabled={messageCount === 0}
            onClick={handleClearClick}
            className={`inline-flex items-center gap-2 self-start rounded-lg px-4 py-2 text-xs font-semibold sm:self-auto ${
              messageCount === 0
                ? 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
                : 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
            }`}
          >
            <Trash2 className="h-4 w-4" />
            Clear History
          </button>
        </div>
      </div>
    </div>
  );
}
