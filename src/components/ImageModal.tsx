import React from 'react';
import { X, Download } from 'lucide-react';

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
  prompt: string;
}

export const ImageModal: React.FC<ImageModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  prompt,
}) => {
  if (!isOpen || !imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar */}
        <div className="w-full flex items-center justify-between pb-3 text-white">
          <p className="text-xs sm:text-sm font-medium text-slate-300 truncate max-w-lg">
            "{prompt}"
          </p>
          <div className="flex items-center gap-2">
            <a
              href={imageUrl}
              download={`nexa_view_${Date.now()}.png`}
              className="p-2 bg-slate-900/90 hover:bg-slate-800 text-white rounded-lg border border-slate-700 transition-colors"
              title="Download image"
            >
              <Download className="w-4 h-4" />
            </a>
            <button
              onClick={onClose}
              className="p-2 bg-slate-900/90 hover:bg-slate-800 text-white rounded-lg border border-slate-700 transition-colors"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Image Display */}
        <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/90 shadow-2xl max-h-[80vh] flex items-center justify-center">
          <img
            src={imageUrl}
            alt={prompt}
            referrerPolicy="no-referrer"
            className="w-full h-auto max-h-[78vh] object-contain"
          />
        </div>
      </div>
    </div>
  );
};
