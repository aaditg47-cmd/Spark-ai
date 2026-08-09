import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  User,
  Bot,
  Copy,
  Check,
  Volume2,
  VolumeX,
  ExternalLink,
  Sparkles,
  AlertCircle,
  Loader2,
  Maximize2,
} from 'lucide-react';
import { ChatMessage, TTSVoice } from '../types';

interface ChatMessageItemProps {
  message: ChatMessage;
  onOpenLightbox: (imageUrl: string) => void;
  selectedVoice: TTSVoice;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onOpenLightbox,
  selectedVoice,
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(message.audioUrl || null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleTTS = async () => {
    if (isPlayingAudio) {
      setIsPlayingAudio(false);
      return;
    }

    if (audioUrl) {
      const audio = new Audio(audioUrl);
      setIsPlayingAudio(true);
      audio.onended = () => setIsPlayingAudio(false);
      audio.play();
      return;
    }

    // Generate Audio via API
    try {
      setIsLoadingAudio(true);
      setAudioError(null);

      const res = await fetch('/api/text-to-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: message.content.slice(0, 1000), // synthesize initial text
          voice: selectedVoice,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'TTS failed');

      setAudioUrl(data.audioData);
      const audio = new Audio(data.audioData);
      setIsPlayingAudio(true);
      audio.onended = () => setIsPlayingAudio(false);
      audio.play();
    } catch (err: any) {
      console.error('TTS error:', err);
      setAudioError('Failed to generate voice');
    } finally {
      setIsLoadingAudio(false);
    }
  };

  return (
    <div
      className={`group relative flex gap-3 px-4 py-5 transition-colors sm:px-6 ${
        isUser
          ? 'bg-transparent'
          : 'bg-slate-50/70 border-y border-slate-100 dark:bg-slate-800/30 dark:border-slate-800/50'
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-xs ${
          isUser
            ? 'bg-slate-900 text-white dark:bg-slate-700'
            : 'bg-gradient-to-tr from-indigo-600 to-violet-500 text-white'
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Content Container */}
      <div className="min-w-0 flex-1 space-y-3">
        {/* Header Label */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {isUser ? 'You' : 'Gemini Assistant'}
          </span>
          <span className="text-[11px] text-slate-400">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>

        {/* User Attached Image */}
        {message.imageAttachment && (
          <div className="relative inline-block overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
            <img
              src={message.imageAttachment.data}
              alt="User attachment"
              className="max-h-60 w-auto object-cover cursor-pointer hover:opacity-90 transition"
              onClick={() => onOpenLightbox(message.imageAttachment!.data)}
            />
          </div>
        )}

        {/* Generated Image */}
        {message.generatedImageUri && (
          <div className="space-y-2">
            <div className="relative inline-block overflow-hidden rounded-2xl border border-indigo-200/60 shadow-lg dark:border-indigo-900/60">
              <img
                src={message.generatedImageUri}
                alt="AI Generated Art"
                className="max-h-96 w-auto object-cover cursor-pointer transition hover:scale-[1.01]"
                onClick={() => onOpenLightbox(message.generatedImageUri!)}
              />
              <button
                onClick={() => onOpenLightbox(message.generatedImageUri!)}
                className="absolute right-2 top-2 rounded-lg bg-black/60 p-1.5 text-white backdrop-blur-xs transition hover:bg-black/80"
                title="Expand image"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Message Markdown Body */}
        {message.content && (
          <div className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="mb-2.5 last:mb-0">{children}</p>,
                code: ({ node, inline, className, children, ...props }: any) => {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline ? (
                    <div className="my-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 text-slate-100">
                      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-1.5 text-[11px] font-mono text-slate-400">
                        <span>{match ? match[1] : 'code'}</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
                          }}
                          className="flex items-center gap-1 hover:text-white transition"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed">
                        <code>{children}</code>
                      </pre>
                    </div>
                  ) : (
                    <code
                      className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-indigo-600 dark:bg-slate-800 dark:text-indigo-300"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
                ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5">{children}</ul>,
                ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-5">{children}</ol>,
                blockquote: ({ children }) => (
                  <blockquote className="my-3 border-l-4 border-indigo-500 bg-indigo-50/50 py-2 pl-4 italic text-slate-700 dark:bg-indigo-950/30 dark:text-slate-300">
                    {children}
                  </blockquote>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {/* Grounding Sources (Google Search) */}
        {message.groundingSources && message.groundingSources.length > 0 && (
          <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 dark:border-indigo-900/40 dark:bg-indigo-950/30">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-indigo-900 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Verified Search Sources</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {message.groundingSources.map((source, idx) => (
                <a
                  key={idx}
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200/80 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100/80 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-slate-800"
                >
                  <span className="max-w-[180px] truncate">{source.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Message Error State */}
        {message.error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 p-2.5 text-xs font-medium text-red-600 dark:bg-red-950/50 dark:text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{message.error}</span>
          </div>
        )}

        {/* Message Action Bar (Copy, TTS Audio) */}
        {!isUser && message.content && (
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-xs text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-500 font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              onClick={handleToggleTTS}
              disabled={isLoadingAudio}
              className="inline-flex items-center gap-1 text-xs text-slate-400 transition hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-50"
            >
              {isLoadingAudio ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                  <span>Generating Voice...</span>
                </>
              ) : isPlayingAudio ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-indigo-500" />
                  <span className="text-indigo-500 font-medium">Pause</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </>
              )}
            </button>

            {audioError && <span className="text-[11px] text-red-500">{audioError}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
