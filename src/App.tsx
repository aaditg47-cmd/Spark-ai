import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ChatMessageItem } from './components/ChatMessageItem';
import { ChatInput } from './components/ChatInput';
import { SettingsModal } from './components/SettingsModal';
import { ImageLightboxModal } from './components/ImageLightboxModal';
import { ChatSession, ChatMessage, PromptTemplate, TTSVoice } from './types';
import { PROMPT_TEMPLATES } from './data/templates';
import { Sparkles, MessageSquare, Code2, Globe, Image as ImageIcon, FileText, ArrowRight } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'ai_studio_assistant_sessions_v1';

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load sessions from storage:', e);
    }
    const defaultId = `session-${Date.now()}`;
    return [
      {
        id: defaultId,
        title: 'New Conversation',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(
    sessions[0]?.id || ''
  );
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(true);

  // Settings state
  const [systemInstruction, setSystemInstruction] = useState(
    'You are a highly capable, articulate, and friendly AI Assistant. Provide helpful, accurate, well-formatted markdown responses.'
  );
  const [temperature, setTemperature] = useState(0.7);
  const [selectedVoice, setSelectedVoice] = useState<TTSVoice>('Kore');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Save sessions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to save sessions:', e);
    }
  }, [sessions]);

  // Check backend server status
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setHasApiKey(data.hasApiKey);
      })
      .catch((err) => {
        console.error('Backend health check error:', err);
      });
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  // Auto scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages, isLoading]);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: 'New Conversation',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  const deleteSession = (sessionId: string) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== sessionId);
      if (filtered.length === 0) {
        const newId = `session-${Date.now()}`;
        const defaultSession: ChatSession = {
          id: newId,
          title: 'New Conversation',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setActiveSessionId(newId);
        return [defaultSession];
      }
      if (sessionId === activeSessionId) {
        setActiveSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  const clearCurrentChat = () => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? { ...s, messages: [], title: 'New Conversation', updatedAt: Date.now() }
          : s
      )
    );
  };

  const handleSendMessage = async (
    content: string,
    imageAttachment?: { data: string; mimeType: string },
    enableWebSearch?: boolean,
    isImageGenMode?: boolean
  ) => {
    if (!activeSession) return;

    const userMsgId = `msg-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content,
      timestamp: Date.now(),
      imageAttachment,
    };

    const assistantMsgId = `msg-${Date.now() + 1}`;
    const initialAssistantMessage: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    // Update title if first message
    const updatedTitle =
      activeSession.messages.length === 0
        ? isImageGenMode
          ? `Art: ${content.slice(0, 25)}...`
          : content.slice(0, 30)
        : activeSession.title;

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              title: updatedTitle,
              messages: [...s.messages, userMessage, initialAssistantMessage],
              updatedAt: Date.now(),
            }
          : s
      )
    );

    setIsLoading(true);

    try {
      if (isImageGenMode) {
        // Image Generation Mode
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: content,
            aspectRatio: '1:1',
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Image generation failed');

        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: data.description || 'Here is the generated image requested:',
                          generatedImageUri: data.imageUrl,
                        }
                      : m
                  ),
                }
              : s
          )
        );
      } else {
        // Chat Mode (Text / Vision / Web Search)
        const allMessagesForApi = [...activeSession.messages, userMessage];

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: allMessagesForApi,
            systemInstruction,
            enableWebSearch,
            temperature,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to generate response');

        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: data.text,
                          groundingSources: data.groundingSources,
                        }
                      : m
                  ),
                }
              : s
          )
        );
      }
    } catch (err: any) {
      console.error('Error sending message:', err);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content: 'An error occurred while generating the response.',
                        error: err.message || 'Server error',
                      }
                    : m
                ),
              }
            : s
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectTemplate = (template: PromptTemplate) => {
    handleSendMessage(
      template.prompt,
      undefined,
      template.enableWebSearch,
      template.category === 'Creative'
    );
  };

  return (
    <div className="flex h-screen flex-col bg-white text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100 font-sans">
      {/* Header */}
      <Header
        onNewChat={createNewSession}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onClearCurrentChat={clearCurrentChat}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        hasApiKey={hasApiKey}
        messageCount={activeSession?.messages.length || 0}
      />

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onSelectSession={setActiveSessionId}
          onNewChat={createNewSession}
          onDeleteSession={deleteSession}
          onSelectTemplate={handleSelectTemplate}
        />

        {/* Chat Workspace */}
        <main className="flex flex-1 flex-col overflow-hidden bg-white dark:bg-slate-950">
          {/* Messages List Area */}
          <div className="flex-1 overflow-y-auto">
            {activeSession?.messages.length === 0 ? (
              /* Empty Workspace Hero & Quick Templates */
              <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-lg shadow-indigo-500/25">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  What can I help you build or explore?
                </h2>
                <p className="mt-2 max-w-lg text-sm text-slate-500 dark:text-slate-400">
                  Ask questions, debug complex code, upload images for vision analysis, search real-time web sources, or generate concept art.
                </p>

                {/* Preset Starter Cards Grid */}
                <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                  {PROMPT_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      onClick={() => handleSelectTemplate(tpl)}
                      className="group flex flex-col items-start rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 text-left transition hover:border-indigo-400 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-indigo-600 dark:hover:bg-slate-900"
                    >
                      <div className="flex w-full items-center justify-between mb-1.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                          {tpl.category === 'Coding' && <Code2 className="h-4 w-4 text-emerald-500" />}
                          {tpl.category === 'Analysis' && <Globe className="h-4 w-4 text-blue-500" />}
                          {tpl.category === 'Creative' && <Sparkles className="h-4 w-4 text-purple-500" />}
                          {tpl.category === 'Vision' && <ImageIcon className="h-4 w-4 text-amber-500" />}
                          {tpl.category === 'Writing' && <FileText className="h-4 w-4 text-indigo-500" />}
                          {tpl.title}
                        </span>
                        <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-indigo-600 dark:text-slate-600 dark:group-hover:text-indigo-400" />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {tpl.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Active Chat Message Stream */
              <div className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {activeSession?.messages.map((message) => (
                  <ChatMessageItem
                    key={message.id}
                    message={message}
                    onOpenLightbox={(url) => setLightboxImageUrl(url)}
                    selectedVoice={selectedVoice}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Bottom Chat Input */}
          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </main>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        systemInstruction={systemInstruction}
        onUpdateSystemInstruction={setSystemInstruction}
        temperature={temperature}
        onUpdateTemperature={setTemperature}
        selectedVoice={selectedVoice}
        onUpdateVoice={setSelectedVoice}
      />

      {/* Image Lightbox Modal */}
      <ImageLightboxModal
        imageUrl={lightboxImageUrl}
        onClose={() => setLightboxImageUrl(null)}
      />
    </div>
  );
}
