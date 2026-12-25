import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VolumeX, ArrowUp } from 'lucide-react';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import CustomCursor from './components/CustomCursor';
import PetalCanvas from './components/PetalCanvas';
import IntroReveal from './components/IntroReveal';
import Navbar from './components/Navbar';
import HeroSlider from './components/HeroSlider';
import InvitationCountdown from './components/InvitationCountdown';
import StorySlider from './components/StorySlider';
import ScheduleVenue from './components/ScheduleVenue';
import GallerySlider from './components/GallerySlider';
import WishesSection from './components/WishesSection';
import FooterRsvp from './components/FooterRsvp';
import ToastContainer from './components/Toast';

const AdminModal = lazy(() => import('./components/AdminModal'));

function FloatingControls() {
  const { musicPlaying, toggleMusic, t } = useWedding();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 540);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-2.5">
      <AnimatePresence>
        {showTop && (
          <motion.a
            href="#hero"
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.22 }}
            aria-label={t.rsvp.backToTop}
            title={t.rsvp.backToTop}
            data-cursor-theme="dark"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C29D59]/45 bg-[#0D231D]/85 text-[#FAF7F2] shadow-lg backdrop-blur-md transition-colors hover:border-[#C29D59] hover:text-[#D4B16E]"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={1.4} />
          </motion.a>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={toggleMusic}
        aria-label={musicPlaying ? t.music.mute : t.music.unmute}
        title={musicPlaying ? t.music.mute : t.music.unmute}
        data-cursor-theme="dark"
        className={`flex h-12 w-12 items-center justify-center rounded-full border shadow-xl backdrop-blur-md transition-all duration-300 ${
          musicPlaying
            ? 'border-[#C29D59] bg-[#C29D59] text-[#0D231D]'
            : 'border-[#C29D59]/50 bg-[#0D231D]/90 text-[#FAF7F2] hover:border-[#C29D59] hover:text-[#D4B16E]'
        }`}
      >
        {musicPlaying ? (
          <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
            <span className="visol-eq-bar h-3.5 w-[2.5px] bg-[#0D231D]" style={{ animationDelay: '0s' }} />
            <span className="visol-eq-bar h-4 w-[2.5px] bg-[#0D231D]" style={{ animationDelay: '0.22s' }} />
            <span className="visol-eq-bar h-3 w-[2.5px] bg-[#0D231D]" style={{ animationDelay: '0.45s' }} />
          </span>
        ) : (
          <VolumeX className="h-5 w-5" strokeWidth={1.4} />
        )}
      </button>
    </div>
  );
}

function WeddingAppShell() {
  const { adminOpen } = useWedding();

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#FAF7F2] text-[#132E27]">
      <CustomCursor />
      <PetalCanvas />
      <IntroReveal />
      <Navbar />

      <main className="relative z-20">
        <HeroSlider />
        <InvitationCountdown />
        <StorySlider />
        <ScheduleVenue />
        <GallerySlider />
        <WishesSection />
      </main>

      <div className="relative z-20">
        <FooterRsvp />
      </div>

      <FloatingControls />

      {adminOpen && (
        <Suspense fallback={null}>
          <AdminModal />
        </Suspense>
      )}

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <WeddingProvider>
      <WeddingAppShell />
    </WeddingProvider>
  );
}
