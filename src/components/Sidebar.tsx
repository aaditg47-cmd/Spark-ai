import React from 'react';
import {
  Plus,
  MessageSquare,
  Sparkles,
  Trash2,
  X,
  Code2,
  Globe,
  Image as ImageIcon,
  FileText,
  Sliders,
} from 'lucide-react';
import { ChatSession, PromptTemplate } from '../types';
import { PROMPT_TEMPLATES } from '../data/templates';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onSelectTemplate: (template: PromptTemplate) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  isOpen,
  onClose,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onSelectTemplate,
}) => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'Code2':
        return <Code2 className="h-4 w-4 text-emerald-500" />;
      case 'Globe':
        return <Globe className="h-4 w-4 text-blue-500" />;
      case 'Sparkles':
        return <Sparkles className="h-4 w-4 text-purple-500" />;
      case 'Image':
        return <ImageIcon className="h-4 w-4 text-amber-500" />;
      default:
        return <FileText className="h-4 w-4 text-indigo-500" />;
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          id="sidebar-backdrop"
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        id="app-sidebar"
        className={`fixed bottom-0 top-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-slate-50/90 transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900/95 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header inside sidebar */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Conversations
            </span>
          </div>
          <button
            id="btn-close-sidebar"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 lg:hidden dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            id="btn-sidebar-new-chat"
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-98"
          >
            <Plus className="h-4 w-4" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Chat Sessions List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Recent Chats ({sessions.length})
          </div>

          {sessions.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              No chat history yet.
            </div>
          ) : (
            sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              return (
                <div
                  key={session.id}
                  className={`group relative flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <button
                    id={`session-item-${session.id}`}
                    onClick={() => {
                      onSelectSession(session.id);
                      onClose();
                    }}
                    className="flex flex-1 items-center gap-2.5 truncate text-left"
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{session.title || 'Untitled Chat'}</span>
                  </button>

                  {sessions.length > 1 && (
                    <button
                      id={`delete-session-${session.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                      className="opacity-0 transition-opacity group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 dark:hover:text-red-400"
                      title="Delete chat"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Prompt Templates */}
        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Prompt Starters
          </div>
          <div className="space-y-1.5">
            {PROMPT_TEMPLATES.slice(0, 3).map((template) => (
              <button
                key={template.id}
                id={`template-btn-${template.id}`}
                onClick={() => {
                  onSelectTemplate(template);
                  onClose();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-2 text-left text-xs text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
              >
                {getIcon(template.iconName)}
                <span className="truncate font-medium">{template.title}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
};
