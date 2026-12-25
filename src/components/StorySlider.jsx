import React, { useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import SmartImage from './SmartImage';

export default function StorySlider() {
  const { t, localized, siteData, mediaBySection } = useWedding();
  const stories = siteData?.stories || [];
  const storyPhotos = mediaBySection.story || [];
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const dragStartX = useRef(0);

  const count = stories.length;
  const safeIdx = count > 0 ? active % count : 0;
  const currentStory = stories[safeIdx];
  const currentPhoto = storyPhotos[safeIdx % Math.max(1, storyPhotos.length)];

  const goTo = (nextIdx) => {
    if (count <= 1) return;
    const normalized = (nextIdx + count) % count;
    setDirection(nextIdx >= active ? 1 : -1);
    setActive(normalized);
  };

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    const delta = e.clientX - dragStartX.current;
    if (Math.abs(delta) > 48) {
      if (delta < 0) goTo(safeIdx + 1);
      else goTo(safeIdx - 1);
    }
  };

  if (!currentStory) return null;

  return (
    <section
      id="story"
      className="relative bg-[#F1ECE2] py-24 text-[#132E27] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#132E27]/12 pb-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-3.5">
              <span className="h-px w-8 bg-[#C29D59]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C29D59]">
                {t.story.eyebrow}
              </span>
            </div>
            <h2 className="mt-4 font-serif text-4xl font-normal text-[#132E27] sm:text-5xl">
              {t.story.title}
            </h2>
            <p className="mt-2 text-sm text-[#4E625B] sm:text-base">{t.story.subtitle}</p>
          </div>

          {/* Chapter Navigation Tabs + Arrows */}
          <div className="flex flex-wrap items-center gap-2">
            {stories.map((st, idx) => (
              <button
                key={st.id || idx}
                type="button"
                onClick={() => goTo(idx)}
                className={`border px-3.5 py-2 text-xs font-medium tracking-[0.16em] transition-all ${
                  idx === safeIdx
                    ? 'border-[#0D231D] bg-[#0D231D] text-[#FAF7F2]'
                    : 'border-[#132E27]/15 bg-[#FFFFFF]/70 text-[#4E625B] hover:border-[#C29D59] hover:text-[#132E27]'
                }`}
              >
                {st.number || String(idx + 1).padStart(2, '0')}
              </button>
            ))}

            <div className="ml-1 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => goTo(safeIdx - 1)}
                aria-label="Previous chapter"
                className="flex h-9 w-9 items-center justify-center border border-[#132E27]/20 bg-[#FFFFFF] text-[#132E27] transition-colors hover:border-[#C29D59] hover:text-[#C29D59]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
              </button>
              <button
                type="button"
                onClick={() => goTo(safeIdx + 1)}
                aria-label="Next chapter"
                className="flex h-9 w-9 items-center justify-center border border-[#132E27]/20 bg-[#FFFFFF] text-[#132E27] transition-colors hover:border-[#C29D59] hover:text-[#C29D59]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Drag/Swipe Editorial Slide */}
        <div
          data-cursor="drag"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="mt-10 select-none overflow-hidden border border-[#132E27]/10 bg-[#FFFFFF] shadow-sm"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStory.id || safeIdx}
              custom={direction}
              initial={{ opacity: 0, x: direction * 36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -36 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Image Half */}
              <div className="aspect-[16/11] w-full lg:col-span-7 lg:aspect-auto lg:min-h-[460px]">
                <SmartImage
                  src={currentPhoto?.image_url}
                  alt={localized(currentStory.title)}
                  className="h-full w-full"
                />
              </div>

              {/* Editorial Text Half */}
              <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-5 lg:p-14">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-6xl font-light leading-none text-[#C29D59]/85 sm:text-7xl">
                      {currentStory.number || String(safeIdx + 1).padStart(2, '0')}
                    </span>
                    <span className="border border-[#C29D59]/35 bg-[#FAF7F2] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#4E625B]">
                      {localized(currentStory.date)}
                    </span>
                  </div>

                  <h3 className="mt-8 font-serif text-3xl font-normal text-[#132E27] sm:text-4xl">
                    {localized(currentStory.title)}
                  </h3>

                  <div className="my-5 h-px w-12 bg-[#C29D59]" />

                  <p className="text-[15px] leading-[1.85] text-[#4E625B] sm:text-base">
                    {localized(currentStory.text)}
                  </p>
                </div>

                <div className="mt-10 flex items-center justify-between border-t border-[#132E27]/10 pt-5 text-[11px] uppercase tracking-[0.22em] text-[#4E625B]/80">
                  <span>
                    {t.story.chapter} {safeIdx + 1} / {count}
                  </span>
                  <span>{t.story.dragHint}</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
