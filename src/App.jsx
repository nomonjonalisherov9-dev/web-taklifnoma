import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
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
import AdminModal from './components/AdminModal';
import ToastContainer from './components/Toast';

function FloatingMusicToggle() {
  const { musicPlaying, toggleMusic, t } = useWedding();

  return (
    <button
      type="button"
      onClick={toggleMusic}
      aria-label={musicPlaying ? t.music.mute : t.music.unmute}
      title={musicPlaying ? t.music.mute : t.music.unmute}
      data-cursor-theme="dark"
      className={`fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full border shadow-xl backdrop-blur-md transition-all duration-300 ${
        musicPlaying
          ? 'border-[#C29D59] bg-[#C29D59] text-[#0D231D]'
          : 'border-[#C29D59]/50 bg-[#0D231D]/90 text-[#FAF7F2] hover:border-[#C29D59] hover:text-[#D4B16E]'
      }`}
    >
      {musicPlaying ? (
        <Volume2 className="h-5 w-5" strokeWidth={1.4} />
      ) : (
        <VolumeX className="h-5 w-5" strokeWidth={1.4} />
      )}
    </button>
  );
}

function WeddingAppShell() {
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

      <FloatingMusicToggle />
      <AdminModal />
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
