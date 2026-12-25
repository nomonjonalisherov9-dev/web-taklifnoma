import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import SmartImage from './SmartImage';

const STORY_AUTO_MS = 7000;

export default function StorySlider() {
  const { t, localized, siteData, mediaBySection } = useWedding();
  const stories = siteData?.stories || [];
  const storyPhotos = mediaBySection.story || [];
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState(false);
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

  useEffect(() => {
    if (hovered || count <= 1) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActive((prev) => (prev + 1) % count);
    }, STORY_AUTO_MS);
    return () => clearInterval(timer);
  }, [hovered, count]);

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
      className="cream-ambient relative py-24 text-[#132E27] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-3 rounded-full border border-[#C29D59]/35 bg-[#FFFFFF]/90 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C29D59] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C29D59]" />
              {t.story.eyebrow}
            </span>
            <h2 className="mt-5 font-serif text-4xl font-normal text-[#132E27] sm:text-5xl">
              {t.story.title}
            </h2>
            <p className="mt-2 text-sm text-[#4E625B] sm:text-base">{t.story.subtitle}</p>
          </div>

          {/* Circular Prev / Next Controls */}
          <div className="flex items-center gap-2.5">
            <span className="mr-2 font-serif text-lg tracking-widest text-[#4E625B]">
              {String(safeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => goTo(safeIdx - 1)}
              aria-label="Previous chapter"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C29D59]/35 bg-[#FFFFFF] text-[#132E27] shadow-sm transition-all hover:border-[#C29D59] hover:bg-[#0D231D] hover:text-[#FAF7F2]"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
            </button>
            <button
              type="button"
              onClick={() => goTo(safeIdx + 1)}
              aria-label="Next chapter"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C29D59]/35 bg-[#FFFFFF] text-[#132E27] shadow-sm transition-all hover:border-[#C29D59] hover:bg-[#0D231D] hover:text-[#FAF7F2]"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
            </button>
          </div>
        </div>

        {/* Soft Pill Chapter Selector */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stories.map((st, idx) => {
            const isCurrent = idx === safeIdx;
            return (
              <button
                key={st.id || idx}
                type="button"
                onClick={() => goTo(idx)}
                className={`relative overflow-hidden rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 ${
                  isCurrent
                    ? 'border-[#C29D59]/60 bg-[#0D231D] text-[#FAF7F2] shadow-lg'
                    : 'border-[#C29D59]/20 bg-[#FFFFFF]/80 text-[#4E625B] hover:border-[#C29D59]/50 hover:bg-[#FFFFFF] hover:text-[#132E27]'
                }`}
              >
                <span className="block font-serif text-lg text-[#C29D59]">
                  {st.number || String(idx + 1).padStart(2, '0')}
                </span>
                <span className="mt-0.5 block truncate text-xs font-medium tracking-wide sm:text-sm">
                  {localized(st.title)}
                </span>
                {isCurrent && !hovered && (
                  <motion.span
                    key={`prog-${safeIdx}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: STORY_AUTO_MS / 1000, ease: 'linear' }}
                    className="absolute bottom-0 left-0 h-[2.5px] w-full origin-left bg-[#C29D59]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Luxury Rounded Editorial Spread */}
        <div
          data-cursor="drag"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="luxury-card mt-8 select-none overflow-hidden rounded-3xl"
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
              <div className="aspect-[16/11] w-full overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[480px]">
                <motion.div
                  initial={{ scale: 1.05 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                  className="h-full w-full"
                >
                  <SmartImage
                    src={currentPhoto?.image_url}
                    alt={localized(currentStory.title)}
                    className="h-full w-full"
                  />
                </motion.div>
              </div>

              {/* Editorial Text Half */}
              <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-5 lg:p-14">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-6xl font-light leading-none text-[#C29D59]/85 sm:text-7xl">
                      {currentStory.number || String(safeIdx + 1).padStart(2, '0')}
                    </span>
                    <span className="rounded-full border border-[#C29D59]/35 bg-[#FAF7F2] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#4E625B]">
                      {localized(currentStory.date)}
                    </span>
                  </div>

                  <h3 className="mt-8 font-serif text-3xl font-normal text-[#132E27] sm:text-4xl">
                    {localized(currentStory.title)}
                  </h3>

                  <div className="my-5 h-px w-14 bg-gradient-to-r from-[#C29D59] to-transparent" />

                  <p className="text-[15px] leading-[1.9] text-[#4E625B] sm:text-base">
                    {localized(currentStory.text)}
                  </p>
                </div>

                <div className="mt-10 flex items-center justify-between border-t border-[#C29D59]/20 pt-5 text-[11px] uppercase tracking-[0.22em] text-[#4E625B]/80">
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
