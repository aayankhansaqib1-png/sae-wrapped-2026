import React from 'react';
import PhotoSlot from '../PhotoSlot';
import EditableText from '../EditableText';
import WrappedFrame from './WrappedFrame';

export default function WelcomeSlide({
  slide,
  aspectRatio,
  photos,
  editor = {},
  interactive = true,
}) {
  const isStory = aspectRatio === 'story';
  const { palette } = slide;
  const {
    textStyles = {},
    selectedTextKey,
    onSelectText,
    onUpdateSlide,
    onCommitHistory,
    photoAdjustments = {},
    selectedPhotoId,
    onSelectPhoto,
    onUploadPhoto,
    onAdjustPhoto,
    onAdjustCommit,
  } = editor;

  const updateHighlight = (idx) => (val) => {
    onUpdateSlide?.(slide.id, (prev) => ({
      ...prev,
      highlights: prev.highlights.map((h, i) => (i === idx ? val : h)),
    }));
  };

  return (
    <WrappedFrame
      slide={slide}
      aspectRatio={aspectRatio}
      editor={editor}
      interactive={interactive}
    >
      <div className="flex flex-col flex-1 justify-between gap-3">
        {/* Subtext */}
        <EditableText
          as="p"
          textKey={`${slide.id}:subtext`}
          label="Subtext"
          value={slide.subtext}
          onChange={(val) =>
            onUpdateSlide?.(slide.id, (prev) => ({ ...prev, subtext: val }))
          }
          onCommit={onCommitHistory}
          textStyle={textStyles[`${slide.id}:subtext`]}
          selectedTextKey={selectedTextKey}
          onSelectText={onSelectText}
          baseFontSize={isStory ? 14 : 12}
          defaultLineHeight={1.32}
          multiline
          interactive={interactive}
          className="font-body font-bold max-w-[95%] block"
          style={{ color: palette.ink }}
        />

        {/* 2-Photo Neo-Brutalist Collage */}
        <div
          className="grid grid-cols-12 gap-3.5 items-stretch"
          style={{ height: isStory ? '450px' : '306px' }}
        >
          {/* Main Left Photo Card */}
          <div
            className="col-span-7 rounded-3xl p-2"
            style={{
              backgroundColor: palette.card,
              border: `2px solid ${palette.ink}`,
              boxShadow: `6px 6px 0px ${palette.ink}`,
            }}
          >
            <PhotoSlot
              slotId={slide.photos[0].photoSlot}
              label={slide.photos[0].slotLabel}
              imageSrc={photos[slide.photos[0].photoSlot]}
              adjustment={photoAdjustments[slide.photos[0].photoSlot]}
              isSelected={
                interactive && selectedPhotoId === slide.photos[0].photoSlot
              }
              onSelectPhoto={onSelectPhoto}
              onUpload={onUploadPhoto}
              onAdjust={onAdjustPhoto}
              onAdjustCommit={onAdjustCommit}
              slotBg={palette.circle}
              canvasBg={palette.bg}
              className="w-full h-full rounded-2xl"
              interactive={interactive}
            />
          </div>

          {/* Right Column: Editorial Stamp + Secondary Photo Card */}
          <div className="col-span-5 flex flex-col gap-3">
            <div
              className="rounded-3xl px-3 py-2.5 text-center"
              style={{
                backgroundColor: palette.ink,
                color: palette.card,
                border: `2px solid ${palette.ink}`,
                boxShadow: `5px 5px 0px ${palette.card}`,
              }}
            >
              <div className="font-display text-[17px] leading-none">
                AEC &apos;26
              </div>
              <div className="text-[9px] font-bold uppercase tracking-[0.16em] opacity-85 mt-1">
                WELCOME NIGHT
              </div>
            </div>

            <div
              className="flex-1 min-h-0 rounded-3xl p-2"
              style={{
                backgroundColor: palette.card,
                border: `2px solid ${palette.ink}`,
                boxShadow: `6px 6px 0px ${palette.ink}`,
              }}
            >
              <PhotoSlot
                slotId={slide.photos[1].photoSlot}
                label={slide.photos[1].slotLabel}
                imageSrc={photos[slide.photos[1].photoSlot]}
                adjustment={photoAdjustments[slide.photos[1].photoSlot]}
                isSelected={
                  interactive && selectedPhotoId === slide.photos[1].photoSlot
                }
                onSelectPhoto={onSelectPhoto}
                onUpload={onUploadPhoto}
                onAdjust={onAdjustPhoto}
                onAdjustCommit={onAdjustCommit}
                slotBg={palette.circle}
                canvasBg={palette.bg}
                className="w-full h-full rounded-2xl"
                compact
                interactive={interactive}
              />
            </div>
          </div>
        </div>

        {/* 3 Editable Neo-Brutalist Highlight Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {slide.highlights.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center px-3.5 py-1.5 rounded-full font-bold uppercase tracking-[0.06em]"
              style={{
                backgroundColor: idx === 0 ? palette.ink : palette.card,
                color: idx === 0 ? palette.card : palette.ink,
                border: `2px solid ${palette.ink}`,
                boxShadow: `3px 3px 0px ${palette.ink}`,
              }}
            >
              <EditableText
                as="span"
                textKey={`${slide.id}:highlight-${idx}`}
                label={`Highlight ${idx + 1}`}
                value={item}
                onChange={updateHighlight(idx)}
                onCommit={onCommitHistory}
                textStyle={textStyles[`${slide.id}:highlight-${idx}`]}
                selectedTextKey={selectedTextKey}
                onSelectText={onSelectText}
                baseFontSize={isStory ? 11 : 10}
                defaultLineHeight={1.2}
                defaultAlign="center"
                interactive={interactive}
              />
            </span>
          ))}
        </div>
      </div>
    </WrappedFrame>
  );
}
