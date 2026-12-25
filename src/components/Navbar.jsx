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
            ? 'border-b border-[#132E27]/12 bg-[#FAF7F2]/[0.94] text-[#132E27] shadow-sm backdrop-blur-md'
            : 'bg-transparent text-[#FAF7F2]'
        }`}
      >
        {/* 2px Champagne Scroll Progress Line */}
        <motion.div
          style={{ scaleX }}
          className="h-[2px] w-full origin-left bg-gradient-to-r from-[#C29D59] via-[#E3C685] to-[#C29D59]"
        />

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
          {/* Left: Monogram */}
          <a
            href="#hero"
            className="group flex items-center gap-3 focus:outline-none"
            aria-label="Back to top"
          >
            <span
              className={`flex h-9 w-9 items-center justify-center border font-serif text-sm italic tracking-wider transition-colors ${
                scrolled
                  ? 'border-[#C29D59]/60 text-[#132E27] group-hover:bg-[#0D231D] group-hover:text-[#FAF7F2]'
                  : 'border-[#FAF7F2]/40 text-[#FAF7F2] group-hover:border-[#C29D59] group-hover:text-[#D4B16E]'
              }`}
            >
              {monogram}
            </span>
            <span className="hidden font-serif text-lg tracking-[0.18em] uppercase sm:inline">
              {t.brand}
            </span>
          </a>

          {/* Center: Desktop Nav Links */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`relative text-[11px] font-medium uppercase tracking-[0.2em] transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-[#C29D59] after:transition-all after:duration-300 hover:after:w-full ${
                  scrolled
                    ? 'text-[#132E27]/80 hover:text-[#132E27]'
                    : 'text-[#FAF7F2]/85 hover:text-[#FAF7F2]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Language Switcher + Replay Intro + Mobile Menu (NO ADMIN BUTTON HERE) */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              className={`relative flex items-center border p-0.5 ${
                scrolled ? 'border-[#132E27]/15 bg-[#F1ECE2]/70' : 'border-[#FAF7F2]/25 bg-[#0D231D]/35'
              }`}
            >
              {(['uz', 'ru', 'en']).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`relative z-10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                    lang === code
                      ? scrolled
                        ? 'text-[#FAF7F2]'
                        : 'text-[#0D231D]'
                      : scrolled
                      ? 'text-[#4E625B] hover:text-[#132E27]'
                      : 'text-[#FAF7F2]/75 hover:text-[#FAF7F2]'
                  }`}
                >
                  {lang === code && (
                    <motion.span
                      layoutId="navbar-lang-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className={`absolute inset-0 -z-10 ${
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
              className={`flex h-9 w-9 items-center justify-center border transition-colors ${
                scrolled
                  ? 'border-[#132E27]/15 text-[#132E27] hover:border-[#C29D59] hover:text-[#C29D59]'
                  : 'border-[#FAF7F2]/25 text-[#FAF7F2] hover:border-[#C29D59] hover:text-[#D4B16E]'
              }`}
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.4} />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t.nav.menu}
              className={`flex h-9 w-9 items-center justify-center border transition-colors lg:hidden ${
                scrolled
                  ? 'border-[#132E27]/15 text-[#132E27]'
                  : 'border-[#FAF7F2]/25 text-[#FAF7F2]'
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
            className="fixed inset-0 z-[9000] flex flex-col justify-between bg-[#0D231D] p-6 text-[#FAF7F2]"
          >
            <div className="flex items-center justify-between border-b border-[#FAF7F2]/15 pb-5">
              <span className="font-serif text-2xl italic tracking-wider text-[#C29D59]">
                {monogram}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t.nav.close}
                className="flex h-10 w-10 items-center justify-center border border-[#FAF7F2]/20 text-[#FAF7F2]"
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
                  className="font-serif text-3xl tracking-wide text-[#FAF7F2] transition-colors hover:text-[#C29D59]"
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>

            <div className="flex items-center justify-between border-t border-[#FAF7F2]/15 pt-5 text-xs uppercase tracking-[0.2em] text-[#FAF7F2]/60">
              <span>{t.brand} · 2027</span>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  replayIntro(null);
                }}
                className="inline-flex items-center gap-2 text-[#C29D59]"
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
