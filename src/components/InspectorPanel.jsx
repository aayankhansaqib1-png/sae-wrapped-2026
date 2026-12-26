import React from 'react';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Minus,
  Plus,
  RotateCcw,
  Type,
  Image as ImageIcon,
  Palette,
  RefreshCw,
  Trash2,
  X,
  MousePointerClick,
} from 'lucide-react';
import { RETRO_PALETTE_PRESETS } from '../data/wrappedData';

const LINE_HEIGHT_PRESETS = [
  { id: 'tight', label: 'Tight', value: 0.96 },
  { id: 'normal', label: 'Normal', value: 1.25 },
  { id: 'relaxed', label: 'Relaxed', value: 1.5 },
];

function getSlidePhotoSlots(slide) {
  switch (slide.type) {
    case 'collabs':
    case 'solo':
      return slide.items.map((i) => ({ id: i.photoSlot, label: i.slotLabel }));
    case 'formal':
    case 'informal':
      return slide.cards.map((c) => ({ id: c.photoSlot, label: c.slotLabel }));
    case 'welcome':
      return slide.photos.map((p) => ({ id: p.photoSlot, label: p.slotLabel }));
    case 'handover':
      return [
        { id: slide.outgoing.photoSlot, label: slide.outgoing.slotLabel },
        { id: slide.incoming.photoSlot, label: slide.incoming.slotLabel },
      ];
    case 'top5':
      return [{ id: slide.heroPhoto.photoSlot, label: slide.heroPhoto.slotLabel }];
    default:
      return [];
  }
}

export default function InspectorPanel({
  isOpen,
  onClose,
  slide,
  selectedText,
  textStyle,
  onUpdateTextStyle,
  onResetTextStyle,
  selectedPhoto,
  photoAdjustment,
  photos,
  onSelectPhoto,
  onUploadPhoto,
  onRemovePhoto,
  onAdjustPhoto,
  onAdjustCommit,
  onResetPhotoAdjustment,
  onApplyPalette,
  onUpdatePaletteColor,
  onResetSlide,
  onClearSelection,
}) {
  if (!isOpen || !slide) return null;

  const photoSlots = getSlidePhotoSlots(slide);
  const currentFontSize = selectedText
    ? Math.max(8, Math.round(selectedText.baseFontSize + (textStyle?.fontSizeOffset || 0)))
    : null;
  const currentAlign = textStyle?.textAlign ?? selectedText?.defaultAlign ?? 'left';
  const currentLineHeight = textStyle?.lineHeight ?? selectedText?.defaultLineHeight ?? 1.25;
  const adj = photoAdjustment || { zoom: 1, x: 50, y: 50 };

  const handleQuickUpload = (slotId, label, e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadPhoto(slotId, reader.result);
        onSelectPhoto({ slotId, label });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <aside
      onClick={(e) => e.stopPropagation()}
      className="w-[310px] sm:w-[325px] shrink-0 bg-white/95 backdrop-blur-md border-l border-stone-200/90 flex flex-col h-full z-30 text-[#181818]"
    >
      {/* Inspector Header */}
      <div className="px-4 py-3.5 border-b border-stone-200/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-3 h-3 rounded-full shrink-0 border border-[#181818]"
            style={{ backgroundColor: slide.palette.bg }}
          />
          <div className="min-w-0">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#181818] truncate">
              Inspector • Slide 0{slide.number}
            </h2>
            <p className="text-[11px] text-stone-500 truncate">
              {selectedText
                ? `Text: ${selectedText.label}`
                : selectedPhoto
                ? `Photo: ${selectedPhoto.label}`
                : slide.shortTitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="Hide inspector"
          className="p-1.5 rounded-lg text-stone-400 hover:text-[#181818] hover:bg-stone-100 transition lg:hidden"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Contextual Controls */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* 1. CONTEXTUAL TEXT CONTROLS */}
        {selectedText ? (
          <section className="space-y-3.5 p-3.5 rounded-2xl bg-[#F7F7F5] border border-stone-200/90">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-blue-600" />
                <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#181818]">
                  Text Controls
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onResetTextStyle(selectedText.key)}
                  title="Reset text formatting"
                  className="text-[10.5px] font-semibold text-stone-500 hover:text-[#181818] px-1.5 py-0.5 rounded hover:bg-stone-200/70 transition"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={onClearSelection}
                  title="Deselect"
                  className="p-1 rounded text-stone-400 hover:text-[#181818] hover:bg-stone-200/70 transition"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Direct Content Mirror */}
            <label className="block space-y-1">
              <span className="text-[10.5px] font-semibold text-stone-500">
                {selectedText.label}
              </span>
              {selectedText.multiline ? (
                <textarea
                  rows={3}
                  value={selectedText.value}
                  onChange={(e) => selectedText.onChange?.(e.target.value)}
                  className="w-full rounded-xl bg-white border border-stone-200 px-2.5 py-2 text-xs font-medium text-[#181818] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 resize-none"
                />
              ) : (
                <input
                  type="text"
                  value={selectedText.value}
                  onChange={(e) => selectedText.onChange?.(e.target.value)}
                  className="w-full rounded-xl bg-white border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-[#181818] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                />
              )}
            </label>

            {/* Font Size Stepper (- / +) */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-stone-600">
                Font Size
              </span>
              <div className="inline-flex items-center bg-white border border-stone-200 rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateTextStyle(selectedText.key, {
                      fontSizeOffset: (textStyle?.fontSizeOffset || 0) - 1,
                    })
                  }
                  aria-label="Decrease font size"
                  className="p-1.5 rounded-lg hover:bg-stone-100 text-[#181818] transition"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2.5 text-xs font-bold tabular-nums min-w-[48px] text-center">
                  {currentFontSize}px
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateTextStyle(selectedText.key, {
                      fontSizeOffset: (textStyle?.fontSizeOffset || 0) + 1,
                    })
                  }
                  aria-label="Increase font size"
                  className="p-1.5 rounded-lg hover:bg-stone-100 text-[#181818] transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Line Height Toggle */}
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-stone-600">
                Line Height
              </span>
              <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-xl border border-stone-200">
                {LINE_HEIGHT_PRESETS.map((lh) => {
                  const isActive = Math.abs(currentLineHeight - lh.value) < 0.08;
                  return (
                    <button
                      key={lh.id}
                      type="button"
                      onClick={() =>
                        onUpdateTextStyle(selectedText.key, {
                          lineHeight: lh.value,
                        })
                      }
                      className={`py-1 rounded-lg text-[11px] font-semibold transition ${
                        isActive
                          ? 'bg-[#181818] text-white'
                          : 'text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {lh.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Text Align */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-stone-600">
                Alignment
              </span>
              <div className="inline-flex items-center gap-1 bg-white p-1 rounded-xl border border-stone-200">
                {[
                  { id: 'left', icon: AlignLeft, label: 'Align left' },
                  { id: 'center', icon: AlignCenter, label: 'Align center' },
                  { id: 'right', icon: AlignRight, label: 'Align right' },
                ].map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    type="button"
                    aria-label={label}
                    onClick={() =>
                      onUpdateTextStyle(selectedText.key, { textAlign: id })
                    }
                    className={`p-1.5 rounded-lg transition ${
                      currentAlign === id
                        ? 'bg-[#181818] text-white'
                        : 'text-stone-500 hover:bg-stone-100 hover:text-[#181818]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          </section>
        ) : selectedPhoto && photos[selectedPhoto.slotId] ? (
          /* 1B. CONTEXTUAL PHOTO CONTROLS */
          <section className="space-y-3.5 p-3.5 rounded-2xl bg-[#F7F7F5] border border-stone-200/90">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#181818]">
                  Photo Framing
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onResetPhotoAdjustment(selectedPhoto.slotId)}
                className="text-[10.5px] font-semibold text-stone-500 hover:text-[#181818] px-1.5 py-0.5 rounded hover:bg-stone-200/70 transition"
              >
                Reset Crop
              </button>
            </div>

            <div className="text-xs font-semibold text-stone-700 truncate">
              {selectedPhoto.label}
            </div>

            <div className="space-y-2.5">
              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-stone-600">
                  <span>Zoom</span>
                  <span className="tabular-nums">{Math.round(adj.zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={250}
                  value={Math.round(adj.zoom * 100)}
                  onChange={(e) =>
                    onAdjustPhoto(selectedPhoto.slotId, {
                      ...adj,
                      zoom: Number(e.target.value) / 100,
                    })
                  }
                  onMouseUp={onAdjustCommit}
                  onTouchEnd={onAdjustCommit}
                  className="w-full accent-[#181818] cursor-pointer"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-stone-600">
                    <span>Pan X</span>
                    <span className="tabular-nums">{adj.x}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={adj.x}
                    onChange={(e) =>
                      onAdjustPhoto(selectedPhoto.slotId, {
                        ...adj,
                        x: Number(e.target.value),
                      })
                    }
                    onMouseUp={onAdjustCommit}
                    onTouchEnd={onAdjustCommit}
                    className="w-full accent-[#181818] cursor-pointer"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-stone-600">
                    <span>Pan Y</span>
                    <span className="tabular-nums">{adj.y}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={adj.y}
                    onChange={(e) =>
                      onAdjustPhoto(selectedPhoto.slotId, {
                        ...adj,
                        y: Number(e.target.value),
                      })
                    }
                    onMouseUp={onAdjustCommit}
                    onTouchEnd={onAdjustCommit}
                    className="w-full accent-[#181818] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-xs font-semibold transition">
                <RefreshCw className="w-3.5 h-3.5" />
                Replace
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleQuickUpload(selectedPhoto.slotId, selectedPhoto.label, e)
                  }
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => onRemovePhoto(selectedPhoto.slotId)}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </section>
        ) : (
          <div className="p-3.5 rounded-2xl bg-[#F7F7F5] border border-dashed border-stone-300 flex items-start gap-2.5 text-stone-600">
            <MousePointerClick className="w-4 h-4 mt-0.5 shrink-0 text-stone-500" />
            <p className="text-[11.5px] leading-relaxed">
              <strong className="text-[#181818]">Click any text</strong> on the
              slide to edit, resize, or align it.{' '}
              <strong className="text-[#181818]">Click any photo</strong> to
              upload, zoom, or drag to reframe.
            </p>
          </div>
        )}

        {/* 2. SLIDE STYLE CONTROLS (7 Retro Presets + Custom Pickers + Reset) */}
        <section className="space-y-3.5 pt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-stone-600" />
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#181818]">
                Slide Palette
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onResetSlide(slide.id)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-[#181818] px-2 py-1 rounded-lg hover:bg-stone-100 transition"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Slide
            </button>
          </div>

          {/* 7 Preset Retro Palettes */}
          <div className="grid grid-cols-2 gap-1.5">
            {RETRO_PALETTE_PRESETS.map((preset) => {
              const isCurrent =
                slide.palette.bg.toLowerCase() === preset.bg.toLowerCase() &&
                slide.palette.card.toLowerCase() === preset.card.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPalette(slide.id, preset)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition ${
                    isCurrent
                      ? 'bg-[#181818] text-white border-[#181818]'
                      : 'bg-white hover:bg-stone-50 text-[#181818] border-stone-200'
                  }`}
                >
                  <span className="flex -space-x-1 shrink-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#181818]"
                      style={{ backgroundColor: preset.bg }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#181818]"
                      style={{ backgroundColor: preset.card }}
                    />
                  </span>
                  <span className="text-[11px] font-semibold truncate">
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom Color Pickers (Canvas / Card / Circle) */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { key: 'bg', label: 'Canvas' },
              { key: 'card', label: 'Card' },
              { key: 'circle', label: 'Circle' },
            ].map(({ key, label }) => (
              <label
                key={key}
                className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#F7F7F5] border border-stone-200 cursor-pointer hover:border-stone-400 transition"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  {label}
                </span>
                <div className="relative w-8 h-8 rounded-full border-2 border-[#181818] overflow-hidden">
                  <input
                    type="color"
                    value={slide.palette[key]}
                    onChange={(e) =>
                      onUpdatePaletteColor(slide.id, key, e.target.value)
                    }
                    className="absolute inset-[-6px] w-12 h-12 cursor-pointer border-0"
                  />
                </div>
                <span className="text-[9.5px] font-mono font-semibold text-stone-600 uppercase">
                  {slide.palette[key]}
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* 3. QUICK PHOTO SLOTS LIST FOR ACTIVE SLIDE */}
        <section className="space-y-2 pt-3 border-t border-stone-200/80">
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
            Slide Photo Slots ({photoSlots.filter((s) => photos[s.id]).length}/
            {photoSlots.length})
          </h3>
          <div className="space-y-1.5">
            {photoSlots.map((slot) => {
              const hasPhoto = Boolean(photos[slot.id]);
              const isSel = selectedPhoto?.slotId === slot.id;
              return (
                <div
                  key={slot.id}
                  onClick={() => hasPhoto && onSelectPhoto({ slotId: slot.id, label: slot.label })}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border transition ${
                    isSel
                      ? 'bg-blue-50/70 border-blue-400'
                      : 'bg-[#F7F7F5] border-stone-200/80 hover:border-stone-300'
                  } ${hasPhoto ? 'cursor-pointer' : ''}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {hasPhoto ? (
                      <img
                        src={photos[slot.id]}
                        alt={slot.label}
                        className="w-7 h-7 rounded-lg object-cover border border-[#181818] shrink-0"
                      />
                    ) : (
                      <span
                        className="w-7 h-7 rounded-lg border border-dashed border-stone-400 flex items-center justify-center shrink-0"
                        style={{ backgroundColor: slide.palette.circle }}
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-stone-600" />
                      </span>
                    )}
                    <span className="text-xs font-semibold text-[#181818] truncate">
                      {slot.label}
                    </span>
                  </div>

                  <label
                    onClick={(e) => e.stopPropagation()}
                    className="cursor-pointer shrink-0 px-2.5 py-1 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 text-[11px] font-semibold text-[#181818] transition"
                  >
                    {hasPhoto ? 'Change' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleQuickUpload(slot.id, slot.label, e)}
                      className="hidden"
                    />
                  </label>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
