import React from 'react';
import PhotoSlot from '../PhotoSlot';
import EditableText from '../EditableText';
import WrappedFrame from './WrappedFrame';

export default function SoloSlide({
  slide,
  aspectRatio,
  photos,
  editor = {},
  interactive = true,
}) {
  const isStory = aspectRatio === 'story';
  const { palette } = slide;
  const [first, second, third] = slide.items;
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
          isStory ? 'gap-5' : 'gap-3.5'
        }`}
      >
        {/* Featured Full-Width Card #1 */}
        {first && (
          <div
            className="rounded-3xl overflow-hidden flex flex-col"
            style={{
              backgroundColor: palette.card,
              border: `2px solid ${palette.ink}`,
              boxShadow: `6px 6px 0px ${palette.ink}`,
              height: isStory ? '332px' : '212px',
            }}
          >
            <div className="flex-1 min-h-0 p-2 pb-0">
              <PhotoSlot
                slotId={first.photoSlot}
                label={first.slotLabel}
                imageSrc={photos[first.photoSlot]}
                adjustment={photoAdjustments[first.photoSlot]}
                isSelected={interactive && selectedPhotoId === first.photoSlot}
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
            <div className="px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <EditableText
                  as="h2"
                  textKey={`${slide.id}:item-0:title`}
                  label="Event 1 Title"
                  value={first.title}
                  onChange={updateItem(0, 'title')}
                  onCommit={onCommitHistory}
                  textStyle={textStyles[`${slide.id}:item-0:title`]}
                  selectedTextKey={selectedTextKey}
                  onSelectText={onSelectText}
                  baseFontSize={isStory ? 19.5 : 16.5}
                  defaultLineHeight={1.15}
                  interactive={interactive}
                  className="font-editorial font-extrabold tracking-tight text-[#181818] block"
                />
                <EditableText
                  as="p"
                  textKey={`${slide.id}:item-0:caption`}
                  label="Event 1 Caption"
                  value={first.caption}
                  onChange={updateItem(0, 'caption')}
                  onCommit={onCommitHistory}
                  textStyle={textStyles[`${slide.id}:item-0:caption`]}
                  selectedTextKey={selectedTextKey}
                  onSelectText={onSelectText}
                  baseFontSize={isStory ? 12.5 : 11}
                  defaultLineHeight={1.3}
                  interactive={interactive}
                  className="font-body font-semibold mt-0.5 block"
                  style={{ color: palette.bodyInk }}
                />
              </div>
              <span
                className="shrink-0 px-2.5 py-1 rounded-full font-display text-[12px]"
                style={{
                  backgroundColor: palette.ink,
                  color: palette.card,
                }}
              >
                01
              </span>
            </div>
          </div>
        )}

        {/* Bottom 2-Column Neo-Brutalist Cards #2 & #3 */}
        <div
          className="grid grid-cols-2 gap-3.5"
          style={{ height: isStory ? '332px' : '212px' }}
        >
          {[second, third].map(
            (item, idx) =>
              item && (
                <div
                  key={item.id}
                  className="rounded-3xl overflow-hidden flex flex-col"
                  style={{
                    backgroundColor: palette.card,
                    border: `2px solid ${palette.ink}`,
                    boxShadow: `6px 6px 0px ${palette.ink}`,
                  }}
                >
                  <div className="flex-1 min-h-0 p-2 pb-0">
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
                  <div className="px-3.5 py-2.5 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-1.5">
                      <EditableText
                        as="h2"
                        textKey={`${slide.id}:item-${idx + 1}:title`}
                        label={`Event ${idx + 2} Title`}
                        value={item.title}
                        onChange={updateItem(idx + 1, 'title')}
                        onCommit={onCommitHistory}
                        textStyle={textStyles[`${slide.id}:item-${idx + 1}:title`]}
                        selectedTextKey={selectedTextKey}
                        onSelectText={onSelectText}
                        baseFontSize={isStory ? 15 : 13}
                        defaultLineHeight={1.12}
                        multiline
                        interactive={interactive}
                        className="font-editorial font-extrabold tracking-tight text-[#181818] block flex-1"
                      />
                      <span
                        className="shrink-0 px-2 py-0.5 rounded-full font-display text-[10px]"
                        style={{
                          backgroundColor: palette.ink,
                          color: palette.card,
                        }}
                      >
                        0{idx + 2}
                      </span>
                    </div>
                    <EditableText
                      as="p"
                      textKey={`${slide.id}:item-${idx + 1}:caption`}
                      label={`Event ${idx + 2} Caption`}
                      value={item.caption}
                      onChange={updateItem(idx + 1, 'caption')}
                      onCommit={onCommitHistory}
                      textStyle={textStyles[`${slide.id}:item-${idx + 1}:caption`]}
                      selectedTextKey={selectedTextKey}
                      onSelectText={onSelectText}
                      baseFontSize={isStory ? 11.5 : 10.5}
                      defaultLineHeight={1.3}
                      multiline
                      interactive={interactive}
                      className="font-body font-semibold mt-1 block"
                      style={{ color: palette.bodyInk }}
                    />
                  </div>
                </div>
              )
          )}
        </div>
      </div>
    </WrappedFrame>
  );
}
