import React from 'react';
import {
  Eye,
  LayoutDashboard,
  Radio,
  Bell,
  Settings as SettingsIcon,
  WifiOff,
  Usb,
  PauseCircle,
  PlayCircle,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'simulator', label: 'Blink Communication', icon: Radio },
  { id: 'caregiver', label: 'Caregiver Panel', icon: Bell },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar({
  activeSection,
  onSelectSection,
  unacknowledgedCount,
  isConnected,
  isPaused,
  serialSupported,
  onToggleConnect,
  onTogglePause,
  isOpen,
  onClose,
}) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-100 bg-teal-50 text-teal-700">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight text-slate-900">
                BlinkAssist
              </h1>
              <p className="text-xs text-slate-500">Give Every Blink a Voice</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectSection(id);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border border-teal-100 bg-teal-50 text-teal-800'
                    : 'border border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-teal-700' : 'text-slate-400'
                    }`}
                  />
                  {label}
                </span>
                {id === 'caregiver' && unacknowledgedCount > 0 && (
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-800">
                    {unacknowledgedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Controls Footer: Pause + USB Connect */}
        <div className="space-y-3 border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={onTogglePause}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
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
                <span>Pause Mode (Rest)</span>
              </>
            )}
          </button>

          <div
            className={`rounded-xl border p-3 ${
              isConnected
                ? 'border-teal-200 bg-teal-50'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              {isConnected ? (
                <>
                  <Usb className="h-4 w-4 text-teal-700" />
                  <span className="text-teal-800">ESP32 Connected (USB)</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-4 w-4 text-slate-500" />
                  <span>Hardware Not Connected</span>
                </>
              )}
            </div>
            <p className="mt-1 text-[11px] text-slate-600">
              {isConnected
                ? 'Receiving live blink commands over Web Serial.'
                : serialSupported
                  ? 'Connect ESP32 via USB (Chrome/Edge) or use Simulation Mode.'
                  : 'Web Serial requires Chrome or Edge on a laptop.'}
            </p>
            <button
              type="button"
              onClick={onToggleConnect}
              className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                isConnected
                  ? 'border border-teal-300 bg-white text-teal-800 hover:bg-teal-100'
                  : 'bg-teal-600 text-white hover:bg-teal-700'
              }`}
            >
              <Usb className="h-3.5 w-3.5" />
              <span>{isConnected ? 'Disconnect' : 'Connect Device'}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
