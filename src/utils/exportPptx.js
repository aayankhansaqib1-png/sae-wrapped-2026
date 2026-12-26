import PptxGenJS from 'pptxgenjs';
import { ASPECT_RATIOS, NEO_INK } from '../data/wrappedData';

const cleanHex = (hex) => (hex || '#181818').replace('#', '').toUpperCase();

const INK = cleanHex(NEO_INK.ink);
const BODY_INK = cleanHex(NEO_INK.bodyInk);

const DISPLAY_FONT = 'Archivo Black';
const EDITORIAL_FONT = 'Syne';
const BODY_FONT = 'DM Sans';

function getSlideColors(slideData) {
  return {
    bg: cleanHex(slideData.palette.bg),
    card: cleanHex(slideData.palette.card),
    circle: cleanHex(slideData.palette.circle),
  };
}

function addNeoCard(
  s,
  pptx,
  { x, y, w, h, fill, shadowColor = INK, offset = 0.08, radius = 0.2 }
) {
  // Hard offset shadow rectangle
  s.addShape(pptx.ShapeType.roundRect, {
    x: x + offset,
    y: y + offset,
    w,
    h,
    rectRadius: radius,
    fill: { color: shadowColor },
    line: { color: shadowColor, width: 0 },
  });
  // Main bordered card
  s.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: radius,
    fill: { color: fill },
    line: { color: INK, width: 2 },
  });
}

function addNeoPhotoFrame(s, pptx, photoDataUrl, { x, y, w, h, slotColor }) {
  if (photoDataUrl) {
    s.addShape(pptx.ShapeType.roundRect, {
      x,
      y,
      w,
      h,
      rectRadius: 0.14,
      fill: { color: INK },
      line: { color: INK, width: 2 },
    });
    const inset = 0.02;
    s.addImage({
      data: photoDataUrl,
      x: x + inset,
      y: y + inset,
      w: w - inset * 2,
      h: h - inset * 2,
      sizing: { type: 'cover', w: w - inset * 2, h: h - inset * 2 },
    });
  } else {
    // Clean empty slot in slide's Circle/Empty Slot color with dashed dark border and NO helper text
    s.addShape(pptx.ShapeType.roundRect, {
      x,
      y,
      w,
      h,
      rectRadius: 0.14,
      fill: { color: slotColor },
      line: { color: INK, width: 1.5, dashType: 'dash', transparency: 55 },
    });
  }
}

function addNeoChrome(s, pptx, { slideData, dims, isStory }) {
  const W = dims.pptxWidth;
  const H = dims.pptxHeight;
  const padX = isStory ? 0.34 : 0.38;
  const contentW = W - padX * 2;
  const isAlternate = slideData.number % 2 === 0;
  const colors = getSlideColors(slideData);

  s.background = { color: colors.bg };

  // Large solid corner circle (slide's Circle color) + inner dashed #181818 ring behind top-right counter
  const circleR = isStory ? 1.85 : 2.1;
  const cx = W - circleR * 0.56;
  const cy = -circleR * 0.28;
  s.addShape(pptx.ShapeType.ellipse, {
    x: cx,
    y: cy,
    w: circleR,
    h: circleR,
    fill: { color: colors.circle, transparency: 8 },
    line: { color: colors.circle, width: 0 },
  });

  const innerR = circleR * 0.74;
  s.addShape(pptx.ShapeType.ellipse, {
    x: cx + (circleR - innerR) / 2,
    y: cy + (circleR - innerR) / 2,
    w: innerR,
    h: innerR,
    fill: { color: colors.circle, transparency: 100 },
    line: { color: INK, width: 1.8, dashType: 'dash', transparency: 55 },
  });

  // Subtle secondary decorative circle on alternate/odd slides
  if (!isAlternate) {
    s.addShape(pptx.ShapeType.ellipse, {
      x: -0.45,
      y: H - (isStory ? 1.8 : 1.5),
      w: 1.55,
      h: 1.55,
      fill: { color: colors.circle, transparency: 55 },
      line: { color: colors.circle, width: 0 },
    });
  } else {
    s.addShape(pptx.ShapeType.ellipse, {
      x: -0.5,
      y: H * 0.48,
      w: 1.25,
      h: 1.25,
      fill: { color: colors.bg, transparency: 100 },
      line: { color: colors.circle, width: 2, dashType: 'dash', transparency: 35 },
    });
  }

  // Top Row: #181818 Category Tag Pill + #181818 Slide Counter Pill (text in slide's Card color)
  const topY = isStory ? 0.46 : 0.34;
  const tagText = slideData.tag.toUpperCase();
  const tagW = Math.min(contentW - 1.2, Math.max(2.35, tagText.length * 0.088 + 0.42));

  s.addShape(pptx.ShapeType.roundRect, {
    x: padX,
    y: topY,
    w: tagW,
    h: 0.32,
    rectRadius: 0.5,
    fill: { color: INK },
    line: { color: INK, width: 0 },
  });
  s.addText(tagText, {
    x: padX + 0.06,
    y: topY,
    w: tagW - 0.12,
    h: 0.32,
    fontFace: BODY_FONT,
    fontSize: isStory ? 8 : 8.5,
    bold: true,
    color: colors.card,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  const idxW = 0.94;
  s.addShape(pptx.ShapeType.roundRect, {
    x: W - padX - idxW,
    y: topY,
    w: idxW,
    h: 0.32,
    rectRadius: 0.5,
    fill: { color: INK },
    line: { color: INK, width: 0 },
  });
  s.addText(`0${slideData.number} / 07`, {
    x: W - padX - idxW,
    y: topY,
    w: idxW,
    h: 0.32,
    fontFace: BODY_FONT,
    fontSize: 8.8,
    bold: true,
    color: colors.card,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  // Main Headline
  const headY = topY + 0.4;
  const isLongHeadline = slideData.headline.length > 21;
  s.addText(slideData.headline, {
    x: padX,
    y: headY,
    w: contentW,
    h: isStory ? (isLongHeadline ? 0.95 : 0.85) : isLongHeadline ? 0.85 : 0.74,
    fontFace: DISPLAY_FONT,
    fontSize: isLongHeadline ? (isStory ? 26 : 28) : isStory ? 31 : 33,
    bold: true,
    color: INK,
    valign: 'top',
    margin: 0,
  });

  // Headline Accent Pill Bar filled with slide's Card color + 2pt Charcoal Border
  const barY = headY + (isStory ? (isLongHeadline ? 0.96 : 0.84) : isLongHeadline ? 0.84 : 0.74);
  s.addShape(pptx.ShapeType.roundRect, {
    x: padX,
    y: barY,
    w: 1.5,
    h: 0.14,
    rectRadius: 0.5,
    fill: { color: colors.card },
    line: { color: INK, width: 2 },
  });

  // Clean Footer: @SAE_UET • [SUBTAG] left + AEC 2026 pill right (filled with slide's Card color)
  const footerY = H - (isStory ? 0.54 : 0.46);
  const subtag = (slideData.footerSubtag || '2026 WRAPPED').toUpperCase();
  s.addText(`${slideData.handle.toUpperCase()} • ${subtag}`, {
    x: padX,
    y: footerY,
    w: contentW - 1.35,
    h: 0.3,
    fontFace: BODY_FONT,
    fontSize: 9,
    bold: true,
    color: INK,
    valign: 'middle',
    margin: 0,
  });

  const badgeW = 1.15;
  s.addShape(pptx.ShapeType.roundRect, {
    x: W - padX - badgeW,
    y: footerY,
    w: badgeW,
    h: 0.3,
    rectRadius: 0.5,
    fill: { color: colors.card },
    line: { color: INK, width: 2 },
  });
  s.addText((slideData.footerBadge || 'AEC 2026').toUpperCase(), {
    x: W - padX - badgeW,
    y: footerY,
    w: badgeW,
    h: 0.3,
    fontFace: BODY_FONT,
    fontSize: 8.5,
    bold: true,
    color: INK,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  return { padX, contentW, contentStartY: barY + (isStory ? 0.32 : 0.24), colors };
}

function buildCollabSlide(pptx, slideData, photos, dims, isStory) {
  const s = pptx.addSlide();
  const { padX, contentW, contentStartY, colors } = addNeoChrome(s, pptx, {
    slideData,
    dims,
    isStory,
  });

  const cardH = isStory ? 1.8 : 1.58;
  const gap = isStory ? 0.32 : 0.22;

  slideData.items.forEach((item, i) => {
    const cy = contentStartY + i * (cardH + gap);
    addNeoCard(s, pptx, { x: padX, y: cy, w: contentW, h: cardH, fill: colors.card });

    const photoW = isStory ? 1.55 : 1.75;
    addNeoPhotoFrame(s, pptx, photos[item.photoSlot], {
      x: padX + 0.14,
      y: cy + 0.14,
      w: photoW,
      h: cardH - 0.28,
      slotColor: colors.circle,
    });

    const tx = padX + 0.14 + photoW + 0.18;
    const tw = contentW - (0.14 + photoW + 0.34);

    // Date pill
    s.addShape(pptx.ShapeType.roundRect, {
      x: tx,
      y: cy + 0.16,
      w: 1.24,
      h: 0.26,
      rectRadius: 0.5,
      fill: { color: INK },
      line: { color: INK, width: 0 },
    });
    s.addText(item.date.toUpperCase(), {
      x: tx,
      y: cy + 0.16,
      w: 1.24,
      h: 0.26,
      fontFace: BODY_FONT,
      fontSize: 8,
      bold: true,
      color: colors.card,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });

    s.addText(item.title, {
      x: tx,
      y: cy + 0.48,
      w: tw,
      h: 0.38,
      fontFace: EDITORIAL_FONT,
      fontSize: isStory ? 14.5 : 15.5,
      bold: true,
      color: INK,
      valign: 'top',
      margin: 0,
    });

    s.addText(item.subtitle, {
      x: tx,
      y: cy + 0.88,
      w: tw,
      h: cardH - 0.98,
      fontFace: BODY_FONT,
      fontSize: isStory ? 9.8 : 10.5,
      bold: true,
      color: BODY_INK,
      valign: 'top',
      margin: 0,
    });
  });

  // Partner strip pill card
  const stripY = contentStartY + 3 * (cardH + gap) + 0.04;
  addNeoCard(s, pptx, {
    x: padX,
    y: stripY,
    w: contentW,
    h: 0.42,
    fill: colors.card,
    offset: 0.06,
    radius: 0.5,
  });
  s.addText(slideData.footerStrip, {
    x: padX + 0.16,
    y: stripY,
    w: contentW - 0.32,
    h: 0.42,
    fontFace: BODY_FONT,
    fontSize: isStory ? 9.2 : 9.8,
    bold: true,
    color: INK,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });
}

function buildSoloSlide(pptx, slideData, photos, dims, isStory) {
  const s = pptx.addSlide();
  const { padX, contentW, contentStartY, colors } = addNeoChrome(s, pptx, {
    slideData,
    dims,
    isStory,
  });
  const [first, second, third] = slideData.items;

  // Featured top card #1
  const block1H = isStory ? 3.45 : 2.95;
  addNeoCard(s, pptx, {
    x: padX,
    y: contentStartY,
    w: contentW,
    h: block1H,
    fill: colors.card,
  });

  if (first) {
    const pH = block1H - 0.9;
    addNeoPhotoFrame(s, pptx, photos[first.photoSlot], {
      x: padX + 0.14,
      y: contentStartY + 0.14,
      w: contentW - 0.28,
      h: pH,
      slotColor: colors.circle,
    });

    s.addText(first.title, {
      x: padX + 0.18,
      y: contentStartY + pH + 0.2,
      w: contentW - 0.85,
      h: 0.34,
      fontFace: EDITORIAL_FONT,
      fontSize: isStory ? 14.5 : 15.5,
      bold: true,
      color: INK,
      margin: 0,
    });
    s.addText(first.caption, {
      x: padX + 0.18,
      y: contentStartY + pH + 0.54,
      w: contentW - 0.85,
      h: 0.28,
      fontFace: BODY_FONT,
      fontSize: isStory ? 9.8 : 10.2,
      bold: true,
      color: BODY_INK,
      margin: 0,
    });

    s.addShape(pptx.ShapeType.roundRect, {
      x: padX + contentW - 0.62,
      y: contentStartY + pH + 0.28,
      w: 0.44,
      h: 0.34,
      rectRadius: 0.5,
      fill: { color: INK },
      line: { color: INK, width: 0 },
    });
    s.addText('01', {
      x: padX + contentW - 0.62,
      y: contentStartY + pH + 0.28,
      w: 0.44,
      h: 0.34,
      fontFace: DISPLAY_FONT,
      fontSize: 9.5,
      color: colors.card,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
  }

  // Bottom 2-column cards #2 & #3
  const row2Y = contentStartY + block1H + (isStory ? 0.34 : 0.26);
  const row2H = isStory ? 3.45 : 2.95;
  const colGap = 0.26;
  const colW = (contentW - colGap) / 2;

  [second, third].forEach((item, idx) => {
    if (!item) return;
    const cx = padX + idx * (colW + colGap);
    addNeoCard(s, pptx, { x: cx, y: row2Y, w: colW, h: row2H, fill: colors.card });

    const pH = row2H - 1.06;
    addNeoPhotoFrame(s, pptx, photos[item.photoSlot], {
      x: cx + 0.14,
      y: row2Y + 0.14,
      w: colW - 0.28,
      h: pH,
      slotColor: colors.circle,
    });

    s.addText(item.title, {
      x: cx + 0.16,
      y: row2Y + pH + 0.2,
      w: colW - 0.56,
      h: 0.42,
      fontFace: EDITORIAL_FONT,
      fontSize: isStory ? 11.5 : 12.2,
      bold: true,
      color: INK,
      valign: 'top',
      margin: 0,
    });

    s.addShape(pptx.ShapeType.roundRect, {
      x: cx + colW - 0.48,
      y: row2Y + pH + 0.18,
      w: 0.34,
      h: 0.24,
      rectRadius: 0.5,
      fill: { color: INK },
      line: { color: INK, width: 0 },
    });
    s.addText(`0${idx + 2}`, {
      x: cx + colW - 0.48,
      y: row2Y + pH + 0.18,
      w: 0.34,
      h: 0.24,
      fontFace: DISPLAY_FONT,
      fontSize: 7.8,
      color: colors.card,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });

    s.addText(item.caption, {
      x: cx + 0.16,
      y: row2Y + pH + 0.62,
      w: colW - 0.32,
      h: 0.36,
      fontFace: BODY_FONT,
      fontSize: isStory ? 9.2 : 9.8,
      bold: true,
      color: BODY_INK,
      valign: 'top',
      margin: 0,
    });
  });
}

function buildSplitCardsSlide(pptx, slideData, photos, dims, isStory) {
  const s = pptx.addSlide();
  const { padX, contentW, contentStartY, colors } = addNeoChrome(s, pptx, {
    slideData,
    dims,
    isStory,
  });

  const cardH = isStory ? 3.2 : 2.86;
  const gap = isStory ? 0.42 : 0.34;

  slideData.cards.forEach((card, idx) => {
    const cy = contentStartY + idx * (cardH + gap);
    const reversed = idx % 2 === 1;

    addNeoCard(s, pptx, { x: padX, y: cy, w: contentW, h: cardH, fill: colors.card });

    const photoW = contentW * 0.45;
    const photoX = reversed ? padX + contentW - photoW - 0.16 : padX + 0.16;
    const textX = reversed ? padX + 0.22 : padX + photoW + 0.32;
    const textW = contentW - photoW - 0.52;

    addNeoPhotoFrame(s, pptx, photos[card.photoSlot], {
      x: photoX,
      y: cy + 0.16,
      w: photoW,
      h: cardH - 0.32,
      slotColor: colors.circle,
    });

    // Date pill
    s.addShape(pptx.ShapeType.roundRect, {
      x: textX,
      y: cy + 0.22,
      w: 1.32,
      h: 0.28,
      rectRadius: 0.5,
      fill: { color: INK },
      line: { color: INK, width: 0 },
    });
    s.addText(card.date.toUpperCase(), {
      x: textX,
      y: cy + 0.22,
      w: 1.32,
      h: 0.28,
      fontFace: BODY_FONT,
      fontSize: 8.5,
      bold: true,
      color: colors.card,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });

    s.addText(card.title, {
      x: textX,
      y: cy + 0.58,
      w: textW,
      h: 0.62,
      fontFace: EDITORIAL_FONT,
      fontSize: isStory ? 15 : 16.5,
      bold: true,
      color: INK,
      valign: 'top',
      margin: 0,
    });

    s.addText(card.caption, {
      x: textX,
      y: cy + 1.24,
      w: textW,
      h: cardH - 1.4,
      fontFace: BODY_FONT,
      fontSize: isStory ? 10 : 10.8,
      bold: true,
      color: BODY_INK,
      valign: 'top',
      margin: 0,
    });
  });
}

function buildWelcomeSlide(pptx, slideData, photos, dims, isStory) {
  const s = pptx.addSlide();
  const { padX, contentW, contentStartY, colors } = addNeoChrome(s, pptx, {
    slideData,
    dims,
    isStory,
  });

  s.addText(slideData.subtext, {
    x: padX,
    y: contentStartY - 0.04,
    w: contentW,
    h: 0.48,
    fontFace: BODY_FONT,
    fontSize: isStory ? 10.5 : 11,
    bold: true,
    color: INK,
    margin: 0,
  });

  // 2-Photo Neo-Brutalist Collage
  const collageY = contentStartY + (isStory ? 0.56 : 0.48);
  const collageH = isStory ? 4.7 : 4.15;
  const colGap = 0.24;
  const leftW = contentW * 0.57;
  const rightW = contentW - leftW - colGap;
  const rightX = padX + leftW + colGap;

  // Left Photo Card
  addNeoCard(s, pptx, { x: padX, y: collageY, w: leftW, h: collageH, fill: colors.card });
  addNeoPhotoFrame(s, pptx, photos[slideData.photos[0].photoSlot], {
    x: padX + 0.14,
    y: collageY + 0.14,
    w: leftW - 0.28,
    h: collageH - 0.28,
    slotColor: colors.circle,
  });

  // Right AEC '26 Charcoal Stamp Card
  const stampH = 0.78;
  addNeoCard(s, pptx, {
    x: rightX,
    y: collageY,
    w: rightW,
    h: stampH,
    fill: INK,
    shadowColor: colors.card,
    offset: 0.06,
  });
  s.addText("AEC '26", {
    x: rightX,
    y: collageY + 0.08,
    w: rightW,
    h: 0.36,
    fontFace: DISPLAY_FONT,
    fontSize: 15,
    color: colors.card,
    align: 'center',
    margin: 0,
  });
  s.addText('WELCOME NIGHT', {
    x: rightX,
    y: collageY + 0.45,
    w: rightW,
    h: 0.24,
    fontFace: BODY_FONT,
    fontSize: 8,
    bold: true,
    color: colors.card,
    align: 'center',
    margin: 0,
  });

  // Right Secondary Photo Card
  const photo2Y = collageY + stampH + 0.24;
  const photo2H = collageH - stampH - 0.24;
  addNeoCard(s, pptx, {
    x: rightX,
    y: photo2Y,
    w: rightW,
    h: photo2H,
    fill: colors.card,
  });
  addNeoPhotoFrame(s, pptx, photos[slideData.photos[1].photoSlot], {
    x: rightX + 0.14,
    y: photo2Y + 0.14,
    w: rightW - 0.28,
    h: photo2H - 0.28,
    slotColor: colors.circle,
  });

  // 3 Highlight Pills
  const pillsY = collageY + collageH + (isStory ? 0.34 : 0.26);
  const pillGap = 0.16;
  const pillW = (contentW - pillGap * 2) / 3;
  slideData.highlights.forEach((pillText, idx) => {
    const px = padX + idx * (pillW + pillGap);
    const isPrimary = idx === 0;
    addNeoCard(s, pptx, {
      x: px,
      y: pillsY,
      w: pillW,
      h: 0.4,
      fill: isPrimary ? INK : colors.card,
      shadowColor: INK,
      offset: 0.04,
      radius: 0.5,
    });
    s.addText(pillText.toUpperCase(), {
      x: px + 0.06,
      y: pillsY,
      w: pillW - 0.12,
      h: 0.4,
      fontFace: BODY_FONT,
      fontSize: isStory ? 8.5 : 9,
      bold: true,
      color: isPrimary ? colors.card : INK,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
  });
}

function buildHandoverSlide(pptx, slideData, photos, dims, isStory) {
  const s = pptx.addSlide();
  const { padX, contentW, contentStartY, colors } = addNeoChrome(s, pptx, {
    slideData,
    dims,
    isStory,
  });
  const W = dims.pptxWidth;
  const { outgoing, incoming } = slideData;

  const cardH = isStory ? 2.95 : 2.58;
  const badgeH = 0.36;
  const card2Y = contentStartY + cardH + (isStory ? 0.64 : 0.56);

  const renderCabinetCard = (cab, y, reversed) => {
    addNeoCard(s, pptx, { x: padX, y, w: contentW, h: cardH, fill: colors.card });

    const photoW = contentW * 0.45;
    const photoX = reversed ? padX + contentW - photoW - 0.15 : padX + 0.15;
    const textX = reversed ? padX + 0.2 : padX + photoW + 0.3;
    const textW = contentW - photoW - 0.48;

    addNeoPhotoFrame(s, pptx, photos[cab.photoSlot], {
      x: photoX,
      y: y + 0.15,
      w: photoW,
      h: cardH - 0.3,
      slotColor: colors.circle,
    });

    s.addShape(pptx.ShapeType.roundRect, {
      x: textX,
      y: y + 0.18,
      w: textW,
      h: 0.28,
      rectRadius: 0.5,
      fill: { color: INK },
      line: { color: INK, width: 0 },
    });
    s.addText(cab.badge.toUpperCase(), {
      x: textX + 0.06,
      y: y + 0.18,
      w: textW - 0.12,
      h: 0.28,
      fontFace: BODY_FONT,
      fontSize: isStory ? 7.5 : 8.2,
      bold: true,
      color: colors.card,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });

    s.addText(`"${cab.caption}"`, {
      x: textX,
      y: y + 0.54,
      w: textW,
      h: 1.15,
      fontFace: BODY_FONT,
      fontSize: isStory ? 10.5 : 11.2,
      bold: true,
      color: INK,
      valign: 'top',
      margin: 0,
    });

    s.addShape(pptx.ShapeType.line, {
      x: textX,
      y: y + cardH - 0.62,
      w: textW,
      h: 0,
      line: { color: INK, width: 0.75, transparency: 78 },
    });

    s.addText(cab.names, {
      x: textX,
      y: y + cardH - 0.56,
      w: textW,
      h: 0.44,
      fontFace: BODY_FONT,
      fontSize: isStory ? 9 : 9.5,
      bold: true,
      color: BODY_INK,
      valign: 'bottom',
      margin: 0,
    });
  };

  renderCabinetCard(outgoing, contentStartY, false);
  renderCabinetCard(incoming, card2Y, true);

  // Center Pill Divider
  const midY = contentStartY + cardH + (card2Y - (contentStartY + cardH)) / 2;
  const badgeW = Math.min(contentW - 0.8, 2.75);
  const badgeX = (W - badgeW) / 2;
  addNeoCard(s, pptx, {
    x: badgeX,
    y: midY - badgeH / 2,
    w: badgeW,
    h: badgeH,
    fill: INK,
    shadowColor: colors.card,
    offset: 0.04,
    radius: 0.5,
  });
  s.addText(slideData.dividerBadge.toUpperCase(), {
    x: badgeX + 0.08,
    y: midY - badgeH / 2,
    w: badgeW - 0.16,
    h: badgeH,
    fontFace: BODY_FONT,
    fontSize: isStory ? 8.8 : 9.5,
    bold: true,
    color: colors.card,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });
}

function buildTop5Slide(pptx, slideData, photos, dims, isStory) {
  const s = pptx.addSlide();
  const { padX, contentW, contentStartY, colors } = addNeoChrome(s, pptx, {
    slideData,
    dims,
    isStory,
  });

  // Hero Photo Card
  const heroH = isStory ? 2.25 : 1.98;
  addNeoCard(s, pptx, {
    x: padX,
    y: contentStartY,
    w: contentW,
    h: heroH,
    fill: colors.card,
  });
  addNeoPhotoFrame(s, pptx, photos[slideData.heroPhoto.photoSlot], {
    x: padX + 0.12,
    y: contentStartY + 0.12,
    w: contentW - 0.24,
    h: heroH - 0.24,
    slotColor: colors.circle,
  });

  // Top 5 Numbered Cards
  const listStartY = contentStartY + heroH + (isStory ? 0.3 : 0.22);
  const rowH = isStory ? 0.82 : 0.76;
  const rowGap = isStory ? 0.18 : 0.14;

  slideData.memories.forEach((mem, idx) => {
    const ry = listStartY + idx * (rowH + rowGap);
    const isTop1 = idx === 0;

    addNeoCard(s, pptx, {
      x: padX,
      y: ry,
      w: contentW,
      h: rowH,
      fill: isTop1 ? INK : colors.card,
      shadowColor: isTop1 ? colors.card : INK,
      offset: 0.05,
      radius: 0.18,
    });

    s.addText(mem.rank, {
      x: padX + 0.1,
      y: ry,
      w: 0.65,
      h: rowH,
      fontFace: DISPLAY_FONT,
      fontSize: isStory ? 19 : 20,
      color: isTop1 ? colors.card : INK,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });

    s.addText(mem.title, {
      x: padX + 0.8,
      y: ry + 0.08,
      w: contentW - 0.98,
      h: 0.32,
      fontFace: EDITORIAL_FONT,
      fontSize: isStory ? 13 : 14,
      bold: true,
      color: isTop1 ? colors.card : INK,
      valign: 'bottom',
      margin: 0,
    });

    s.addText(mem.subtitle, {
      x: padX + 0.8,
      y: ry + 0.4,
      w: contentW - 0.98,
      h: 0.28,
      fontFace: BODY_FONT,
      fontSize: isStory ? 9.5 : 10,
      bold: true,
      color: isTop1 ? colors.circle : BODY_INK,
      valign: 'top',
      margin: 0,
    });
  });
}

export async function exportWrappedToPptx(slides, photos, aspectRatioId) {
  const dims = ASPECT_RATIOS[aspectRatioId] || ASPECT_RATIOS.post;
  const isStory = aspectRatioId === 'story';
  const pptx = new PptxGenJS();

  const layoutName = isStory ? 'IG_STORY_9_16' : 'IG_POST_4_5';
  pptx.defineLayout({
    name: layoutName,
    width: dims.pptxWidth,
    height: dims.pptxHeight,
  });
  pptx.layout = layoutName;
  pptx.author = 'SAE UET Lahore (@sae_uet)';
  pptx.title = 'SAE UET Lahore — 2026 Wrapped';
  pptx.subject = 'Editable Canva Deck (7 Instagram Slides)';

  slides.forEach((slideData) => {
    switch (slideData.type) {
      case 'collabs':
        buildCollabSlide(pptx, slideData, photos, dims, isStory);
        break;
      case 'solo':
        buildSoloSlide(pptx, slideData, photos, dims, isStory);
        break;
      case 'formal':
      case 'informal':
        buildSplitCardsSlide(pptx, slideData, photos, dims, isStory);
        break;
      case 'welcome':
        buildWelcomeSlide(pptx, slideData, photos, dims, isStory);
        break;
      case 'handover':
        buildHandoverSlide(pptx, slideData, photos, dims, isStory);
        break;
      case 'top5':
        buildTop5Slide(pptx, slideData, photos, dims, isStory);
        break;
      default:
        break;
    }
  });

  const suffix = isStory ? '9x16-story' : '4x5-post';
  await pptx.writeFile({
    fileName: `sae-uet-2026-wrapped-canva-${suffix}.pptx`,
  });
}
