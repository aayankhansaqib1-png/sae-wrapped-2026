import React from 'react';
import PhotoSlot from '../PhotoSlot';
import EditableText from '../EditableText';
import WrappedFrame from './WrappedFrame';

export default function CollabSlide({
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

  const updateItem = (idx, field) => (val) => {
    onUpdateSlide?.(slide.id, (prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, [field]: val } : it)),
    }));
  };

  return (
    <WrappedFrame
      slide={slide}
      aspectRatio={aspectRatio}
      editor={editor}
      interactive={interactive}
    >
      <div
        className={`flex flex-col flex-1 justify-center ${
          isStory ? 'gap-5' : 'gap-3'
        }`}
      >
        {slide.items.map((item, idx) => (
          <div
            key={item.id}
            className="flex items-stretch overflow-hidden rounded-3xl"
            style={{
              backgroundColor: palette.card,
              border: `2px solid ${palette.ink}`,
              boxShadow: `6px 6px 0px ${palette.ink}`,
              height: isStory ? '174px' : '114px',
            }}
          >
            {/* Photo Half */}
            <div
              className="shrink-0 p-2"
              style={{ width: isStory ? '164px' : '130px' }}
            >
              <PhotoSlot
                slotId={item.photoSlot}
                label={item.slotLabel}
                imageSrc={photos[item.photoSlot]}
                adjustment={photoAdjustments[item.photoSlot]}
                isSelected={interactive && selectedPhotoId === item.photoSlot}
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

            {/* Text Half */}
            <div className="flex-1 py-2.5 pr-3.5 pl-1.5 flex flex-col justify-between min-w-0">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full font-bold uppercase tracking-[0.08em]"
                    style={{
                      backgroundColor: palette.ink,
                      color: palette.card,
                    }}
                  >
                    <EditableText
                      as="span"
                      textKey={`${slide.id}:item-${idx}:date`}
                      label={`Card ${idx + 1} Date`}
                      value={item.date}
                      onChange={updateItem(idx, 'date')}
                      onCommit={onCommitHistory}
                      textStyle={textStyles[`${slide.id}:item-${idx}:date`]}
                      selectedTextKey={selectedTextKey}
                      onSelectText={onSelectText}
                      baseFontSize={9.5}
                      defaultLineHeight={1.2}
                      interactive={interactive}
                    />
                  </span>
                  <span className="font-display text-[12px] text-[#181818]/35">
                    0{idx + 1}
                  </span>
                </div>
                <EditableText
                  as="h2"
                  textKey={`${slide.id}:item-${idx}:title`}
                  label={`Card ${idx + 1} Title`}
                  value={item.title}
                  onChange={updateItem(idx, 'title')}
                  onCommit={onCommitHistory}
                  textStyle={textStyles[`${slide.id}:item-${idx}:title`]}
                  selectedTextKey={selectedTextKey}
                  onSelectText={onSelectText}
                  baseFontSize={isStory ? 19.5 : 16.5}
                  defaultLineHeight={1.15}
                  interactive={interactive}
                  className="font-editorial font-extrabold tracking-tight text-[#181818] block"
                />
              </div>

              <EditableText
                as="p"
                textKey={`${slide.id}:item-${idx}:subtitle`}
                label={`Card ${idx + 1} Collaborators`}
                value={item.subtitle}
                onChange={updateItem(idx, 'subtitle')}
                onCommit={onCommitHistory}
                textStyle={textStyles[`${slide.id}:item-${idx}:subtitle`]}
                selectedTextKey={selectedTextKey}
                onSelectText={onSelectText}
                baseFontSize={isStory ? 12.5 : 11}
                defaultLineHeight={1.32}
                multiline
                interactive={interactive}
                className="font-body font-semibold block"
                style={{ color: palette.bodyInk }}
              />
            </div>
          </div>
        ))}

        {/* Partner Strip Card */}
        <div
          className="rounded-full px-4 py-2 text-center mt-0.5"
          style={{
            backgroundColor: palette.card,
            border: `2px solid ${palette.ink}`,
            boxShadow: `4px 4px 0px ${palette.ink}`,
          }}
        >
          <EditableText
            as="p"
            textKey={`${slide.id}:footerStrip`}
            label="Partner Strip"
            value={slide.footerStrip}
            onChange={(val) =>
              onUpdateSlide?.(slide.id, (prev) => ({ ...prev, footerStrip: val }))
            }
            onCommit={onCommitHistory}
            textStyle={textStyles[`${slide.id}:footerStrip`]}
            selectedTextKey={selectedTextKey}
            onSelectText={onSelectText}
            baseFontSize={isStory ? 11.5 : 10.5}
            defaultLineHeight={1.3}
            defaultAlign="center"
            interactive={interactive}
            className="font-body font-bold tracking-tight text-[#181818] block"
          />
        </div>
      </div>
    </WrappedFrame>
  );
}
