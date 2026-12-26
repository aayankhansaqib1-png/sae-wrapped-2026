import React from 'react';
import PhotoSlot from '../PhotoSlot';
import EditableText from '../EditableText';
import WrappedFrame from './WrappedFrame';

export default function InformalSlide({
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

  const updateCard = (idx, field) => (val) => {
    onUpdateSlide?.(slide.id, (prev) => ({
      ...prev,
      cards: prev.cards.map((c, i) => (i === idx ? { ...c, [field]: val } : c)),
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
          isStory ? 'gap-6' : 'gap-4'
        }`}
      >
        {slide.cards.map((card, index) => {
          const isReversed = index % 2 === 1;
          return (
            <div
              key={card.id}
              className={`rounded-3xl overflow-hidden flex ${
                isReversed ? 'flex-row-reverse' : 'flex-row'
              }`}
              style={{
                backgroundColor: palette.card,
                border: `2px solid ${palette.ink}`,
                boxShadow: `6px 6px 0px ${palette.ink}`,
                height: isStory ? '306px' : '208px',
              }}
            >
              {/* Photo Half */}
              <div className="w-[46%] shrink-0 p-2.5">
                <PhotoSlot
                  slotId={card.photoSlot}
                  label={card.slotLabel}
                  imageSrc={photos[card.photoSlot]}
                  adjustment={photoAdjustments[card.photoSlot]}
                  isSelected={interactive && selectedPhotoId === card.photoSlot}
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

              {/* Text Half */}
              <div
                className={`flex-1 py-3.5 flex flex-col justify-between min-w-0 ${
                  isReversed ? 'pl-4 pr-2' : 'pr-4 pl-2'
                }`}
              >
                <div>
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full font-bold uppercase tracking-[0.08em] mb-2"
                    style={{
                      backgroundColor: palette.ink,
                      color: palette.card,
                    }}
                  >
                    <EditableText
                      as="span"
                      textKey={`${slide.id}:card-${index}:date`}
                      label={`Card ${index + 1} Date`}
                      value={card.date}
                      onChange={updateCard(index, 'date')}
                      onCommit={onCommitHistory}
                      textStyle={textStyles[`${slide.id}:card-${index}:date`]}
                      selectedTextKey={selectedTextKey}
                      onSelectText={onSelectText}
                      baseFontSize={9.5}
                      defaultLineHeight={1.2}
                      interactive={interactive}
                    />
                  </span>
                  <EditableText
                    as="h2"
                    textKey={`${slide.id}:card-${index}:title`}
                    label={`Card ${index + 1} Title`}
                    value={card.title}
                    onChange={updateCard(index, 'title')}
                    onCommit={onCommitHistory}
                    textStyle={textStyles[`${slide.id}:card-${index}:title`]}
                    selectedTextKey={selectedTextKey}
                    onSelectText={onSelectText}
                    baseFontSize={isStory ? 22 : 19}
                    defaultLineHeight={1.08}
                    multiline
                    interactive={interactive}
                    className="font-editorial font-extrabold tracking-tight text-[#181818] block"
                  />
                </div>

                <EditableText
                  as="p"
                  textKey={`${slide.id}:card-${index}:caption`}
                  label={`Card ${index + 1} Description`}
                  value={card.caption}
                  onChange={updateCard(index, 'caption')}
                  onCommit={onCommitHistory}
                  textStyle={textStyles[`${slide.id}:card-${index}:caption`]}
                  selectedTextKey={selectedTextKey}
                  onSelectText={onSelectText}
                  baseFontSize={isStory ? 13 : 11.5}
                  defaultLineHeight={1.42}
                  multiline
                  interactive={interactive}
                  className="font-body font-semibold block"
                  style={{ color: palette.bodyInk }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </WrappedFrame>
  );
}
