import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, ArrowDown } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import SmartImage from './SmartImage';

const SLIDE_DURATION = 5500;

export default function HeroSlider() {
  const { t, localized, siteData, mediaBySection, guestNameParam } = useWedding();
  const slides = mediaBySection.hero || [];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = slides.length > 0 ? index % slides.length : 0;

  const nextSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(nextSlide, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [paused, slides.length, nextSlide]);

  const eventDate = new Date(siteData?.couple?.eventDate || '2027-05-22T17:30:00+05:00');
  const pad = (n) => String(n).padStart(2, '0');
  const formattedDate = Number.isNaN(eventDate.getTime())
    ? '22 · 05 · 2027'
    : `${pad(eventDate.getDate())} · ${pad(eventDate.getMonth() + 1)} · ${eventDate.getFullYear()}`;
  const city = localized(siteData?.couple?.city) || 'Samarqand';

  return (
    <section
      id="hero"
      data-cursor-theme="dark"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0D231D] text-[#FAF7F2]"
    >
      {/* Background Ken Burns Crossfade Slider */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="sync">
          {slides[safeIndex] && (
            <motion.div
              key={slides[safeIndex].id || safeIndex}
              initial={{ opacity: 0, scale: 1.07 }}
              animate={{ opacity: 1, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.2, ease: 'easeInOut' },
                scale: { duration: 6.2, ease: 'easeOut' },
              }}
              className="absolute inset-0"
            >
              <SmartImage
                src={slides[safeIndex].image_url}
                alt={slides[safeIndex].caption || 'Visol Hero'}
                className="h-full w-full"
                loading="eager"
                fetchPriority={safeIndex === 0 ? 'high' : 'auto'}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Deep emerald architectural gradient scrim for crisp legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(13,35,29,0.68) 0%, rgba(13,35,29,0.44) 45%, rgba(13,35,29,0.82) 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-4 border border-[#FAF7F2]/12 sm:inset-7" />
      </div>

      {/* Top spacer for fixed navbar */}
      <div className="h-20" />

      {/* Center Editorial Composition */}
      <div className="relative z-20 mx-auto flex w-full max-w-5xl flex-col items-center px-6 py-12 text-center">
        {guestNameParam && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-5 inline-flex items-center gap-3 border border-[#C29D59]/45 bg-[#0D231D]/55 px-5 py-2 backdrop-blur-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C29D59]" />
            <span className="text-xs font-medium uppercase tracking-[0.26em] text-[#D4B16E]">
              {t.hero.greetingPrefix} {guestNameParam}!
            </span>
          </motion.div>
        )}

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="text-[11px] font-medium uppercase tracking-[0.38em] text-[#FAF7F2]/80 sm:text-xs"
        >
          {t.hero.eyebrow}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.16 }}
          className="mt-5 font-serif text-5xl font-normal leading-[1.03] tracking-tight text-[#FAF7F2] sm:text-7xl lg:text-[5.75rem]"
        >
          <span>{siteData?.couple?.groom || 'Amirbek'}</span>
          <span className="mx-3 font-serif italic font-light text-[#C29D59] sm:mx-5">&amp;</span>
          <span>{siteData?.couple?.bride || 'Nilufar'}</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.28 }}
          className="mt-7 flex items-center gap-4 text-xs font-medium uppercase tracking-[0.32em] text-[#FAF7F2]/90 sm:text-sm"
        >
          <span className="hidden h-px w-10 bg-[#C29D59]/65 sm:inline-block" />
          <span>
            {formattedDate} — {city}
          </span>
          <span className="hidden h-px w-10 bg-[#C29D59]/65 sm:inline-block" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.38 }}
          className="mt-10 flex w-full max-w-md flex-col items-center justify-center gap-3.5 sm:max-w-none sm:flex-row sm:gap-5"
        >
          <a
            href="#rsvp"
            className="btn-shimmer w-full border border-[#C29D59] bg-[#C29D59] px-8 py-4 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-[#0D231D] transition-all duration-300 hover:bg-[#D4B16E] sm:w-auto"
          >
            {t.hero.ctaRsvp}
          </a>
          <a
            href="#schedule"
            className="w-full border border-[#FAF7F2]/40 bg-[#0D231D]/35 px-8 py-4 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-[#FAF7F2] backdrop-blur-sm transition-all duration-300 hover:border-[#C29D59] hover:text-[#D4B16E] sm:w-auto"
          >
            {t.hero.ctaDetails}
          </a>
        </motion.div>
      </div>

      {/* Bottom Slider Controls & Progress Bars */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 pb-8 sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:pb-10">
        {/* Slide progress bars + active caption */}
        <div className="flex flex-1 flex-col gap-2 max-w-sm">
          {slides[safeIndex]?.caption && (
            <p className="truncate font-serif text-sm italic tracking-wide text-[#FAF7F2]/75">
              {slides[safeIndex].caption}
            </p>
          )}
          <div className="flex items-center gap-2.5">
            {slides.map((slide, idx) => (
              <button
                key={slide.id || idx}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className="group relative h-6 flex-1 py-2.5 focus:outline-none"
              >
                <span className="block h-[2px] w-full overflow-hidden bg-[#FAF7F2]/25">
                  {idx === safeIndex ? (
                    <motion.span
                      key={`${safeIndex}-${paused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? 0.5 : 1 }}
                      transition={{
                        duration: paused ? 0.2 : SLIDE_DURATION / 1000,
                        ease: 'linear',
                      }}
                      className="block h-full w-full origin-left bg-[#C29D59]"
                    />
                  ) : (
                    <span
                      className={`block h-full w-full transition-colors ${
                        idx < safeIndex ? 'bg-[#C29D59]/65' : 'bg-transparent group-hover:bg-[#FAF7F2]/40'
                      }`}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Scroll cue (desktop) */}
        <a
          href="#invitation"
          className="hidden items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#FAF7F2]/65 transition-colors hover:text-[#C29D59] md:inline-flex"
        >
          <span>{t.hero.scrollHint}</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" strokeWidth={1.4} />
        </a>

        {/* Prev / Next / Pause controls */}
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="mr-2 font-serif text-sm tracking-widest text-[#FAF7F2]/75">
            {String(safeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={prevSlide}
            aria-label={t.hero.prev}
            className="flex h-10 w-10 items-center justify-center border border-[#FAF7F2]/25 bg-[#0D231D]/45 text-[#FAF7F2] backdrop-blur-sm transition-colors hover:border-[#C29D59] hover:text-[#C29D59]"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label={t.hero.next}
            className="flex h-10 w-10 items-center justify-center border border-[#FAF7F2]/25 bg-[#0D231D]/45 text-[#FAF7F2] backdrop-blur-sm transition-colors hover:border-[#C29D59] hover:text-[#C29D59]"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? t.hero.play : t.hero.pause}
            className="flex h-10 w-10 items-center justify-center border border-[#FAF7F2]/25 bg-[#0D231D]/45 text-[#FAF7F2] backdrop-blur-sm transition-colors hover:border-[#C29D59] hover:text-[#C29D59]"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" strokeWidth={1.4} />
            ) : (
              <Pause className="h-3.5 w-3.5" strokeWidth={1.4} />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
