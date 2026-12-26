import React, { useRef } from 'react';
import { RefreshCw, Trash2, ZoomIn, RotateCcw, X, Move } from 'lucide-react';

const DEFAULT_ADJ = { zoom: 1, x: 50, y: 50 };

export default function PhotoToolbar({
  selectedPhoto,
  adjustment,
  onReplace,
  onRemove,
  onAdjust,
  onAdjustCommit,
  onResetAdjustment,
  onClose,
}) {
  const fileRef = useRef(null);
  if (!selectedPhoto) return null;

  const adj = adjustment || DEFAULT_ADJ;
  const zoomPercent = Math.round(adj.zoom * 100);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onReplace(selectedPhoto.slotId, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="z-30 max-w-full flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-3 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-stone-200 shadow-[0_8px_30px_rgba(24,24,24,0.08)] text-[#181818]"
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      {/* Active Slot Name */}
      <div className="flex items-center gap-1.5 pr-2 border-r border-stone-200">
        <Move className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        <span className="text-xs font-bold tracking-tight max-w-[130px] truncate">
          {selectedPhoto.label}
        </span>
      </div>

      {/* Replace / Remove */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold transition"
        >
          <RefreshCw className="w-3 h-3" />
          Replace
        </button>
        <button
          type="button"
          onClick={() => onRemove(selectedPhoto.slotId)}
          title="Remove photo"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition"
        >
          <Trash2 className="w-3 h-3" />
          <span className="hidden sm:inline">Remove</span>
        </button>
      </div>

      {/* Zoom Slider (100% – 250%) */}
      <div className="flex items-center gap-1.5 pl-2 border-l border-stone-200">
        <ZoomIn className="w-3.5 h-3.5 text-stone-500 shrink-0" />
        <input
          type="range"
          min={100}
          max={250}
          step={1}
          value={zoomPercent}
          onChange={(e) =>
            onAdjust(selectedPhoto.slotId, {
              ...adj,
              zoom: Number(e.target.value) / 100,
            })
          }
          onMouseUp={onAdjustCommit}
          onTouchEnd={onAdjustCommit}
          aria-label="Photo zoom"
          className="w-20 sm:w-24 accent-[#181818] cursor-pointer"
        />
        <span className="text-[11px] font-bold tabular-nums w-9 text-stone-600">
          {zoomPercent}%
        </span>
      </div>

      {/* Pan X / Y Compact Sliders */}
      <div className="hidden md:flex items-center gap-2 pl-2 border-l border-stone-200">
        <label className="flex items-center gap-1 text-[11px] font-semibold text-stone-500">
          <span>X</span>
          <input
            type="range"
            min={0}
            max={100}
            value={adj.x}
            onChange={(e) =>
              onAdjust(selectedPhoto.slotId, {
                ...adj,
                x: Number(e.target.value),
              })
            }
            onMouseUp={onAdjustCommit}
            onTouchEnd={onAdjustCommit}
            aria-label="Horizontal pan"
            className="w-14 accent-[#181818] cursor-pointer"
          />
        </label>
        <label className="flex items-center gap-1 text-[11px] font-semibold text-stone-500">
          <span>Y</span>
          <input
            type="range"
            min={0}
            max={100}
            value={adj.y}
            onChange={(e) =>
              onAdjust(selectedPhoto.slotId, {
                ...adj,
                y: Number(e.target.value),
              })
            }
            onMouseUp={onAdjustCommit}
            onTouchEnd={onAdjustCommit}
            aria-label="Vertical pan"
            className="w-14 accent-[#181818] cursor-pointer"
          />
        </label>
      </div>

      {/* Reset & Close */}
      <div className="flex items-center gap-1 pl-1 border-l border-stone-200">
        <button
          type="button"
          onClick={() => onResetAdjustment(selectedPhoto.slotId)}
          title="Reset zoom and crop"
          className="p-1.5 rounded-lg text-stone-500 hover:text-[#181818] hover:bg-stone-100 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          title="Done editing photo"
          className="p-1.5 rounded-lg text-stone-500 hover:text-[#181818] hover:bg-stone-100 transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
