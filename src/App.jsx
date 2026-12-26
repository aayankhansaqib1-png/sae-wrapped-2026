import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FolderArchive,
  SlidersHorizontal,
  Loader2,
  CheckCircle2,
  Smartphone,
  Square,
  Undo2,
  Redo2,
  Save,
  FolderOpen,
  Check,
} from 'lucide-react';
import { ASPECT_RATIOS, INITIAL_WRAPPED_DATA } from './data/wrappedData';
import SlideRenderer from './components/slides/SlideRenderer';
import PhotoToolbar from './components/PhotoToolbar';
import InspectorPanel from './components/InspectorPanel';
import {
  exportSlideElementToPng,
  exportAllSlidesToZip,
} from './utils/exportPng';
import { exportWrappedToPptx } from './utils/exportPptx';
import {
  loadWorkspaceFromIndexedDb,
  saveWorkspaceToIndexedDb,
  exportProjectJsonFile,
  parseProjectJsonFile,
} from './utils/projectStorage';

const MAX_HISTORY = 40;
const DEFAULT_PHOTO_ADJ = { zoom: 1, x: 50, y: 50 };

function getPhotoSlotsForSlide(slide) {
  switch (slide.type) {
    case 'collabs':
    case 'solo':
      return slide.items.map((i) => i.photoSlot);
    case 'formal':
    case 'informal':
      return slide.cards.map((c) => c.photoSlot);
    case 'welcome':
      return slide.photos.map((p) => p.photoSlot);
    case 'handover':
      return [slide.outgoing.photoSlot, slide.incoming.photoSlot];
    case 'top5':
      return [slide.heroPhoto.photoSlot];
    default:
      return [];
  }
}

function getValueForTextKey(slides, textKey) {
  if (!textKey) return '';
  const parts = textKey.split(':');
  const slideId = parts[0];
  const slide = slides.find((s) => s.id === slideId);
  if (!slide) return '';

  if (parts.length === 2) {
    return slide[parts[1]] ?? '';
  }
  if (parts[1].startsWith('item-')) {
    const idx = Number(parts[1].replace('item-', ''));
    return slide.items?.[idx]?.[parts[2]] ?? '';
  }
  if (parts[1].startsWith('card-')) {
    const idx = Number(parts[1].replace('card-', ''));
    return slide.cards?.[idx]?.[parts[2]] ?? '';
  }
  if (parts[1].startsWith('highlight-')) {
    const idx = Number(parts[1].replace('highlight-', ''));
    return slide.highlights?.[idx] ?? '';
  }
  if (parts[1] === 'outgoing' || parts[1] === 'incoming') {
    return slide[parts[1]]?.[parts[2]] ?? '';
  }
  if (parts[1].startsWith('mem-')) {
    const idx = Number(parts[1].replace('mem-', ''));
    return slide.memories?.[idx]?.[parts[2]] ?? '';
  }
  return '';
}

export default function App() {
  const [slides, setSlides] = useState(() =>
    structuredClone(INITIAL_WRAPPED_DATA)
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [aspectRatio, setAspectRatio] = useState('post');
  const [photos, setPhotos] = useState({});
  const [photoAdjustments, setPhotoAdjustments] = useState({});
  const [textStyles, setTextStyles] = useState({});

  // Studio UI selection & responsive inspector state
  const [selectedTextMeta, setSelectedTextMeta] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isMobileInspectorOpen, setIsMobileInspectorOpen] = useState(false);

  // History stacks for Undo / Redo
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const lastCommittedRef = useRef({
    slides: structuredClone(INITIAL_WRAPPED_DATA),
    photos: {},
    photoAdjustments: {},
    textStyles: {},
  });

  // Persistence & export state
  const [isHydrated, setIsHydrated] = useState(false);
  const [saveState, setSaveState] = useState('saved'); // 'saved' | 'saving' | 'error'
  const [exportStatus, setExportStatus] = useState(null);
  const [toast, setToast] = useState(null);
  const [isBatchRendering, setIsBatchRendering] = useState(false);

  const stageRef = useRef(null);
  const activeSlideExportRef = useRef(null);
  const batchRefs = useRef({});
  const projectImportRef = useRef(null);
  const [stageScale, setStageScale] = useState(1);

  const activeSlide = slides[activeIndex];
  const ratioConfig = ASPECT_RATIOS[aspectRatio];

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // 1. Hydrate workspace from IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadWorkspaceFromIndexedDb()
      .then((saved) => {
        if (!active || !saved) return;
        if (Array.isArray(saved.slides) && saved.slides.length === 7) {
          setSlides(saved.slides);
          setPhotos(saved.photos || {});
          setPhotoAdjustments(saved.photoAdjustments || {});
          setTextStyles(saved.textStyles || {});
          if (saved.aspectRatio === 'story' || saved.aspectRatio === 'post') {
            setAspectRatio(saved.aspectRatio);
          }
          lastCommittedRef.current = {
            slides: saved.slides,
            photos: saved.photos || {},
            photoAdjustments: saved.photoAdjustments || {},
            textStyles: saved.textStyles || {},
          };
        }
      })
      .catch(() => {
        // IndexedDB blocked/unavailable; fall back cleanly to in-memory state
      })
      .finally(() => {
        if (active) setIsHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // 2. Auto-save debounced to IndexedDB whenever state updates
  useEffect(() => {
    if (!isHydrated) return;
    setSaveState('saving');
    const timer = setTimeout(() => {
      saveWorkspaceToIndexedDb({
        slides,
        photos,
        photoAdjustments,
        textStyles,
        aspectRatio,
      })
        .then(() => setSaveState('saved'))
        .catch(() => setSaveState('error'));
    }, 350);
    return () => clearTimeout(timer);
  }, [slides, photos, photoAdjustments, textStyles, aspectRatio, isHydrated]);

  // 3. History commit helper (for Undo / Redo)
  const commitHistorySnapshot = useCallback((nextSnapshot) => {
    const prevSnapshot = lastCommittedRef.current;
    // Skip duplicate snapshots
    if (
      prevSnapshot.slides === nextSnapshot.slides &&
      prevSnapshot.photos === nextSnapshot.photos &&
      prevSnapshot.photoAdjustments === nextSnapshot.photoAdjustments &&
      prevSnapshot.textStyles === nextSnapshot.textStyles
    ) {
      return;
    }
    setPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), prevSnapshot]);
    setFuture([]);
    lastCommittedRef.current = nextSnapshot;
  }, []);

  // Keep latest state in a ref for blur/pointer-up commits
  const liveStateRef = useRef({ slides, photos, photoAdjustments, textStyles });
  liveStateRef.current = { slides, photos, photoAdjustments, textStyles };

  const handleCommitLiveHistory = useCallback(() => {
    commitHistorySnapshot({
      slides: liveStateRef.current.slides,
      photos: liveStateRef.current.photos,
      photoAdjustments: liveStateRef.current.photoAdjustments,
      textStyles: liveStateRef.current.textStyles,
    });
  }, [commitHistorySnapshot]);

  const handleUndo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const current = {
      slides: liveStateRef.current.slides,
      photos: liveStateRef.current.photos,
      photoAdjustments: liveStateRef.current.photoAdjustments,
      textStyles: liveStateRef.current.textStyles,
    };
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [current, ...f.slice(0, MAX_HISTORY - 1)]);
    setSlides(previous.slides);
    setPhotos(previous.photos);
    setPhotoAdjustments(previous.photoAdjustments);
    setTextStyles(previous.textStyles);
    lastCommittedRef.current = previous;
  }, [past]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    const current = {
      slides: liveStateRef.current.slides,
      photos: liveStateRef.current.photos,
      photoAdjustments: liveStateRef.current.photoAdjustments,
      textStyles: liveStateRef.current.textStyles,
    };
    setFuture((f) => f.slice(1));
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), current]);
    setSlides(next.slides);
    setPhotos(next.photos);
    setPhotoAdjustments(next.photoAdjustments);
    setTextStyles(next.textStyles);
    lastCommittedRef.current = next;
  }, [future]);

  // Responsive canvas scaling via ResizeObserver
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      const padX = rect.width < 640 ? 48 : 104;
      const padY = selectedPhoto && photos[selectedPhoto.slotId] ? 86 : 36;
      const availW = Math.max(220, rect.width - padX);
      const availH = Math.max(240, rect.height - padY);
      const scaleW = availW / ratioConfig.canvasWidth;
      const scaleH = availH / ratioConfig.canvasHeight;
      const nextScale = Math.min(scaleW, scaleH, 1.02);
      setStageScale(Number(nextScale.toFixed(3)));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [
    ratioConfig.canvasWidth,
    ratioConfig.canvasHeight,
    selectedPhoto,
    photos,
  ]);

  const clearSelection = useCallback(() => {
    setSelectedTextMeta(null);
    setSelectedPhoto(null);
  }, []);

  const goToSlide = useCallback(
    (nextIndex) => {
      const clamped =
        ((nextIndex % slides.length) + slides.length) % slides.length;
      setDirection(clamped >= activeIndex ? 1 : -1);
      setActiveIndex(clamped);
      clearSelection();
    },
    [activeIndex, slides.length, clearSelection]
  );

  const goNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % slides.length);
    clearSelection();
  }, [slides.length, clearSelection]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
    clearSelection();
  }, [slides.length, clearSelection]);

  // Global keyboard shortcuts: ArrowLeft / ArrowRight + Ctrl+Z / Ctrl+Y
  useEffect(() => {
    const onKeyDown = (e) => {
      const el = document.activeElement;
      const tag = el?.tagName?.toLowerCase();
      const isEditingText =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        el?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && !isEditingText) {
        const key = e.key.toLowerCase();
        if (key === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
          return;
        }
        if (key === 'y' || (key === 'z' && e.shiftKey)) {
          e.preventDefault();
          handleRedo();
          return;
        }
      }

      if (isEditingText) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Escape') {
        clearSelection();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, handleUndo, handleRedo, clearSelection]);

  // Slide & photo mutations
  const handleUpdateSlide = useCallback((slideId, updater) => {
    setSlides((prev) =>
      prev.map((s) => (s.id === slideId ? updater(s) : s))
    );
  }, []);

  const handleUploadPhoto = useCallback(
    (slotId, dataUrl) => {
      const nextPhotos = { ...liveStateRef.current.photos, [slotId]: dataUrl };
      const nextAdj = {
        ...liveStateRef.current.photoAdjustments,
        [slotId]: { ...DEFAULT_PHOTO_ADJ },
      };
      setPhotos(nextPhotos);
      setPhotoAdjustments(nextAdj);
      commitHistorySnapshot({
        ...liveStateRef.current,
        photos: nextPhotos,
        photoAdjustments: nextAdj,
      });
    },
    [commitHistorySnapshot]
  );

  const handleRemovePhoto = useCallback(
    (slotId) => {
      const nextPhotos = { ...liveStateRef.current.photos };
      delete nextPhotos[slotId];
      const nextAdj = { ...liveStateRef.current.photoAdjustments };
      delete nextAdj[slotId];
      setPhotos(nextPhotos);
      setPhotoAdjustments(nextAdj);
      setSelectedPhoto((curr) => (curr?.slotId === slotId ? null : curr));
      commitHistorySnapshot({
        ...liveStateRef.current,
        photos: nextPhotos,
        photoAdjustments: nextAdj,
      });
    },
    [commitHistorySnapshot]
  );

  const handleAdjustPhoto = useCallback((slotId, nextAdjustment) => {
    setPhotoAdjustments((prev) => ({ ...prev, [slotId]: nextAdjustment }));
  }, []);

  const handleResetPhotoAdjustment = useCallback(
    (slotId) => {
      const nextAdj = {
        ...liveStateRef.current.photoAdjustments,
        [slotId]: { ...DEFAULT_PHOTO_ADJ },
      };
      setPhotoAdjustments(nextAdj);
      commitHistorySnapshot({
        ...liveStateRef.current,
        photoAdjustments: nextAdj,
      });
    },
    [commitHistorySnapshot]
  );

  const handleUpdateTextStyle = useCallback(
    (textKey, patch) => {
      const nextStyles = {
        ...liveStateRef.current.textStyles,
        [textKey]: {
          ...(liveStateRef.current.textStyles[textKey] || {}),
          ...patch,
        },
      };
      setTextStyles(nextStyles);
      commitHistorySnapshot({
        ...liveStateRef.current,
        textStyles: nextStyles,
      });
    },
    [commitHistorySnapshot]
  );

  const handleResetTextStyle = useCallback(
    (textKey) => {
      const nextStyles = { ...liveStateRef.current.textStyles };
      delete nextStyles[textKey];
      setTextStyles(nextStyles);
      commitHistorySnapshot({
        ...liveStateRef.current,
        textStyles: nextStyles,
      });
    },
    [commitHistorySnapshot]
  );

  const handleApplyPalette = useCallback(
    (slideId, preset) => {
      const nextSlides = liveStateRef.current.slides.map((s) =>
        s.id === slideId
          ? {
              ...s,
              palette: {
                ...s.palette,
                bg: preset.bg,
                card: preset.card,
                circle: preset.circle,
              },
            }
          : s
      );
      setSlides(nextSlides);
      commitHistorySnapshot({
        ...liveStateRef.current,
        slides: nextSlides,
      });
    },
    [commitHistorySnapshot]
  );

  const handleUpdatePaletteColor = useCallback(
    (slideId, key, colorHex) => {
      const nextSlides = liveStateRef.current.slides.map((s) =>
        s.id === slideId
          ? {
              ...s,
              palette: {
                ...s.palette,
                [key]: colorHex,
              },
            }
          : s
      );
      setSlides(nextSlides);
      commitHistorySnapshot({
        ...liveStateRef.current,
        slides: nextSlides,
      });
    },
    [commitHistorySnapshot]
  );

  const handleResetSlide = useCallback(
    (slideId) => {
      const original = INITIAL_WRAPPED_DATA.find((s) => s.id === slideId);
      if (!original) return;
      const nextSlides = liveStateRef.current.slides.map((s) =>
        s.id === slideId ? structuredClone(original) : s
      );
      const nextStyles = { ...liveStateRef.current.textStyles };
      Object.keys(nextStyles).forEach((k) => {
        if (k.startsWith(`${slideId}:`)) delete nextStyles[k];
      });
      setSlides(nextSlides);
      setTextStyles(nextStyles);
      clearSelection();
      commitHistorySnapshot({
        ...liveStateRef.current,
        slides: nextSlides,
        textStyles: nextStyles,
      });
      showToast(`Reset Slide 0${original.number} text & palette to defaults`);
    },
    [commitHistorySnapshot, clearSelection, showToast]
  );

  const handleSelectText = useCallback((meta) => {
    setSelectedPhoto(null);
    setSelectedTextMeta(meta);
  }, []);

  const handleSelectPhoto = useCallback((photoMeta) => {
    if (document.activeElement?.isContentEditable) {
      document.activeElement.blur();
    }
    setSelectedTextMeta(null);
    setSelectedPhoto(photoMeta);
  }, []);

  // Derive live selected text object so Inspector text input stays synced
  const activeSelectedText = useMemo(() => {
    if (!selectedTextMeta) return null;
    if (!selectedTextMeta.key.startsWith(`${activeSlide.id}:`)) return null;
    return {
      ...selectedTextMeta,
      value: getValueForTextKey(slides, selectedTextMeta.key),
    };
  }, [selectedTextMeta, slides, activeSlide.id]);

  // Project .json Export & Import
  const handleExportProjectJson = () => {
    exportProjectJsonFile({
      aspectRatio,
      slides,
      photos,
      photoAdjustments,
      textStyles,
    });
    showToast('Exported project (.json) — ready to share on WhatsApp');
  };

  const handleImportProjectJson = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = await parseProjectJsonFile(file);
      setSlides(imported.slides);
      setPhotos(imported.photos);
      setPhotoAdjustments(imported.photoAdjustments);
      setTextStyles(imported.textStyles);
      setAspectRatio(imported.aspectRatio);
      clearSelection();
      commitHistorySnapshot({
        slides: imported.slides,
        photos: imported.photos,
        photoAdjustments: imported.photoAdjustments,
        textStyles: imported.textStyles,
      });
      showToast('Imported SAE Wrapped project successfully');
    } catch (err) {
      console.error(err);
      showToast('Could not import project JSON. Please check the file.');
    }
  };

  // Exports: Single PNG, All 7 PNGs (.zip), Editable Canva (.pptx)
  const handleDownloadCurrentPng = async () => {
    if (exportStatus) return;
    try {
      // Clear active selection & focus so ZERO blue outlines leak into PNG
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      clearSelection();
      setExportStatus({
        type: 'png-one',
        message: `Rendering Slide 0${activeSlide.number} PNG...`,
      });
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r))
      );

      await exportSlideElementToPng(
        activeSlideExportRef.current,
        activeSlide.number,
        aspectRatio
      );
      showToast(
        `Downloaded Slide 0${activeSlide.number} (${ratioConfig.dimensionsLabel} PNG)`
      );
    } catch (err) {
      console.error(err);
      showToast('Could not export PNG. Check console for details.');
    } finally {
      setExportStatus(null);
    }
  };

  const handleDownloadAllZip = async () => {
    if (exportStatus) return;
    try {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      clearSelection();
      setExportStatus({
        type: 'png-all',
        message: 'Packaging 7 PNGs into .zip...',
      });
      setIsBatchRendering(true);

      await new Promise((r) => setTimeout(r, 240));
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      await exportAllSlidesToZip(
        batchRefs.current,
        slides,
        aspectRatio,
        (idx, total) => {
          setExportStatus({
            type: 'png-all',
            message: `Rendering ${idx} / ${total} into .zip...`,
          });
        }
      );

      showToast(
        `Downloaded all 7 slides (.zip • ${ratioConfig.dimensionsLabel})`
      );
    } catch (err) {
      console.error(err);
      showToast('ZIP export encountered an error.');
    } finally {
      setIsBatchRendering(false);
      setExportStatus(null);
    }
  };

  const handleExportCanvaPptx = async () => {
    if (exportStatus) return;
    try {
      setExportStatus({
        type: 'pptx',
        message: 'Building editable Canva .pptx...',
      });
      await exportWrappedToPptx(slides, photos, aspectRatio);
      showToast(
        `Exported Canva .pptx (${ratioConfig.pptxWidth}×${ratioConfig.pptxHeight} in)`
      );
    } catch (err) {
      console.error(err);
      showToast('Could not build .pptx file. Check console for details.');
    } finally {
      setExportStatus(null);
    }
  };

  const editorBag = useMemo(
    () => ({
      textStyles,
      selectedTextKey: activeSelectedText?.key || null,
      onSelectText: handleSelectText,
      onUpdateSlide: handleUpdateSlide,
      onCommitHistory: handleCommitLiveHistory,
      photoAdjustments,
      selectedPhotoId: selectedPhoto?.slotId || null,
      onSelectPhoto: handleSelectPhoto,
      onUploadPhoto: handleUploadPhoto,
      onAdjustPhoto: handleAdjustPhoto,
      onAdjustCommit: handleCommitLiveHistory,
    }),
    [
      textStyles,
      activeSelectedText?.key,
      handleSelectText,
      handleUpdateSlide,
      handleCommitLiveHistory,
      photoAdjustments,
      selectedPhoto?.slotId,
      handleSelectPhoto,
      handleUploadPhoto,
      handleAdjustPhoto,
    ]
  );

  const activePhotoForToolbar =
    selectedPhoto && photos[selectedPhoto.slotId] ? selectedPhoto : null;

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#F7F7F5] text-[#181818] flex flex-col">
      {/* Hidden Project .json Import File Input */}
      <input
        ref={projectImportRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportProjectJson}
        className="hidden"
      />

      {/* Sleek Light-Mode Top Studio Bar */}
      <header className="shrink-0 h-14 px-3 lg:px-5 border-b border-stone-200/90 bg-white/95 backdrop-blur-md flex items-center justify-between gap-2 z-30">
        {/* Left: Brand + Undo/Redo + Auto-Save Status */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center font-display text-[11px] shrink-0 border-2 border-[#181818] transition-colors duration-200"
              style={{
                backgroundColor: activeSlide.palette.bg,
                color: '#181818',
              }}
            >
              26
            </span>
            <div className="hidden xl:block leading-tight min-w-0">
              <div className="font-editorial font-extrabold text-xs tracking-tight text-[#181818] truncate">
                SAE UET Studio
              </div>
              <div className="text-[10px] font-medium text-stone-500 flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-600" />
                {saveState === 'saving'
                  ? 'Saving...'
                  : saveState === 'error'
                  ? 'Local only'
                  : 'Auto-saved'}
              </div>
            </div>
          </div>

          {/* Undo / Redo */}
          <div className="flex items-center gap-0.5 pl-2 border-l border-stone-200">
            <button
              type="button"
              onClick={handleUndo}
              disabled={past.length === 0}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="p-1.5 rounded-lg text-[#181818] hover:bg-stone-100 disabled:opacity-30 disabled:hover:bg-transparent transition"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
              className="p-1.5 rounded-lg text-[#181818] hover:bg-stone-100 disabled:opacity-30 disabled:hover:bg-transparent transition"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          {/* Project JSON Save / Load (WhatsApp Handoff) */}
          <div className="hidden md:flex items-center gap-1 pl-2 border-l border-stone-200">
            <button
              type="button"
              onClick={handleExportProjectJson}
              title="Export Project (.json) to share with teammates"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-700 hover:text-[#181818] hover:bg-stone-100 transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">Export .json</span>
            </button>
            <button
              type="button"
              onClick={() => projectImportRef.current?.click()}
              title="Import Project (.json) from a teammate"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-700 hover:text-[#181818] hover:bg-stone-100 transition"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">Import .json</span>
            </button>
          </div>
        </div>

        {/* Center: 4:5 Feed / 9:16 Story Toggle */}
        <div className="flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200/80 shrink-0">
          <button
            type="button"
            onClick={() => setAspectRatio('post')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[10px] text-xs font-bold transition ${
              aspectRatio === 'post'
                ? 'bg-white text-[#181818] shadow-sm'
                : 'text-stone-500 hover:text-[#181818]'
            }`}
          >
            <Square className="w-3.5 h-3.5" />
            <span>4:5 Feed</span>
          </button>
          <button
            type="button"
            onClick={() => setAspectRatio('story')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[10px] text-xs font-bold transition ${
              aspectRatio === 'story'
                ? 'bg-white text-[#181818] shadow-sm'
                : 'text-stone-500 hover:text-[#181818]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>9:16 Story</span>
          </button>
        </div>

        {/* Right: Export Actions + Mobile Inspector Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadCurrentPng}
            disabled={Boolean(exportStatus)}
            title={`Download Slide PNG (${ratioConfig.dimensionsLabel})`}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-stone-100 text-[#181818] border border-stone-200 disabled:opacity-50 transition"
          >
            {exportStatus?.type === 'png-one' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="hidden lg:inline">Download PNG</span>
            <span className="lg:hidden">PNG</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadAllZip}
            disabled={Boolean(exportStatus)}
            title="Download All 7 PNGs packaged in a single .zip"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-stone-100 text-[#181818] border border-stone-200 disabled:opacity-50 transition"
          >
            {exportStatus?.type === 'png-all' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FolderArchive className="w-3.5 h-3.5" />
            )}
            <span className="hidden xl:inline">All 7 (.zip)</span>
            <span className="xl:hidden">ZIP</span>
          </button>

          <button
            type="button"
            onClick={handleExportCanvaPptx}
            disabled={Boolean(exportStatus)}
            title="Export editable 7-slide Canva PowerPoint (.pptx)"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#181818] hover:bg-stone-800 text-white disabled:opacity-50 transition"
          >
            {exportStatus?.type === 'pptx' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Export Canva (.pptx)</span>
            <span className="sm:hidden">.pptx</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileInspectorOpen((o) => !o)}
            title="Toggle Inspector Panel"
            className={`lg:hidden p-2 rounded-xl border transition ${
              isMobileInspectorOpen
                ? 'bg-[#181818] text-white border-[#181818]'
                : 'bg-white text-[#181818] border-stone-200 hover:bg-stone-100'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Studio Body: Light Dot-Grid Artboard Stage + Docked Contextual Inspector */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        <main
          onClick={clearSelection}
          className="flex-1 min-w-0 flex flex-col relative overflow-hidden studio-canvas-bg"
        >
          {/* Compact Floating Photo Toolbar above the canvas when a photo is selected */}
          {activePhotoForToolbar && (
            <div className="shrink-0 pt-2.5 px-4 flex justify-center z-30">
              <PhotoToolbar
                selectedPhoto={activePhotoForToolbar}
                adjustment={photoAdjustments[activePhotoForToolbar.slotId]}
                onReplace={handleUploadPhoto}
                onRemove={handleRemovePhoto}
                onAdjust={handleAdjustPhoto}
                onAdjustCommit={handleCommitLiveHistory}
                onResetAdjustment={handleResetPhotoAdjustment}
                onClose={() => setSelectedPhoto(null)}
              />
            </div>
          )}

          {/* Centered Artboard Canvas Stage */}
          <div
            ref={stageRef}
            className="flex-1 min-h-0 relative flex items-center justify-center px-3 py-3"
          >
            {/* Previous Slide Chevron */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous slide"
              className="absolute left-2 sm:left-5 z-20 w-9 h-9 rounded-full bg-white hover:bg-[#181818] hover:text-white border border-stone-200 text-[#181818] flex items-center justify-center shadow-sm transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Scaled Exact-Coordinate Artboard Frame */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex items-center justify-center"
              style={{
                width: `${ratioConfig.canvasWidth * stageScale}px`,
                height: `${ratioConfig.canvasHeight * stageScale}px`,
              }}
            >
              <div
                style={{
                  width: `${ratioConfig.canvasWidth}px`,
                  height: `${ratioConfig.canvasHeight}px`,
                  transform: `scale(${stageScale})`,
                  transformOrigin: 'top left',
                }}
                className="absolute top-0 left-0 rounded-[24px] overflow-hidden shadow-[0_24px_64px_-12px_rgba(24,24,24,0.22)] ring-1 ring-black/10"
              >
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div
                    key={`${activeSlide.id}-${aspectRatio}`}
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -20 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-full"
                  >
                    <div
                      ref={activeSlideExportRef}
                      style={{
                        width: `${ratioConfig.canvasWidth}px`,
                        height: `${ratioConfig.canvasHeight}px`,
                      }}
                    >
                      <SlideRenderer
                        slide={activeSlide}
                        aspectRatio={aspectRatio}
                        photos={photos}
                        editor={editorBag}
                        interactive
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Next Slide Chevron */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next slide"
              className="absolute right-2 sm:right-5 z-20 w-9 h-9 rounded-full bg-white hover:bg-[#181818] hover:text-white border border-stone-200 text-[#181818] flex items-center justify-center shadow-sm transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Export Progress Pill */}
            {exportStatus && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#181818] text-white text-xs font-semibold shadow-lg">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{exportStatus.message}</span>
              </div>
            )}

            {/* Confirmation Toast */}
            {toast && !exportStatus && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#181818] text-white text-xs font-semibold shadow-lg">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{toast}</span>
              </div>
            )}
          </div>

          {/* Clean Light-Mode Bottom Slide Switcher Strip */}
          <footer
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 border-t border-stone-200/90 bg-white/95 backdrop-blur-md px-3 py-2.5 z-20"
          >
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {slides.map((s, idx) => {
                const isActive = idx === activeIndex;
                const slotIds = getPhotoSlotsForSlide(s);
                const filledCount = slotIds.filter((id) =>
                  Boolean(photos[id])
                ).length;

                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition first:ml-auto last:mr-auto ${
                      isActive
                        ? 'bg-[#181818] text-white border-[#181818] shadow-sm'
                        : 'bg-[#F7F7F5] hover:bg-stone-200/70 text-[#181818] border-stone-200'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/25"
                      style={{ backgroundColor: s.palette.bg }}
                    />
                    <span className="font-bold opacity-75">0{s.number}</span>
                    <span className="hidden sm:inline">{s.shortTitle}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                        filledCount === slotIds.length
                          ? isActive
                            ? 'bg-emerald-400 text-[#181818]'
                            : 'bg-emerald-100 text-emerald-800'
                          : isActive
                          ? 'bg-white/15 text-white/85'
                          : 'bg-white text-stone-500'
                      }`}
                    >
                      {filledCount}/{slotIds.length}
                    </span>
                  </button>
                );
              })}

              {/* Mobile JSON export/import buttons tucked cleanly in footer on small screens */}
              <div className="flex md:hidden items-center gap-1 pl-2 ml-auto border-l border-stone-200 shrink-0">
                <button
                  type="button"
                  onClick={handleExportProjectJson}
                  title="Export .json"
                  className="p-1.5 rounded-lg bg-stone-100 text-[#181818]"
                >
                  <Save className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => projectImportRef.current?.click()}
                  title="Import .json"
                  className="p-1.5 rounded-lg bg-stone-100 text-[#181818]"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </footer>
        </main>

        {/* Desktop Always-Visible Contextual Inspector */}
        <div className="hidden lg:flex h-full">
          <InspectorPanel
            isOpen
            onClose={() => {}}
            slide={activeSlide}
            selectedText={activeSelectedText}
            textStyle={
              activeSelectedText ? textStyles[activeSelectedText.key] : null
            }
            onUpdateTextStyle={handleUpdateTextStyle}
            onResetTextStyle={handleResetTextStyle}
            selectedPhoto={selectedPhoto}
            photoAdjustment={
              selectedPhoto ? photoAdjustments[selectedPhoto.slotId] : null
            }
            photos={photos}
            onSelectPhoto={handleSelectPhoto}
            onUploadPhoto={handleUploadPhoto}
            onRemovePhoto={handleRemovePhoto}
            onAdjustPhoto={handleAdjustPhoto}
            onAdjustCommit={handleCommitLiveHistory}
            onResetPhotoAdjustment={handleResetPhotoAdjustment}
            onApplyPalette={handleApplyPalette}
            onUpdatePaletteColor={handleUpdatePaletteColor}
            onResetSlide={handleResetSlide}
            onClearSelection={clearSelection}
          />
        </div>

        {/* Tablet / Small Laptop Slide-Over Inspector */}
        {isMobileInspectorOpen && (
          <div className="lg:hidden fixed inset-0 top-14 z-40 flex justify-end bg-black/25 backdrop-blur-[1px]">
            <div
              className="flex-1"
              onClick={() => setIsMobileInspectorOpen(false)}
            />
            <InspectorPanel
              isOpen
              onClose={() => setIsMobileInspectorOpen(false)}
              slide={activeSlide}
              selectedText={activeSelectedText}
              textStyle={
                activeSelectedText ? textStyles[activeSelectedText.key] : null
              }
              onUpdateTextStyle={handleUpdateTextStyle}
              onResetTextStyle={handleResetTextStyle}
              selectedPhoto={selectedPhoto}
              photoAdjustment={
                selectedPhoto ? photoAdjustments[selectedPhoto.slotId] : null
              }
              photos={photos}
              onSelectPhoto={handleSelectPhoto}
              onUploadPhoto={handleUploadPhoto}
              onRemovePhoto={handleRemovePhoto}
              onAdjustPhoto={handleAdjustPhoto}
              onAdjustCommit={handleCommitLiveHistory}
              onResetPhotoAdjustment={handleResetPhotoAdjustment}
              onApplyPalette={handleApplyPalette}
              onUpdatePaletteColor={handleUpdatePaletteColor}
              onResetSlide={handleResetSlide}
              onClearSelection={clearSelection}
            />
          </div>
        )}
      </div>

      {/* Offscreen 1:1 Export Stage for "Download All 7 PNGs (.zip)" */}
      {isBatchRendering && (
        <div
          aria-hidden="true"
          className="fixed top-0 pointer-events-none"
          style={{ left: '-12000px' }}
        >
          {slides.map((slide) => (
            <div
              key={`batch-${slide.id}`}
              ref={(el) => {
                batchRefs.current[slide.id] = el;
              }}
              style={{
                width: `${ratioConfig.canvasWidth}px`,
                height: `${ratioConfig.canvasHeight}px`,
              }}
            >
              <SlideRenderer
                slide={slide}
                aspectRatio={aspectRatio}
                photos={photos}
                editor={{
                  textStyles,
                  photoAdjustments,
                }}
                interactive={false}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
