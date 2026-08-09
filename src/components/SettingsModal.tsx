import React from 'react';
import { X, Sliders, Volume2, Sparkles, RefreshCw } from 'lucide-react';
import { TTSVoice } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  systemInstruction: string;
  onUpdateSystemInstruction: (instruction: string) => void;
  temperature: number;
  onUpdateTemperature: (temp: number) => void;
  selectedVoice: TTSVoice;
  onUpdateVoice: (voice: TTSVoice) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  systemInstruction,
  onUpdateSystemInstruction,
  temperature,
  onUpdateTemperature,
  selectedVoice,
  onUpdateVoice,
}) => {
  if (!isOpen) return null;

  const voices: { name: TTSVoice; desc: string }[] = [
    { name: 'Kore', desc: 'Balanced & natural' },
    { name: 'Puck', desc: 'Warm & conversational' },
    { name: 'Fenrir', desc: 'Deep & authoritative' },
    { name: 'Zephyr', desc: 'Light & energetic' },
    { name: 'Charon', desc: 'Calm & composed' },
  ];

  const presets = [
    {
      label: 'Helpful AI Assistant',
      value: 'You are a highly capable, articulate, and friendly AI Assistant. Provide helpful, accurate, well-formatted markdown responses.',
    },
    {
      label: 'Expert Software Engineer',
      value: 'You are a Principal Software Architect. Output idiomatic, efficient code with clear comments, security considerations, and edge case handling.',
    },
    {
      label: 'Executive Briefing Specialist',
      value: 'You are an executive assistant. Be extremely concise, direct, and structured with bullet points and key takeaways.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              AI Settings & Behavior
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Controls */}
        <div className="mt-5 space-y-5">
          {/* System Instructions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                System Persona / Instructions
              </label>
              <div className="flex gap-1.5">
                {presets.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onUpdateSystemInstruction(p.value)}
                    className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-indigo-950 dark:hover:text-indigo-300"
                  >
                    {p.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              value={systemInstruction}
              onChange={(e) => onUpdateSystemInstruction(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
            />
          </div>

          {/* Temperature Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Creativity (Temperature)
              </label>
              <span className="text-xs font-mono font-medium text-indigo-600 dark:text-indigo-400">
                {temperature}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={temperature}
              onChange={(e) => onUpdateTemperature(parseFloat(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>Precise & Deterministic (0.0)</span>
              <span>Balanced (0.7)</span>
              <span>Creative (1.0)</span>
            </div>
          </div>

          {/* Voice Selector */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 block">
              Text-to-Speech Voice
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {voices.map((v) => (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => onUpdateVoice(v.name)}
                  className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                    selectedVoice === v.name
                      ? 'border-indigo-500 bg-indigo-50/80 ring-1 ring-indigo-500 dark:bg-indigo-950/50'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/40'
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {v.name}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {v.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
