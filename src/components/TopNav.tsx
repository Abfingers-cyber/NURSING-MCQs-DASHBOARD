import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  Home,
  Moon,
  PlayCircle,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Target,
  Timer,
  Type,
  WifiOff,
  X,
} from 'lucide-react';
import { AppSettings, AppTab } from '../types';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetAllProgress: () => void;
  weakTopicsCount: number;
  isOffline: boolean;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'quiz', label: 'Quiz', icon: BookOpen },
  { id: 'weak', label: 'Weak Topics', icon: Target },
  { id: 'videos', label: 'Videos', icon: PlayCircle },
  { id: 'plan', label: 'Study Plan', icon: Calendar },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onSelectTab,
  settings,
  onUpdateSettings,
  onResetAllProgress,
  weakTopicsCount,
  isOffline,
}) => {
  const [showDisplayModal, setShowDisplayModal] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const normalizedActiveTab: AppTab = activeTab === 'results' ? 'quiz' : activeTab;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1320]/95">
        {/* 3-Zone Top Bar */}
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex min-h-[44px] items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C7B]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0F2A44] text-xs font-bold text-white dark:bg-[#0E7C7B]">
              2L
            </span>
            <span className="font-display text-base font-bold tracking-tight text-[#0F2A44] dark:text-slate-100 sm:text-lg">
              Nursing Exam Prep
            </span>
          </button>

          {/* Zone 2: 5 Desktop Top Tabs */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = normalizedActiveTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex min-h-[44px] items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C7B] ${
                    isActive
                      ? 'text-[#0E7C7B] dark:text-[#38B2AC]'
                      : 'text-slate-600 hover:text-[#0F2A44] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'weak' && weakTopicsCount > 0 && (
                    <span className="font-mono text-xs font-semibold text-[#C99A2B] tabular-nums">
                      ({weakTopicsCount})
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#0E7C7B] dark:bg-[#38B2AC]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Utility Action */}
          <div className="flex items-center gap-2 shrink-0">
            {isOffline && (
              <span
                title="Offline mode active — all 800 questions work without internet"
                className="flex items-center gap-1 text-xs font-medium text-[#C99A2B] whitespace-nowrap shrink-0"
              >
                <WifiOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setConfirmResetAll(false);
                setShowDisplayModal(true);
              }}
              aria-label="Display and study settings"
              className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2A44] transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#0E7C7B] dark:text-[#38B2AC]" />
              <span>Display</span>
            </button>
          </div>
        </div>

        {/* Mobile Top Tabs Row (compact, single-line, accessible on small screens) */}
        <nav
          aria-label="Mobile Navigation"
          className="grid grid-cols-5 border-t border-slate-100 bg-white md:hidden dark:border-slate-800/80 dark:bg-[#0B1320]"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = normalizedActiveTab === item.id;
            const mobileLabel =
              item.id === 'weak' ? 'Weak' : item.id === 'plan' ? 'Plan' : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#0E7C7B] dark:text-[#38B2AC]'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>
                  {mobileLabel}
                  {item.id === 'weak' && weakTopicsCount > 0 ? ` (${weakTopicsCount})` : ''}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-2 bottom-0 left-2 h-0.5 bg-[#0E7C7B] dark:bg-[#38B2AC]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Display, Accessibility & Reset Modal */}
      {showDisplayModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="display-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#111C2E]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2
                  id="display-modal-title"
                  className="font-display text-lg font-bold text-[#0F2A44] dark:text-white"
                >
                  Display & Study Preferences
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Saved automatically to this browser
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDisplayModal(false)}
                aria-label="Close settings"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {/* Dark Mode Toggle */}
              <button
                type="button"
                onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
                className="flex min-h-[52px] w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60"
              >
                <div className="flex items-center gap-3">
                  {settings.darkMode ? (
                    <Moon className="h-5 w-5 text-[#C99A2B]" />
                  ) : (
                    <Sun className="h-5 w-5 text-[#C99A2B]" />
                  )}
                  <div>
                    <div className="text-sm font-semibold text-[#0F2A44] dark:text-slate-100">
                      {settings.darkMode ? 'Dark Mode Active' : 'Light Mode Active'}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Switch between bright daylight and low-glare night study
                    </div>
                  </div>
                </div>
                <span
                  className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                    settings.darkMode ? 'bg-[#0E7C7B]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full bg-white transition-transform ${
                      settings.darkMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>

              {/* Large Font Toggle */}
              <button
                type="button"
                onClick={() => onUpdateSettings({ largeFont: !settings.largeFont })}
                className="flex min-h-[52px] w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60"
              >
                <div className="flex items-center gap-3">
                  <Type className="h-5 w-5 text-[#0E7C7B] dark:text-[#38B2AC]" />
                  <div>
                    <div className="text-sm font-semibold text-[#0F2A44] dark:text-slate-100">
                      Large Reading Font
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Increases question, option, and explanation text size
                    </div>
                  </div>
                </div>
                <span
                  className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                    settings.largeFont ? 'bg-[#0E7C7B]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full bg-white transition-transform ${
                      settings.largeFont ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>

              {/* 1-Min Practice Timer Toggle */}
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ practiceTimerEnabled: !settings.practiceTimerEnabled })
                }
                className="flex min-h-[52px] w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60"
              >
                <div className="flex items-center gap-3">
                  <Timer className="h-5 w-5 text-[#0E7C7B] dark:text-[#38B2AC]" />
                  <div>
                    <div className="text-sm font-semibold text-[#0F2A44] dark:text-slate-100">
                      Practice Mode 1-Min Timer
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Optional 60-second countdown per question in Practice Mode
                    </div>
                  </div>
                </div>
                <span
                  className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                    settings.practiceTimerEnabled
                      ? 'bg-[#0E7C7B]'
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full bg-white transition-transform ${
                      settings.practiceTimerEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>

              {/* Target Exam Date */}
              <div className="rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-700">
                <label
                  htmlFor="exam-date-input"
                  className="block text-sm font-semibold text-[#0F2A44] dark:text-slate-100"
                >
                  Target Exam Date
                </label>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Used to calculate your 1-month countdown on Home and Study Plan
                </p>
                <input
                  id="exam-date-input"
                  type="date"
                  value={settings.examDateIso}
                  onChange={(e) => onUpdateSettings({ examDateIso: e.target.value })}
                  className="mt-2 min-h-[40px] w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Reset All Progress */}
              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                {!confirmResetAll ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(true)}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset All 8 Courses Progress
                  </button>
                ) : (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 dark:border-rose-900/60 dark:bg-rose-950/40">
                    <p className="text-xs font-medium text-rose-800 dark:text-rose-200">
                      Clear all answered questions, stars, and mock scores across all 800 MCQs?
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAllProgress();
                          setConfirmResetAll(false);
                          setShowDisplayModal(false);
                        }}
                        className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetAll(false)}
                        className="min-h-[40px] flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
