import React from 'react';
import { NEO_INK } from '../../data/wrappedData';
import EditableText from '../EditableText';

function NeoBackgroundMotif({ variant, palette, isStory }) {
  const H = isStory ? 960 : 675;
  const isAlternate = variant % 2 === 0;
  const { circle, ink } = palette;

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
      viewBox={`0 0 540 ${H}`}
      preserveAspectRatio="none"
    >
      {/* Large solid corner circle (slide's Circle color) + inner dashed #181818 ring behind top-right counter */}
      <circle
        cx="486"
        cy={isStory ? '72' : '54'}
        r="92"
        fill={circle}
        opacity="0.92"
      />
      <circle
        cx="486"
        cy={isStory ? '72' : '54'}
        r="68"
        stroke={ink}
        strokeWidth="2.2"
        strokeDasharray="6 6"
        fill="none"
        opacity="0.45"
      />

      {/* Subtle secondary motif varied across alternate slides */}
      {isAlternate ? (
        <>
          <path
            d={`M -20 ${H - (isStory ? 135 : 95)} L 560 ${H - (isStory ? 235 : 170)} L 560 ${H + 15} L -20 ${H + 15} Z`}
            fill={ink}
            opacity="0.08"
          />
          <circle
            cx="14"
            cy={isStory ? '520' : '375'}
            r="58"
            stroke={circle}
            strokeWidth="3"
            strokeDasharray="7 7"
            fill="none"
            opacity="0.65"
          />
        </>
      ) : (
        <>
          <circle
            cx="32"
            cy={H - (isStory ? 115 : 82)}
            r="74"
            fill={circle}
            opacity="0.45"
          />
          <circle
            cx="32"
            cy={H - (isStory ? 115 : 82)}
            r="52"
            stroke={ink}
            strokeWidth="2"
            strokeDasharray="5 6"
            fill="none"
            opacity="0.28"
          />
          <path
            d={`M -20 ${H - (isStory ? 150 : 108)} L 560 ${H - (isStory ? 215 : 152)} L 560 ${H + 15} L -20 ${H + 15} Z`}
            fill={ink}
            opacity="0.07"
          />
        </>
      )}
    </svg>
  );
}

export default function WrappedFrame({
  slide,
  aspectRatio,
  editor = {},
  interactive = true,
  children,
}) {
  const isStory = aspectRatio === 'story';
  const { palette } = slide;
  const paddedIndex = `0${slide.number} / 07`;
  const {
    textStyles = {},
    selectedTextKey,
    onSelectText,
    onUpdateSlide,
    onCommitHistory,
  } = editor;

  const updateField = (field) => (nextValue) => {
    onUpdateSlide?.(slide.id, (prev) => ({ ...prev, [field]: nextValue }));
  };

  const headlineBaseSize =
    slide.headline.length > 21
      ? isStory
        ? 42
        : 35
      : isStory
      ? 50
      : 42;

  return (
    <div
      className="relative w-full h-full overflow-hidden flex flex-col justify-between font-sans"
      style={{
        backgroundColor: palette.bg,
        color: palette.ink,
        paddingLeft: isStory ? '28px' : '26px',
        paddingRight: isStory ? '28px' : '26px',
        paddingTop: isStory ? '48px' : '26px',
        paddingBottom: isStory ? '38px' : '20px',
      }}
    >
      {/* Signature Neo-Brutalist Corner Circle & Dashed Ring Motif */}
      <NeoBackgroundMotif
        variant={slide.number}
        palette={palette}
        isStory={isStory}
      />

      {/* Subtle Printed Paper Grain */}
      <div className="wrapped-grain absolute inset-0 pointer-events-none z-[1] opacity-25" />

      {/* Header Row: Category Tag Pill + Slide Counter Pill + Headline + Accent Bar */}
      <div className="relative z-10 shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span
            className="inline-flex items-center px-3.5 py-1 rounded-full font-bold uppercase tracking-[0.14em]"
            style={{
              backgroundColor: palette.ink,
              color: palette.card,
            }}
          >
            <EditableText
              as="span"
              textKey={`${slide.id}:tag`}
              label="Top Category Pill"
              value={slide.tag}
              onChange={updateField('tag')}
              onCommit={onCommitHistory}
              textStyle={textStyles[`${slide.id}:tag`]}
              selectedTextKey={selectedTextKey}
              onSelectText={onSelectText}
              baseFontSize={9.5}
              defaultLineHeight={1.2}
              defaultAlign="left"
              interactive={interactive}
            />
          </span>
          <span
            className="inline-flex items-center px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.12em] shrink-0"
            style={{
              backgroundColor: palette.ink,
              color: palette.card,
            }}
          >
            {paddedIndex}
          </span>
        </div>

        <EditableText
          as="h1"
          textKey={`${slide.id}:headline`}
          label="Headline"
          value={slide.headline}
          onChange={updateField('headline')}
          onCommit={onCommitHistory}
          textStyle={textStyles[`${slide.id}:headline`]}
          selectedTextKey={selectedTextKey}
          onSelectText={onSelectText}
          baseFontSize={headlineBaseSize}
          defaultLineHeight={0.94}
          defaultAlign="left"
          multiline
          interactive={interactive}
          className="font-display tracking-[-0.03em] block"
          style={{ color: palette.ink }}
        />

        {/* Headline Accent Bar filled with slide's Card Surface + 2px #181818 border */}
        <div
          className="mt-2 h-2.5 w-28 rounded-full"
          style={{
            backgroundColor: palette.card,
            border: `2px solid ${palette.ink}`,
          }}
        />
      </div>

      {/* Main Content Area */}
      <div
        className={`relative z-10 flex-1 min-h-0 flex flex-col justify-center ${
          isStory ? 'my-5' : 'my-3'
        }`}
      >
        {children}
      </div>

      {/* Clean Footer: @SAE_UET • [SUBTAG] left + AEC 2026 pill right */}
      <div className="relative z-10 shrink-0 flex items-center justify-between gap-2 pt-1">
        <div
          className="flex items-center gap-1.5 font-bold uppercase tracking-[0.14em] min-w-0"
          style={{ color: palette.ink }}
        >
          <EditableText
            as="span"
            textKey={`${slide.id}:handle`}
            label="Footer Handle"
            value={slide.handle}
            onChange={updateField('handle')}
            onCommit={onCommitHistory}
            textStyle={textStyles[`${slide.id}:handle`]}
            selectedTextKey={selectedTextKey}
            onSelectText={onSelectText}
            baseFontSize={10.5}
            defaultLineHeight={1.2}
            defaultAlign="left"
            interactive={interactive}
            className="shrink-0"
          />
          <span className="text-[10.5px] opacity-75">•</span>
          <EditableText
            as="span"
            textKey={`${slide.id}:footerSubtag`}
            label="Footer Subtag"
            value={slide.footerSubtag || ''}
            onChange={updateField('footerSubtag')}
            onCommit={onCommitHistory}
            textStyle={textStyles[`${slide.id}:footerSubtag`]}
            selectedTextKey={selectedTextKey}
            onSelectText={onSelectText}
            baseFontSize={10.5}
            defaultLineHeight={1.2}
            defaultAlign="left"
            interactive={interactive}
            className="truncate"
          />
        </div>
        <span
          className="shrink-0 px-3 py-0.5 rounded-full font-bold uppercase tracking-[0.12em]"
          style={{
            backgroundColor: palette.card,
            color: palette.ink,
            border: `2px solid ${palette.ink}`,
          }}
        >
          <EditableText
            as="span"
            textKey={`${slide.id}:footerBadge`}
            label="Footer Pill Badge"
            value={slide.footerBadge || NEO_INK.footerBadge}
            onChange={updateField('footerBadge')}
            onCommit={onCommitHistory}
            textStyle={textStyles[`${slide.id}:footerBadge`]}
            selectedTextKey={selectedTextKey}
            onSelectText={onSelectText}
            baseFontSize={10}
            defaultLineHeight={1.2}
            defaultAlign="center"
            interactive={interactive}
          />
        </span>
      </div>
    </div>
  );
}
