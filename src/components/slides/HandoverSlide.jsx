import React from 'react';
import PhotoSlot from '../PhotoSlot';
import EditableText from '../EditableText';
import WrappedFrame from './WrappedFrame';

export default function HandoverSlide({
  slide,
  aspectRatio,
  photos,
  editor = {},
  interactive = true,
}) {
  const isStory = aspectRatio === 'story';
  const { palette, outgoing, incoming } = slide;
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

  const updateGroup = (groupKey, field) => (val) => {
    onUpdateSlide?.(slide.id, (prev) => ({
      ...prev,
      [groupKey]: {
        ...prev[groupKey],
        [field]: val,
      },
    }));
  };

  return (
    <WrappedFrame
      slide={slide}
      aspectRatio={aspectRatio}
      editor={editor}
      interactive={interactive}
    >
      <div className="flex flex-col flex-1 justify-center">
        {/* Outgoing Card */}
        <div
          className="rounded-3xl p-2.5 flex gap-3 items-stretch"
          style={{
            backgroundColor: palette.card,
            border: `2px solid ${palette.ink}`,
            boxShadow: `6px 6px 0px ${palette.ink}`,
            height: isStory ? '284px' : '188px',
          }}
        >
          <div className="w-[46%] shrink-0">
            <PhotoSlot
              slotId={outgoing.photoSlot}
              label={outgoing.slotLabel}
              imageSrc={photos[outgoing.photoSlot]}
              adjustment={photoAdjustments[outgoing.photoSlot]}
              isSelected={interactive && selectedPhotoId === outgoing.photoSlot}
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

          <div className="flex-1 py-1 pr-1.5 flex flex-col justify-between min-w-0">
            <div>
              <span
                className="inline-block px-2.5 py-0.5 rounded-full font-bold uppercase tracking-[0.08em] mb-1.5"
                style={{
                  backgroundColor: palette.ink,
                  color: palette.card,
                }}
              >
                <EditableText
                  as="span"
                  textKey={`${slide.id}:outgoing:badge`}
                  label="Outgoing Badge"
                  value={outgoing.badge}
                  onChange={updateGroup('outgoing', 'badge')}
                  onCommit={onCommitHistory}
                  textStyle={textStyles[`${slide.id}:outgoing:badge`]}
                  selectedTextKey={selectedTextKey}
                  onSelectText={onSelectText}
                  baseFontSize={9}
                  defaultLineHeight={1.2}
                  interactive={interactive}
                />
              </span>
              <EditableText
                as="p"
                textKey={`${slide.id}:outgoing:caption`}
                label="Outgoing Message"
                value={outgoing.caption}
                onChange={updateGroup('outgoing', 'caption')}
                onCommit={onCommitHistory}
                textStyle={textStyles[`${slide.id}:outgoing:caption`]}
                selectedTextKey={selectedTextKey}
                onSelectText={onSelectText}
                baseFontSize={isStory ? 13.5 : 11.8}
                defaultLineHeight={1.32}
                multiline
                interactive={interactive}
                className="font-body font-bold text-[#181818] block"
              />
            </div>

            <div
              className="pt-1.5 border-t"
              style={{ borderColor: 'rgba(24, 24, 24, 0.2)' }}
            >
              <EditableText
                as="div"
                textKey={`${slide.id}:outgoing:names`}
                label="Outgoing Names"
                value={outgoing.names}
                onChange={updateGroup('outgoing', 'names')}
                onCommit={onCommitHistory}
                textStyle={textStyles[`${slide.id}:outgoing:names`]}
                selectedTextKey={selectedTextKey}
                onSelectText={onSelectText}
                baseFontSize={10}
                defaultLineHeight={1.3}
                multiline
                interactive={interactive}
                className="font-body font-bold block"
                style={{ color: palette.bodyInk }}
              />
            </div>
          </div>
        </div>

        {/* Bold Pill Divider Badge */}
        <div className="flex items-center justify-center my-2.5">
          <span
            className="px-4 py-1.5 rounded-full font-body font-bold uppercase tracking-[0.12em] leading-none"
            style={{
              backgroundColor: palette.ink,
              color: palette.card,
              border: `2px solid ${palette.ink}`,
              boxShadow: `3px 3px 0px ${palette.card}`,
            }}
          >
            <EditableText
              as="span"
              textKey={`${slide.id}:dividerBadge`}
              label="Divider Pill"
              value={slide.dividerBadge}
              onChange={(val) =>
                onUpdateSlide?.(slide.id, (prev) => ({
                  ...prev,
                  dividerBadge: val,
                }))
              }
              onCommit={onCommitHistory}
              textStyle={textStyles[`${slide.id}:dividerBadge`]}
              selectedTextKey={selectedTextKey}
              onSelectText={onSelectText}
              baseFontSize={10.5}
              defaultLineHeight={1.1}
              defaultAlign="center"
              interactive={interactive}
            />
          </span>
        </div>

        {/* Incoming Card */}
        <div
          className="rounded-3xl p-2.5 flex flex-row-reverse gap-3 items-stretch"
          style={{
            backgroundColor: palette.card,
            border: `2px solid ${palette.ink}`,
            boxShadow: `6px 6px 0px ${palette.ink}`,
            height: isStory ? '284px' : '188px',
          }}
        >
          <div className="w-[46%] shrink-0">
            <PhotoSlot
              slotId={incoming.photoSlot}
              label={incoming.slotLabel}
              imageSrc={photos[incoming.photoSlot]}
              adjustment={photoAdjustments[incoming.photoSlot]}
              isSelected={interactive && selectedPhotoId === incoming.photoSlot}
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

          <div className="flex-1 py-1 pl-1.5 flex flex-col justify-between min-w-0">
            <div>
              <span
                className="inline-block px-2.5 py-0.5 rounded-full font-bold uppercase tracking-[0.08em] mb-1.5"
                style={{
                  backgroundColor: palette.ink,
                  color: palette.card,
                }}
              >
                <EditableText
                  as="span"
                  textKey={`${slide.id}:incoming:badge`}
                  label="Incoming Badge"
                  value={incoming.badge}
                  onChange={updateGroup('incoming', 'badge')}
                  onCommit={onCommitHistory}
                  textStyle={textStyles[`${slide.id}:incoming:badge`]}
                  selectedTextKey={selectedTextKey}
                  onSelectText={onSelectText}
                  baseFontSize={9}
                  defaultLineHeight={1.2}
                  interactive={interactive}
                />
              </span>
              <EditableText
                as="p"
                textKey={`${slide.id}:incoming:caption`}
                label="Incoming Message"
                value={incoming.caption}
                onChange={updateGroup('incoming', 'caption')}
                onCommit={onCommitHistory}
                textStyle={textStyles[`${slide.id}:incoming:caption`]}
                selectedTextKey={selectedTextKey}
                onSelectText={onSelectText}
                baseFontSize={isStory ? 13.5 : 11.8}
                defaultLineHeight={1.32}
                multiline
                interactive={interactive}
                className="font-body font-bold text-[#181818] block"
              />
            </div>

            <div
              className="pt-1.5 border-t"
              style={{ borderColor: 'rgba(24, 24, 24, 0.2)' }}
            >
              <EditableText
                as="div"
                textKey={`${slide.id}:incoming:names`}
                label="Incoming Names"
                value={incoming.names}
                onChange={updateGroup('incoming', 'names')}
                onCommit={onCommitHistory}
                textStyle={textStyles[`${slide.id}:incoming:names`]}
                selectedTextKey={selectedTextKey}
                onSelectText={onSelectText}
                baseFontSize={10}
                defaultLineHeight={1.3}
                multiline
                interactive={interactive}
                className="font-body font-bold block"
                style={{ color: palette.bodyInk }}
              />
            </div>
          </div>
        </div>
      </div>
    </WrappedFrame>
  );
}
