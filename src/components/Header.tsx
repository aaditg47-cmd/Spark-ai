import React from 'react';
import { Sparkles, Plus, Settings, MessageSquare, Menu, SlidersHorizontal, Trash2 } from 'lucide-react';

interface HeaderProps {
  onNewChat: () => void;
  onOpenSettings: () => void;
  onClearCurrentChat: () => void;
  onToggleSidebar: () => void;
  hasApiKey: boolean;
  messageCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onNewChat,
  onOpenSettings,
  onClearCurrentChat,
  onToggleSidebar,
  hasApiKey,
  messageCount,
}) => {
  return (
    <header id="app-header" className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Left: Mobile Sidebar Toggle & App Title */}
        <div className="flex items-center gap-3">
          <button
            id="btn-toggle-sidebar"
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            title="Toggle Sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                  AI Studio Assistant
                </h1>
                <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-600/10 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-400/20">
                  Gemini 3.6
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                Multimodal AI • Chat, Vision, Search & Image Gen
              </p>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Status Indicator */}
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 md:flex dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            <span
              className={`h-2 w-2 rounded-full ${
                hasApiKey ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {hasApiKey ? 'Gemini Ready' : 'API Key Pending'}
          </div>

          {messageCount > 0 && (
            <button
              id="btn-clear-chat"
              onClick={onClearCurrentChat}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Clear Current Chat"
            >
              <Trash2 className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}

          <button
            id="btn-open-settings"
            onClick={onOpenSettings}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            title="AI Settings & System Instructions"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>

          <button
            id="btn-new-chat-header"
            onClick={onNewChat}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-95 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            <span>New Chat</span>
          </button>
        </div>
      </div>
    </header>
  );
};
