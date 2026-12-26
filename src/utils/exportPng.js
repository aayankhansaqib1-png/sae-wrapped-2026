import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { ASPECT_RATIOS } from '../data/wrappedData';

function triggerDownload(href, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = href;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function slugify(str) {
  return (str || 'slide')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function renderSlideElementToPngDataUrl(element, aspectRatioId) {
  if (!element) {
    throw new Error('Slide element not found for PNG export.');
  }

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const ratioConfig = ASPECT_RATIOS[aspectRatioId] || ASPECT_RATIOS.post;

  return toPng(element, {
    pixelRatio: 2,
    cacheBust: true,
    width: ratioConfig.canvasWidth,
    height: ratioConfig.canvasHeight,
    style: {
      transform: 'none',
      margin: '0',
    },
    filter: (node) => {
      if (node instanceof HTMLElement && node.dataset?.exportIgnore === 'true') {
        return false;
      }
      return true;
    },
  });
}

export async function exportSlideElementToPng(element, slideNumber, aspectRatioId) {
  const dataUrl = await renderSlideElementToPngDataUrl(element, aspectRatioId);
  const suffix = aspectRatioId === 'story' ? '9x16' : '4x5';
  const paddedNum = String(slideNumber).padStart(2, '0');
  triggerDownload(dataUrl, `sae-uet-2026-wrapped-post-${paddedNum}-${suffix}.png`);
  return dataUrl;
}

export async function exportAllSlidesToZip(
  slideElementsById,
  slides,
  aspectRatioId,
  onProgress
) {
  const zip = new JSZip();
  const suffix = aspectRatioId === 'story' ? '9x16' : '4x5';

  for (let i = 0; i < slides.length; i += 1) {
    const slide = slides[i];
    onProgress?.(i + 1, slides.length);
    const node = slideElementsById[slide.id];
    if (!node) continue;
    const dataUrl = await renderSlideElementToPngDataUrl(node, aspectRatioId);
    const base64Data = dataUrl.split(',')[1];
    const paddedNum = String(slide.number).padStart(2, '0');
    const slug = slugify(slide.shortTitle);
    zip.file(`${paddedNum}-${slug}-${suffix}.png`, base64Data, { base64: true });
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `sae-uet-2026-wrapped-all-7-${suffix}.zip`);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
