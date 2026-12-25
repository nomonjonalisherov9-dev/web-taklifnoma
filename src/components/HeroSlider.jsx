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
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.25, ease: 'easeInOut' },
                scale: { duration: 6.4, ease: 'easeOut' },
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

        {/* Soft luminous emerald vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(13,35,29,0.62) 0%, rgba(13,35,29,0.34) 45%, rgba(13,35,29,0.82) 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-4 rounded-3xl border border-[#FAF7F2]/14 sm:inset-7" />
      </div>

      {/* Top spacer for fixed navbar */}
      <div className="h-20" />

      {/* Center Couture Composition */}
      <div className="relative z-20 mx-auto flex w-full max-w-5xl flex-col items-center px-6 py-12 text-center">
        {guestNameParam && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-5 inline-flex items-center gap-3 rounded-full border border-[#C29D59]/55 bg-[#0D231D]/60 px-6 py-2 shadow-lg backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#E3C685]" />
            <span className="text-xs font-medium uppercase tracking-[0.26em] text-[#F3DDA8]">
              {t.hero.greetingPrefix} {guestNameParam}!
            </span>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="flex items-center gap-3.5"
        >
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C29D59]" />
          <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-[#FAF7F2]/85 sm:text-xs">
            {t.hero.eyebrow}
          </p>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C29D59]" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.16 }}
          className="mt-5 font-serif text-5xl font-normal leading-[1.02] tracking-tight text-[#FAF7F2] drop-shadow-[0_6px_24px_rgba(0,0,0,0.35)] sm:text-7xl lg:text-[6.25rem]"
        >
          <span>{siteData?.couple?.groom || 'Amirbek'}</span>
          <span className="mx-3 font-serif italic font-light text-[#E3C685] sm:mx-5">&amp;</span>
          <span>{siteData?.couple?.bride || 'Nilufar'}</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.28 }}
          className="mt-7 inline-flex items-center gap-3 rounded-full border border-[#FAF7F2]/25 bg-[#0D231D]/45 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.3em] text-[#FAF7F2]/95 backdrop-blur-md sm:text-sm"
        >
          <span>{formattedDate}</span>
          <span className="h-1 w-1 rounded-full bg-[#C29D59]" />
          <span>{city}</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.38 }}
          className="mt-10 flex w-full max-w-md flex-col items-center justify-center gap-3.5 sm:max-w-none sm:flex-row sm:gap-5"
        >
          <a
            href="#rsvp"
            className="btn-gold btn-shimmer w-full rounded-full px-9 py-4 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-[#0D231D] transition-all duration-300 sm:w-auto"
          >
            {t.hero.ctaRsvp}
          </a>
          <a
            href="#schedule"
            className="w-full rounded-full border border-[#FAF7F2]/45 bg-[#0D231D]/40 px-9 py-4 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-[#FAF7F2] backdrop-blur-md transition-all duration-300 hover:border-[#E3C685] hover:bg-[#0D231D]/65 hover:text-[#F3DDA8] sm:w-auto"
          >
            {t.hero.ctaDetails}
          </a>
        </motion.div>
      </div>

      {/* Bottom Slider Controls & Progress Bars */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 pb-8 sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:pb-10">
        {/* Slide progress bars + active caption */}
        <div className="flex max-w-sm flex-1 flex-col gap-2">
          {slides[safeIndex]?.caption && (
            <p className="truncate font-serif text-sm italic tracking-wide text-[#FAF7F2]/80">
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
                <span className="block h-[2.5px] w-full overflow-hidden rounded-full bg-[#FAF7F2]/25">
                  {idx === safeIndex ? (
                    <motion.span
                      key={`${safeIndex}-${paused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? 0.5 : 1 }}
                      transition={{
                        duration: paused ? 0.2 : SLIDE_DURATION / 1000,
                        ease: 'linear',
                      }}
                      className="block h-full w-full origin-left rounded-full bg-[#E3C685]"
                    />
                  ) : (
                    <span
                      className={`block h-full w-full rounded-full transition-colors ${
                        idx < safeIndex
                          ? 'bg-[#C29D59]/75'
                          : 'bg-transparent group-hover:bg-[#FAF7F2]/40'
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
          className="hidden items-center gap-2 rounded-full border border-[#FAF7F2]/20 bg-[#0D231D]/35 px-4 py-2 text-[10px] uppercase tracking-[0.28em] text-[#FAF7F2]/75 backdrop-blur-sm transition-colors hover:border-[#C29D59] hover:text-[#E3C685] md:inline-flex"
        >
          <span>{t.hero.scrollHint}</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" strokeWidth={1.4} />
        </a>

        {/* Prev / Next / Pause circular glass controls */}
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="mr-2 font-serif text-sm tracking-widest text-[#FAF7F2]/80">
            {String(safeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={prevSlide}
            aria-label={t.hero.prev}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FAF7F2]/30 bg-[#0D231D]/45 text-[#FAF7F2] backdrop-blur-md transition-colors hover:border-[#C29D59] hover:text-[#E3C685]"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label={t.hero.next}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FAF7F2]/30 bg-[#0D231D]/45 text-[#FAF7F2] backdrop-blur-md transition-colors hover:border-[#C29D59] hover:text-[#E3C685]"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? t.hero.play : t.hero.pause}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FAF7F2]/30 bg-[#0D231D]/45 text-[#FAF7F2] backdrop-blur-md transition-colors hover:border-[#C29D59] hover:text-[#E3C685]"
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
