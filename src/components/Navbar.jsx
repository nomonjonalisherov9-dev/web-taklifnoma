import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Sparkles, Menu, X } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';

export default function Navbar() {
  const { lang, setLang, t, siteData, replayIntro } = useWedding();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const navItems = [
    { href: '#invitation', label: t.nav.date },
    { href: '#story', label: t.nav.story },
    { href: '#schedule', label: t.nav.schedule },
    { href: '#venue', label: t.nav.venue },
    { href: '#gallery', label: t.nav.gallery },
    { href: '#wishes', label: t.nav.wishes },
    { href: '#rsvp', label: t.nav.rsvp },
  ];

  const monogram = siteData?.couple?.monogram || 'A & N';

  return (
    <>
      <header
        data-cursor-theme={scrolled ? 'light' : 'dark'}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'border-b border-[#C29D59]/25 bg-[#FAF7F2]/95 text-[#132E27] shadow-[0_10px_35px_-18px_rgba(13,35,29,0.22)] backdrop-blur-md'
            : 'bg-gradient-to-b from-[#0D231D]/60 to-transparent text-[#FAF7F2]'
        }`}
      >
        {/* 2px Champagne Scroll Progress Line */}
        <motion.div
          style={{ scaleX }}
          className="h-[2px] w-full origin-left bg-gradient-to-r from-[#C29D59] via-[#E8CE91] to-[#C29D59]"
        />

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
          {/* Left: Circular Engraved Monogram Crest */}
          <a
            href="#hero"
            className="group flex items-center gap-3 focus:outline-none"
            aria-label="Back to top"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-full border font-serif text-sm italic tracking-wider transition-all duration-300 ${
                scrolled
                  ? 'border-[#C29D59]/75 bg-[#FFFFFF] text-[#132E27] shadow-sm group-hover:bg-[#0D231D] group-hover:text-[#FAF7F2]'
                  : 'border-[#C29D59]/65 bg-[#0D231D]/45 text-[#F4E3BC] backdrop-blur-sm group-hover:border-[#E8CE91]'
              }`}
            >
              {monogram}
            </span>
            <span className="hidden font-serif text-xl tracking-[0.16em] sm:inline">
              {t.brand}
            </span>
          </a>

          {/* Center: Desktop Nav Links */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`relative text-[11px] font-medium uppercase tracking-[0.2em] transition-colors after:absolute after:-bottom-1.5 after:left-1/2 after:h-[1.5px] after:w-0 after:-translate-x-1/2 after:rounded-full after:bg-[#C29D59] after:transition-all after:duration-300 hover:after:w-full ${
                  scrolled
                    ? 'text-[#132E27]/80 hover:text-[#132E27]'
                    : 'text-[#FAF7F2]/88 hover:text-[#FAF7F2]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Pill Language Switcher + Replay Intro + Mobile Menu (NO ADMIN BUTTON HERE) */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              className={`relative flex items-center rounded-full border p-0.5 ${
                scrolled
                  ? 'border-[#C29D59]/35 bg-[#F1ECE2]/85'
                  : 'border-[#FAF7F2]/30 bg-[#0D231D]/45 backdrop-blur-sm'
              }`}
            >
              {(['uz', 'ru', 'en']).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`relative z-10 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    lang === code
                      ? scrolled
                        ? 'text-[#FAF7F2]'
                        : 'text-[#0D231D]'
                      : scrolled
                      ? 'text-[#4E625B] hover:text-[#132E27]'
                      : 'text-[#FAF7F2]/80 hover:text-[#FAF7F2]'
                  }`}
                >
                  {lang === code && (
                    <motion.span
                      layoutId="navbar-lang-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className={`absolute inset-0 -z-10 rounded-full ${
                        scrolled ? 'bg-[#0D231D]' : 'bg-[#C29D59]'
                      }`}
                    />
                  )}
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => replayIntro(null)}
              title={t.nav.replayIntro}
              aria-label={t.nav.replayIntro}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
                scrolled
                  ? 'border-[#C29D59]/40 bg-[#FFFFFF] text-[#132E27] hover:border-[#C29D59] hover:text-[#C29D59]'
                  : 'border-[#FAF7F2]/30 bg-[#0D231D]/40 text-[#FAF7F2] backdrop-blur-sm hover:border-[#C29D59] hover:text-[#E8CE91]'
              }`}
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.4} />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t.nav.menu}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors lg:hidden ${
                scrolled
                  ? 'border-[#C29D59]/40 bg-[#FFFFFF] text-[#132E27]'
                  : 'border-[#FAF7F2]/30 bg-[#0D231D]/40 text-[#FAF7F2]'
              }`}
            >
              <Menu className="h-4 w-4" strokeWidth={1.4} />
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            data-cursor-theme="dark"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="emerald-ambient fixed inset-0 z-[9000] flex flex-col justify-between p-6 text-[#FAF7F2]"
          >
            <div className="flex items-center justify-between border-b border-[#FAF7F2]/15 pb-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C29D59]/60 font-serif text-lg italic text-[#E3C685]">
                {monogram}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t.nav.close}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FAF7F2]/25 text-[#FAF7F2]"
              >
                <X className="h-5 w-5" strokeWidth={1.4} />
              </button>
            </div>

            <nav className="flex flex-col items-center gap-5 py-8">
              {navItems.map((item, index) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="font-serif text-3xl tracking-wide text-[#FAF7F2] transition-colors hover:text-[#E3C685]"
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>

            <div className="flex items-center justify-between border-t border-[#FAF7F2]/15 pt-5 text-xs uppercase tracking-[0.2em] text-[#FAF7F2]/65">
              <span>{t.brand} · 2027</span>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  replayIntro(null);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[#C29D59]/45 px-4 py-2 text-[#E3C685]"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.4} />
                {t.nav.replayIntro}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
