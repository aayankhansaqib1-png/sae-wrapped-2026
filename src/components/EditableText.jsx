import React, { useLayoutEffect, useRef } from 'react';

export default function EditableText({
  as: Tag = 'span',
  textKey,
  label,
  value = '',
  onChange,
  onCommit,
  textStyle,
  selectedTextKey,
  onSelectText,
  baseFontSize = 14,
  defaultLineHeight = 1.25,
  defaultAlign = 'left',
  multiline = false,
  interactive = true,
  className = '',
  style = {},
}) {
  const ref = useRef(null);
  const commitTimerRef = useRef(null);
  const isSelected = interactive && selectedTextKey === textKey;

  // Uncontrolled DOM sync: never pass {value} as JSX children when contentEditable,
  // so typing on canvas NEVER resets the caret to index 0!
  useLayoutEffect(() => {
    if (!interactive) return;
    const el = ref.current;
    if (!el) return;
    if (document.activeElement !== el && el.textContent !== value) {
      el.textContent = value;
    }
  }, [value, interactive]);

  const computedFontSize = Math.max(
    8,
    baseFontSize + (textStyle?.fontSizeOffset || 0)
  );
  const computedLineHeight = textStyle?.lineHeight ?? defaultLineHeight;
  const computedTextAlign = textStyle?.textAlign ?? defaultAlign;

  const mergedStyle = {
    ...style,
    fontSize: `${computedFontSize}px`,
    lineHeight: computedLineHeight,
    textAlign: computedTextAlign,
  };

  if (!interactive) {
    return (
      <Tag className={className} style={mergedStyle}>
        {value}
      </Tag>
    );
  }

  const handleSelect = (e) => {
    e.stopPropagation();
    onSelectText?.({
      key: textKey,
      label,
      value,
      baseFontSize,
      defaultLineHeight,
      defaultAlign,
      multiline,
      onChange,
    });
  };

  const handleInput = (e) => {
    const nextText = e.currentTarget.textContent ?? '';
    onChange?.(nextText);
    if (commitTimerRef.current) clearTimeout(commitTimerRef.current);
    commitTimerRef.current = setTimeout(() => {
      onCommit?.();
    }, 450);
  };

  const handleBlur = () => {
    if (commitTimerRef.current) {
      clearTimeout(commitTimerRef.current);
      commitTimerRef.current = null;
    }
    onCommit?.();
  };

  const handleKeyDown = (e) => {
    e.stopPropagation();
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const plain = e.clipboardData.getData('text/plain');
    const clean = multiline ? plain : plain.replace(/\r?\n/g, ' ');
    document.execCommand('insertText', false, clean);
  };

  return (
    <Tag
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-selected={isSelected ? 'true' : 'false'}
      onClick={handleSelect}
      onFocus={handleSelect}
      onInput={handleInput}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      className={`canvas-editable ${className}`}
      style={mergedStyle}
    />
  );
}
