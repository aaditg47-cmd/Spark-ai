import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Paperclip,
  Globe,
  Sparkles,
  X,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (
    content: string,
    imageAttachment?: { data: string; mimeType: string },
    enableWebSearch?: boolean,
    isImageGenMode?: boolean
  ) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
}) => {
  const [prompt, setPrompt] = useState('');
  const [enableWebSearch, setEnableWebSearch] = useState(false);
  const [isImageGenMode, setIsImageGenMode] = useState(false);
  const [attachedImage, setAttachedImage] = useState<{
    data: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        200
      )}px`;
    }
  }, [prompt]);

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setAttachedImage({
        data: result,
        mimeType: file.type,
        previewUrl: result,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageFile(file);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!prompt.trim() && !attachedImage) || isLoading) return;

    onSendMessage(
      prompt.trim(),
      attachedImage
        ? { data: attachedImage.data, mimeType: attachedImage.mimeType }
        : undefined,
      enableWebSearch,
      isImageGenMode
    );

    setPrompt('');
    setAttachedImage(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="sticky bottom-0 z-10 border-t border-slate-200/80 bg-white/90 p-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:p-4">
      <div className="mx-auto max-w-4xl space-y-2">
        {/* Attachment preview bar */}
        {attachedImage && (
          <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 p-2 dark:border-indigo-900 dark:bg-indigo-950/40">
            <img
              src={attachedImage.previewUrl}
              alt="Attachment Preview"
              className="h-12 w-12 rounded-lg object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-indigo-950 dark:text-indigo-200 truncate">
                Image attached for Vision Analysis
              </p>
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400">
                Gemini 3.6 will inspect this visual input
              </p>
            </div>
            <button
              onClick={() => setAttachedImage(null)}
              className="rounded-lg p-1 text-indigo-500 hover:bg-indigo-100 dark:hover:bg-indigo-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Input Card Container */}
        <form
          onSubmit={handleSubmit}
          className="relative flex flex-col rounded-2xl border border-slate-200 bg-slate-50/50 p-2 shadow-xs transition-all focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-800/40 dark:focus-within:border-indigo-500 dark:focus-within:bg-slate-900"
        >
          {/* Main Text Area */}
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isImageGenMode
                ? 'Describe the image you want Gemini to create...'
                : 'Ask Gemini anything, paste code, or request an explanation...'
            }
            rows={1}
            className="w-full resize-none bg-transparent px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden dark:text-slate-100 dark:placeholder-slate-500"
          />

          {/* Action Toolbar */}
          <div className="flex items-center justify-between border-t border-slate-200/60 pt-2 dark:border-slate-700/50">
            {/* Left Mode Toggles */}
            <div className="flex flex-wrap items-center gap-1.5 px-1">
              {/* File Attachment Input */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                id="btn-attach-file"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-700/60"
                title="Upload image for Gemini Vision analysis"
              >
                <Paperclip className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Attach Image</span>
              </button>

              {/* Web Search Grounding Toggle */}
              <button
                type="button"
                id="btn-toggle-web-search"
                onClick={() => {
                  setEnableWebSearch(!enableWebSearch);
                  if (isImageGenMode) setIsImageGenMode(false);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  enableWebSearch
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                    : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-700/60'
                }`}
                title="Search web in real-time with Google Grounding"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Web Grounding</span>
              </button>

              {/* Image Generation Toggle */}
              <button
                type="button"
                id="btn-toggle-image-gen"
                onClick={() => {
                  setIsImageGenMode(!isImageGenMode);
                  if (enableWebSearch) setEnableWebSearch(false);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  isImageGenMode
                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                    : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-700/60'
                }`}
                title="Switch to AI Image Generation mode"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Generate Image</span>
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              id="btn-send-message"
              disabled={(!prompt.trim() && !attachedImage) || isLoading}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs transition hover:bg-indigo-500 disabled:opacity-40 active:scale-95"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>
        </form>

        <p className="text-center text-[11px] text-slate-400">
          Powered by Google Gemini 3.6 Flash • Responses are generated on server
        </p>
      </div>
    </div>
  );
};
