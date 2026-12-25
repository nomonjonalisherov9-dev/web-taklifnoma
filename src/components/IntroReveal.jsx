import React, { useState, useMemo, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';
import SmartImage from './SmartImage';

const INTRO_STYLES = ['doors', 'curtain', 'iris', 'split'];

export default function IntroReveal() {
  const {
    lang,
    setLang,
    t,
    siteData,
    mediaBySection,
    guestNameParam,
    introVisible,
    introPreviewStyle,
    closeIntro,
    startMusicIfAutoplay,
  } = useWedding();

  const [opening, setOpening] = useState(false);

  const activeStyle = useMemo(() => {
    if (introPreviewStyle && INTRO_STYLES.includes(introPreviewStyle)) {
      return introPreviewStyle;
    }
    if (siteData?.settings?.introRandom) {
      return INTRO_STYLES[Math.floor(Math.random() * INTRO_STYLES.length)];
    }
    const configured = siteData?.settings?.introStyle;
    return INTRO_STYLES.includes(configured) ? configured : 'doors';
  }, [introPreviewStyle, siteData?.settings?.introRandom, siteData?.settings?.introStyle, introVisible]);

  useEffect(() => {
    if (introVisible) {
      setOpening(false);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [introVisible]);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    startMusicIfAutoplay();
    window.setTimeout(() => {
      closeIntro();
    }, 1150);
  };

  const handleSkip = () => {
    startMusicIfAutoplay();
    closeIntro();
  };

  const heroPreviewImage = mediaBySection.hero?.[0]?.image_url || '';
  const monogram = siteData?.couple?.monogram || 'A & N';
  const coupleNames = `${siteData?.couple?.groom || 'Amirbek'} & ${siteData?.couple?.bride || 'Nilufar'}`;

  return (
    <AnimatePresence>
      {introVisible && (
        <motion.div
          key={`intro-${activeStyle}`}
          data-cursor-theme={activeStyle === 'iris' ? 'light' : 'dark'}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="fixed inset-0 z-[9500] overflow-hidden select-none"
        >
          {/* Top-right pill language switcher */}
          <motion.div
            animate={{ opacity: opening ? 0 : 1 }}
            transition={{ duration: 0.3 }}
            className="absolute right-5 top-5 z-40 flex items-center gap-1 rounded-full border border-[#C29D59]/40 bg-[#0D231D]/75 p-1 shadow-lg backdrop-blur-md"
          >
            {(['uz', 'ru', 'en']).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] transition-all ${
                  lang === code
                    ? 'bg-[#C29D59] text-[#0D231D] shadow-sm'
                    : 'text-[#FAF7F2]/80 hover:text-[#FAF7F2]'
                }`}
              >
                {code}
              </button>
            ))}
          </motion.div>

          {/* 1. DOORS REVEAL — Ornate Emerald Palace Doors */}
          {activeStyle === 'doors' && (
            <div className="relative flex h-full w-full items-center justify-center">
              {/* Left Palace Door */}
              <motion.div
                initial={{ x: 0 }}
                animate={{ x: opening ? '-102%' : 0 }}
                transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}
                className="emerald-ambient absolute inset-y-0 left-0 w-1/2 border-r border-[#C29D59]/50"
              >
                <div className="absolute inset-4 rounded-tl-[48px] rounded-bl-2xl border border-[#C29D59]/28 sm:inset-8" />
                <div className="absolute inset-7 rounded-tl-[36px] rounded-bl-xl border border-[#C29D59]/14 sm:inset-12" />
              </motion.div>

              {/* Right Palace Door */}
              <motion.div
                initial={{ x: 0 }}
                animate={{ x: opening ? '102%' : 0 }}
                transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}
                className="emerald-ambient absolute inset-y-0 right-0 w-1/2 border-l border-[#C29D59]/50"
              >
                <div className="absolute inset-4 rounded-tr-[48px] rounded-br-2xl border border-[#C29D59]/28 sm:inset-8" />
                <div className="absolute inset-7 rounded-tr-[36px] rounded-br-xl border border-[#C29D59]/14 sm:inset-12" />
              </motion.div>

              {/* Warm radiant light seam */}
              <motion.div
                initial={{ opacity: 0, scaleY: 0.2 }}
                animate={{
                  opacity: opening ? [0, 1, 0] : 0.35,
                  scaleY: opening ? 1 : 0.55,
                }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#F6E2B3] to-transparent shadow-[0_0_36px_8px_rgba(212,177,110,0.7)]"
              />

              {/* Center Medallion & Content */}
              <motion.div
                animate={{
                  opacity: opening ? 0 : 1,
                  scale: opening ? 0.92 : 1,
                }}
                transition={{ duration: 0.45 }}
                className="relative z-30 flex max-w-md flex-col items-center px-6 text-center text-[#FAF7F2]"
              >
                {guestNameParam && (
                  <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C29D59]/45 bg-[#133028]/80 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.24em] text-[#E3C685] backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C29D59]" />
                    {t.intro.greetingPrefix} {guestNameParam}!
                  </span>
                )}

                <p className="mb-7 text-[11px] font-medium uppercase tracking-[0.36em] text-[#FAF7F2]/70">
                  {t.intro.badge}
                </p>

                <motion.button
                  type="button"
                  onClick={handleOpen}
                  animate={{ rotate: opening ? 180 : 0 }}
                  transition={{ duration: 0.65, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="group relative flex h-40 w-40 items-center justify-center rounded-full border border-[#C29D59]/80 bg-gradient-to-b from-[#16382E] to-[#0B1E18] shadow-[0_0_70px_rgba(194,157,89,0.28)] sm:h-48 sm:w-48"
                >
                  <span className="absolute -inset-3 rounded-full border border-[#C29D59]/25 transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-2.5 rounded-full border border-[#C29D59]/45 transition-transform duration-700 group-hover:scale-95" />
                  <span className="font-serif text-4xl italic tracking-wider text-[#F4E3BC] sm:text-5xl">
                    {monogram}
                  </span>
                </motion.button>

                <h1 className="mt-8 font-serif text-4xl font-normal tracking-wide text-[#FAF7F2] sm:text-5xl">
                  {coupleNames}
                </h1>

                <button
                  type="button"
                  onClick={handleOpen}
                  className="btn-gold btn-shimmer mt-8 rounded-full px-10 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#0D231D] transition-all duration-300"
                >
                  {t.intro.openBtn}
                </button>
              </motion.div>
            </div>
          )}

          {/* 2. SILK CURTAIN REVEAL (3 layered curtains) */}
          {activeStyle === 'curtain' && (
            <div className="relative flex h-full w-full items-center justify-center">
              <motion.div
                initial={{ y: 0 }}
                animate={{ y: opening ? '-105%' : 0 }}
                transition={{ duration: 0.9, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}
                className="absolute inset-0 border-b-2 border-[#C29D59] bg-[#091A15]"
              />
              <motion.div
                initial={{ y: 0 }}
                animate={{ y: opening ? '-105%' : 0 }}
                transition={{ duration: 0.85, delay: 0.1, ease: [0.76, 0, 0.24, 1] }}
                className="absolute inset-0 border-b border-[#C29D59]/80 bg-[#133028]"
              />
              <motion.div
                initial={{ y: 0 }}
                animate={{ y: opening ? '-105%' : 0 }}
                transition={{ duration: 0.8, delay: 0, ease: [0.76, 0, 0.24, 1] }}
                className="emerald-ambient absolute inset-0 flex flex-col items-center justify-center border-b-2 border-[#D4B16E] px-6 text-center text-[#FAF7F2]"
              >
                <div className="pointer-events-none absolute inset-6 rounded-3xl border border-[#C29D59]/25" />
                {guestNameParam && (
                  <p className="mb-3 rounded-full border border-[#C29D59]/40 bg-[#133028]/70 px-4 py-1 text-xs uppercase tracking-[0.26em] text-[#E3C685]">
                    {t.intro.greetingPrefix} {guestNameParam}!
                  </p>
                )}
                <p className="text-[11px] uppercase tracking-[0.36em] text-[#FAF7F2]/65">
                  {t.intro.badge}
                </p>
                <div className="my-5 h-px w-20 bg-gradient-to-r from-transparent via-[#C29D59] to-transparent" />
                <span className="font-serif text-6xl italic text-[#E3C685] sm:text-7xl">
                  {monogram}
                </span>
                <h1 className="mt-4 font-serif text-4xl tracking-wide text-[#FAF7F2] sm:text-5xl">
                  {coupleNames}
                </h1>
                <button
                  type="button"
                  onClick={handleOpen}
                  className="btn-gold btn-shimmer mt-9 rounded-full px-10 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#0D231D]"
                >
                  {t.intro.openBtn}
                </button>
              </motion.div>
            </div>
          )}

          {/* 3. IRIS ARCH REVEAL (Bright Ivory #FAF7F2) */}
          {activeStyle === 'iris' && (
            <div className="ivory-ambient relative flex h-full w-full flex-col items-center justify-center px-6 text-center text-[#132E27]">
              <motion.div
                animate={{ opacity: opening ? 0 : 1, y: opening ? -24 : 0 }}
                transition={{ duration: 0.45 }}
                className="mb-6"
              >
                {guestNameParam && (
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.28em] text-[#C29D59]">
                    {t.intro.greetingPrefix} {guestNameParam}!
                  </p>
                )}
                <p className="text-[11px] uppercase tracking-[0.36em] text-[#4E625B]">
                  {t.intro.badge}
                </p>
              </motion.div>

              <motion.div
                onClick={handleOpen}
                animate={
                  opening
                    ? { scale: 6.2, borderRadius: '0px', opacity: 0.9 }
                    : { scale: 1, borderRadius: '180px 180px 24px 24px', opacity: 1 }
                }
                transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}
                className="relative h-64 w-48 cursor-pointer overflow-hidden border-2 border-[#C29D59]/65 shadow-[0_24px_60px_-15px_rgba(13,35,29,0.28)] sm:h-80 sm:w-60"
                style={{ borderRadius: '180px 180px 24px 24px' }}
              >
                <SmartImage
                  src={heroPreviewImage}
                  alt={coupleNames}
                  className="h-full w-full"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-[#0D231D]/15" />
              </motion.div>

              <motion.div
                animate={{ opacity: opening ? 0 : 1, y: opening ? 24 : 0 }}
                transition={{ duration: 0.45 }}
                className="mt-7 flex flex-col items-center"
              >
                <h1 className="font-serif text-4xl font-medium tracking-wide text-[#132E27] sm:text-5xl">
                  {coupleNames}
                </h1>
                <button
                  type="button"
                  onClick={handleOpen}
                  className="btn-shimmer mt-6 rounded-full bg-[#0D231D] px-10 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#FAF7F2] shadow-xl transition-colors hover:bg-[#133028]"
                >
                  {t.intro.openBtn}
                </button>
              </motion.div>
            </div>
          )}

          {/* 4. DIAGONAL SPLIT CINEMA REVEAL */}
          {activeStyle === 'split' && (
            <div className="relative flex h-full w-full items-center justify-center">
              <motion.div
                initial={{ x: 0, y: 0 }}
                animate={opening ? { x: '-100%', y: '-100%' } : { x: 0, y: 0 }}
                transition={{ duration: 1.0, ease: [0.76, 0, 0.24, 1] }}
                style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
                className="absolute inset-0 bg-[#0D231D]"
              />
              <motion.div
                initial={{ x: 0, y: 0 }}
                animate={opening ? { x: '100%', y: '100%' } : { x: 0, y: 0 }}
                transition={{ duration: 1.0, ease: [0.76, 0, 0.24, 1] }}
                style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
                className="absolute inset-0 bg-[#133028]"
              />
              <motion.div
                animate={{ opacity: opening ? 0 : 1, scale: opening ? 0.9 : 1 }}
                transition={{ duration: 0.4 }}
                className="luxury-card-dark relative z-30 flex max-w-md flex-col items-center rounded-3xl px-10 py-12 text-center text-[#FAF7F2] backdrop-blur-md"
              >
                {guestNameParam && (
                  <p className="mb-3 text-xs uppercase tracking-[0.28em] text-[#E3C685]">
                    {t.intro.greetingPrefix} {guestNameParam}!
                  </p>
                )}
                <p className="text-[11px] uppercase tracking-[0.34em] text-[#FAF7F2]/65">
                  {t.intro.badge}
                </p>
                <span className="mt-4 font-serif text-5xl italic text-[#E3C685]">{monogram}</span>
                <h1 className="mt-3 font-serif text-4xl tracking-wide sm:text-5xl">
                  {coupleNames}
                </h1>
                <button
                  type="button"
                  onClick={handleOpen}
                  className="btn-gold btn-shimmer mt-8 rounded-full px-9 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#0D231D]"
                >
                  {t.intro.openBtn}
                </button>
              </motion.div>
            </div>
          )}

          {/* Skip button */}
          <motion.button
            type="button"
            onClick={handleSkip}
            animate={{ opacity: opening ? 0 : 1 }}
            transition={{ duration: 0.25 }}
            className={`absolute bottom-7 left-1/2 z-40 -translate-x-1/2 border-b pb-0.5 text-[11px] uppercase tracking-[0.24em] transition-colors ${
              activeStyle === 'iris'
                ? 'border-[#132E27]/35 text-[#4E625B] hover:border-[#132E27] hover:text-[#132E27]'
                : 'border-[#FAF7F2]/30 text-[#FAF7F2]/65 hover:border-[#C29D59] hover:text-[#FAF7F2]'
            }`}
          >
            {t.intro.skip}
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
