import React, { useState } from 'react';
import { GeneratedImageItem } from '../types';
import { Download, Maximize2, Trash2, Send, Search, Image as ImageIcon } from 'lucide-react';

interface GalleryViewProps {
  items: GeneratedImageItem[];
  onOpenModal: (url: string, prompt: string) => void;
  onSendToChat: (item: GeneratedImageItem) => void;
  onDeleteItem: (id: string) => void;
  onClearGallery: () => void;
  onGoToStudio: () => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  items,
  onOpenModal,
  onSendToChat,
  onDeleteItem,
  onClearGallery,
  onGoToStudio,
}) => {
  const [search, setSearch] = useState('');

  const filtered = items.filter((item) =>
    item.prompt.toLowerCase().includes(search.toLowerCase()) ||
    item.style.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-[#090a0f] overflow-y-auto p-6 sm:p-8">
      <div className="max-w-6xl mx-auto w-full">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-900">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white mb-1">
              Generated Visual Creations
            </h1>
            <p className="text-xs text-slate-400">
              Browse, inspect, and export all assets synthesized by LE FLOU.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search visual prompts..."
                className="bg-slate-900/80 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-indigo-500/60 w-48 sm:w-60"
              />
            </div>

            {items.length > 0 && (
              <button
                onClick={onClearGallery}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-red-400 hover:bg-slate-900 rounded-lg border border-slate-800 transition-colors"
              >
                Clear Gallery
              </button>
            )}
          </div>
        </div>

        {/* Gallery Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center max-w-sm mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4 text-indigo-400">
              <ImageIcon className="w-8 h-8" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-1">No Creations Found</h3>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Generate digital images with LE FLOU to build your personal visual collection.
            </p>
            <button
              onClick={onGoToStudio}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
            >
              Open Image Studio
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pt-6">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-xl overflow-hidden border border-slate-800/80 bg-slate-950 flex flex-col hover:border-slate-700 transition-all shadow-md"
              >
                {/* Thumbnail */}
                <div
                  onClick={() => onOpenModal(item.url, item.prompt)}
                  className="relative aspect-square overflow-hidden bg-slate-900 cursor-pointer"
                >
                  <img
                    src={item.url}
                    alt={item.prompt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenModal(item.url, item.prompt);
                      }}
                      className="p-1.5 bg-slate-950/80 hover:bg-slate-900 text-white rounded-md backdrop-blur-xs"
                      title="Inspect"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <a
                      href={item.url}
                      download={`nexa_${item.id}.png`}
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 bg-slate-950/80 hover:bg-slate-900 text-white rounded-md backdrop-blur-xs"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Info Card */}
                <div className="p-3 flex flex-col justify-between flex-1">
                  <p className="text-xs text-slate-300 font-medium line-clamp-2 mb-2" title={item.prompt}>
                    "{item.prompt}"
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-900">
                    <span className="font-mono">{item.aspectRatio} · {item.style}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onSendToChat(item)}
                        className="p-1 text-slate-400 hover:text-indigo-400 rounded hover:bg-slate-900"
                        title="Send into Chat"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="p-1 text-slate-400 hover:text-red-400 rounded hover:bg-slate-900"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
