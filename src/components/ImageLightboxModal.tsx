import React from 'react';
import { X, Download, Maximize2 } from 'lucide-react';

interface ImageLightboxModalProps {
  imageUrl: string | null;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  imageUrl,
  onClose,
}) => {
  if (!imageUrl) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `ai-studio-image-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-2xl bg-slate-900 p-2 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Controls Bar */}
        <div className="absolute right-4 top-4 z-10 flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-slate-800"
            title="Download image"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </button>
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-900/80 p-1.5 text-white backdrop-blur-md transition hover:bg-slate-800"
            title="Close viewer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Image Display */}
        <img
          src={imageUrl}
          alt="Expanded preview"
          className="max-h-[85vh] max-w-[85vw] rounded-xl object-contain"
        />
      </div>
    </div>
  );
};
