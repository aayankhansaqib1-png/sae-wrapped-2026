import React, { useRef, useState } from 'react';
import { ImagePlus, Move } from 'lucide-react';
import { NEO_INK } from '../data/wrappedData';

const DEFAULT_ADJ = { zoom: 1, x: 50, y: 50 };

export default function PhotoSlot({
  slotId,
  label = 'Add Photo',
  imageSrc,
  adjustment,
  isSelected = false,
  onSelectPhoto,
  onUpload,
  onAdjust,
  onAdjustCommit,
  slotBg = '#E8D8A3',
  canvasBg = '#D96C53',
  className = 'rounded-2xl',
  compact = false,
  interactive = true,
}) {
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const dragStateRef = useRef(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const adj = adjustment || DEFAULT_ADJ;

  const processFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpload?.(slotId, reader.result);
        onSelectPhoto?.({ slotId, label });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    if (!interactive) return;
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingFile) setIsDraggingFile(true);
  };

  const handleDragLeave = (e) => {
    if (!interactive) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(false);
  };

  const handleDrop = (e) => {
    if (!interactive) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(false);
    const file = e.dataTransfer?.files?.[0];
    processFile(file);
  };

  const handleClick = (e) => {
    if (!interactive) return;
    e.stopPropagation();
    if (!imageSrc) {
      inputRef.current?.click();
    } else {
      onSelectPhoto?.({ slotId, label });
    }
  };

  const handlePointerDown = (e) => {
    if (!interactive || !imageSrc) return;
    if (e.button !== 0) return;
    e.stopPropagation();
    onSelectPhoto?.({ slotId, label });

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initX: adj.x,
      initY: adj.y,
      width: rect.width,
      height: rect.height,
      moved: false,
    };
    setIsPanning(true);
  };

  const handlePointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      drag.moved = true;
    }
    const sensitivity = 100 / Math.max(0.75, adj.zoom * 0.7);
    const nextX = Math.max(
      0,
      Math.min(100, Math.round(drag.initX - (dx / drag.width) * sensitivity))
    );
    const nextY = Math.max(
      0,
      Math.min(100, Math.round(drag.initY - (dy / drag.height) * sensitivity))
    );
    onAdjust?.(slotId, { ...adj, x: nextX, y: nextY });
  };

  const handlePointerUp = (e) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    dragStateRef.current = null;
    setIsPanning(false);
    if (drag.moved) {
      onAdjustCommit?.();
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          if (!imageSrc) {
            inputRef.current?.click();
          } else {
            onSelectPhoto?.({ slotId, label });
          }
        }
      }}
      style={{
        backgroundColor: imageSrc ? NEO_INK.ink : slotBg,
        borderColor: imageSrc
          ? NEO_INK.ink
          : isDraggingFile
          ? NEO_INK.ink
          : 'rgba(24, 24, 24, 0.45)',
        borderWidth: imageSrc ? '2px' : '1.5px',
        borderStyle: imageSrc ? 'solid' : 'dashed',
      }}
      className={`group relative overflow-hidden select-none transition-colors duration-150 ${
        interactive
          ? imageSrc
            ? isPanning
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-pointer'
          : ''
      } ${className}`}
    >
      {interactive && (
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          data-export-ignore="true"
        />
      )}

      {imageSrc ? (
        <>
          <img
            src={imageSrc}
            alt={label}
            className="w-full h-full object-cover block pointer-events-none"
            style={{
              objectPosition: `${adj.x}% ${adj.y}%`,
              transform: `scale(${adj.zoom})`,
              transformOrigin: `${adj.x}% ${adj.y}%`,
            }}
            draggable={false}
          />

          {/* Selection & Drag Framing Affordance (strictly ignored during PNG export) */}
          {interactive && (
            <div
              data-export-ignore="true"
              className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity ${
                isSelected
                  ? 'opacity-100 ring-2 ring-inset ring-[#2563EB]'
                  : 'opacity-0 group-hover:opacity-100 ring-2 ring-inset ring-[#2563EB]/70'
              }`}
            >
              <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#181818]/85 text-white text-[9px] font-semibold shadow">
                <Move className="w-2.5 h-2.5" />
                {isSelected ? 'Drag to pan' : 'Click to adjust'}
              </span>
            </div>
          )}
        </>
      ) : (
        <div
          data-export-ignore="true"
          className="w-full h-full flex flex-col items-center justify-center text-center px-2.5 py-2 gap-1 text-[#181818]"
        >
          <div
            className={`rounded-full flex items-center justify-center ${
              compact ? 'w-7 h-7' : 'w-8 h-8'
            }`}
            style={{
              backgroundColor: `${canvasBg}38`,
              color: NEO_INK.ink,
            }}
          >
            <ImagePlus className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          </div>
          <span
            className={`font-bold leading-tight tracking-tight opacity-85 ${
              compact ? 'text-[9.5px]' : 'text-[10.5px]'
            }`}
          >
            {label}
          </span>
          {!compact && interactive && (
            <span className="text-[8.5px] uppercase tracking-wider opacity-55 font-semibold">
              Click or drop photo
            </span>
          )}
        </div>
      )}
    </div>
  );
}
