import React from 'react';
import PhotoSlot from '../PhotoSlot';
import EditableText from '../EditableText';
import WrappedFrame from './WrappedFrame';

export default function Top5Slide({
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

  const updateMemory = (idx, field) => (val) => {
    onUpdateSlide?.(slide.id, (prev) => ({
      ...prev,
      memories: prev.memories.map((m, i) =>
        i === idx ? { ...m, [field]: val } : m
      ),
    }));
  };

  return (
    <WrappedFrame
      slide={slide}
      aspectRatio={aspectRatio}
      editor={editor}
      interactive={interactive}
    >
      <div className="flex flex-col flex-1 justify-between gap-2.5">
        {/* Featured Hero Photo Card */}
        <div
          className="rounded-3xl p-2 shrink-0"
          style={{
            backgroundColor: palette.card,
            border: `2px solid ${palette.ink}`,
            boxShadow: `6px 6px 0px ${palette.ink}`,
            height: isStory ? '228px' : '148px',
          }}
        >
          <PhotoSlot
            slotId={slide.heroPhoto.photoSlot}
            label={slide.heroPhoto.slotLabel}
            imageSrc={photos[slide.heroPhoto.photoSlot]}
            adjustment={photoAdjustments[slide.heroPhoto.photoSlot]}
            isSelected={
              interactive && selectedPhotoId === slide.heroPhoto.photoSlot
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

        {/* Numbered Top 5 Neo-Brutalist Cards (01 to 05) */}
        <div
          className={`flex-1 flex flex-col justify-center ${
            isStory ? 'gap-2.5' : 'gap-2'
          }`}
        >
          {slide.memories.map((item, idx) => {
            const isTop1 = idx === 0;
            return (
              <div
                key={item.rank}
                className="flex items-center gap-3 rounded-2xl px-3.5"
                style={{
                  backgroundColor: isTop1 ? palette.ink : palette.card,
                  color: isTop1 ? palette.card : palette.ink,
                  border: `2px solid ${palette.ink}`,
                  boxShadow: isTop1
                    ? `4px 4px 0px ${palette.card}`
                    : `4px 4px 0px ${palette.ink}`,
                  paddingTop: isStory ? '10px' : '6px',
                  paddingBottom: isStory ? '10px' : '6px',
                }}
              >
                <span
                  className="font-display leading-none shrink-0 w-9 text-center"
                  style={{
                    fontSize: isStory ? '22px' : '19px',
                    color: isTop1 ? palette.card : palette.ink,
                  }}
                >
                  {item.rank}
                </span>

                <div className="min-w-0 flex-1">
                  <EditableText
                    as="div"
                    textKey={`${slide.id}:mem-${idx}:title`}
                    label={`Rank #${item.rank} Title`}
                    value={item.title}
                    onChange={updateMemory(idx, 'title')}
                    onCommit={onCommitHistory}
                    textStyle={textStyles[`${slide.id}:mem-${idx}:title`]}
                    selectedTextKey={selectedTextKey}
                    onSelectText={onSelectText}
                    baseFontSize={isStory ? 15.5 : 14}
                    defaultLineHeight={1.18}
                    interactive={interactive}
                    className="font-editorial font-extrabold tracking-tight block"
                    style={{
                      color: isTop1 ? palette.card : palette.ink,
                    }}
                  />
                  <EditableText
                    as="div"
                    textKey={`${slide.id}:mem-${idx}:subtitle`}
                    label={`Rank #${item.rank} Subtitle`}
                    value={item.subtitle}
                    onChange={updateMemory(idx, 'subtitle')}
                    onCommit={onCommitHistory}
                    textStyle={textStyles[`${slide.id}:mem-${idx}:subtitle`]}
                    selectedTextKey={selectedTextKey}
                    onSelectText={onSelectText}
                    baseFontSize={isStory ? 11.5 : 10.5}
                    defaultLineHeight={1.28}
                    interactive={interactive}
                    className="font-body font-semibold mt-0.5 block"
                    style={{
                      color: isTop1 ? palette.circle : palette.bodyInk,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </WrappedFrame>
  );
}
