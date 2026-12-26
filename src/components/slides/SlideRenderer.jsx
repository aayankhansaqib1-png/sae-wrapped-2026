import React from 'react';
import CollabSlide from './CollabSlide';
import SoloSlide from './SoloSlide';
import FormalSlide from './FormalSlide';
import InformalSlide from './InformalSlide';
import WelcomeSlide from './WelcomeSlide';
import HandoverSlide from './HandoverSlide';
import Top5Slide from './Top5Slide';

const SLIDE_MAP = {
  collabs: CollabSlide,
  solo: SoloSlide,
  formal: FormalSlide,
  informal: InformalSlide,
  welcome: WelcomeSlide,
  handover: HandoverSlide,
  top5: Top5Slide,
};

export default function SlideRenderer({
  slide,
  aspectRatio,
  photos,
  editor,
  interactive = true,
}) {
  const Component = SLIDE_MAP[slide.type];
  if (!Component) return null;

  return (
    <Component
      slide={slide}
      aspectRatio={aspectRatio}
      photos={photos}
      editor={editor}
      interactive={interactive}
    />
  );
}
