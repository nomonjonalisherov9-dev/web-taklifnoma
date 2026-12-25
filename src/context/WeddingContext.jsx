import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { db } from '../lib/db';
import { translations } from '../data/translations';
import { defaultSiteData, defaultMediaItems } from '../data/defaultData';
import { ambientAudio } from '../utils/ambientAudio';

const WeddingContext = createContext(null);

function parsePersonalGuestName() {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('to');
    if (!raw) return '';
    const cleaned = raw.replace(/[<>]/g, '').trim().slice(0, 40);
    return cleaned;
  } catch {
    return '';
  }
}

export function WeddingProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('visol_lang');
      if (saved === 'uz' || saved === 'ru' || saved === 'en') return saved;
    } catch {}
    return 'uz';
  });

  const [siteData, setSiteData] = useState(defaultSiteData);
  const [mediaItems, setMediaItems] = useState(defaultMediaItems);
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [guestNameParam] = useState(() => parsePersonalGuestName());

  const [introVisible, setIntroVisible] = useState(true);
  const [introPreviewStyle, setIntroPreviewStyle] = useState(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setLang = useCallback((nextLang) => {
    if (nextLang !== 'uz' && nextLang !== 'ru' && nextLang !== 'en') return;
    setLangState(nextLang);
    document.documentElement.lang = nextLang;
    try {
      localStorage.setItem('visol_lang', nextLang);
    } catch {}
  }, []);

  const refreshSite = useCallback(async () => {
    try {
      const data = await db.getSiteSettings();
      setSiteData(data);
    } catch {
      showToast('Ma’lumotlarni yuklashda xatolik yuz berdi', 'error');
    }
  }, [showToast]);

  const refreshMedia = useCallback(async () => {
    try {
      const items = await db.getPublicMedia();
      setMediaItems(items);
    } catch {
      showToast('Rasmlarni yuklashda xatolik yuz berdi', 'error');
    }
  }, [showToast]);

  const refreshWishes = useCallback(async () => {
    try {
      const items = await db.getPublicWishes();
      setWishes(items);
    } catch {
      showToast('Tilaklarni yuklashda xatolik yuz berdi', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [site, media, wishList] = await Promise.all([
          db.getSiteSettings(),
          db.getPublicMedia(),
          db.getPublicWishes(),
        ]);
        if (!active) return;
        setSiteData(site);
        setMediaItems(media);
        setWishes(wishList);
      } catch {
        if (active) showToast('Tarmoq xatosi. Lokal ma’lumotlar ko‘rsatilmoqda.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();

    const unsubscribe = db.subscribeRealtime({
      onWishesChange: () => refreshWishes(),
      onMediaChange: () => refreshMedia(),
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [refreshWishes, refreshMedia, showToast]);

  useEffect(() => {
    ambientAudio.setCustomUrl(siteData?.settings?.customAudioUrl || '');
  }, [siteData?.settings?.customAudioUrl]);

  const toggleMusic = useCallback(() => {
    const playing = ambientAudio.toggle();
    setMusicPlaying(playing);
  }, []);

  const startMusicIfAutoplay = useCallback(() => {
    if (siteData?.settings?.autoplayMusic && !ambientAudio.isPlaying) {
      ambientAudio.start();
      setMusicPlaying(true);
    }
  }, [siteData?.settings?.autoplayMusic]);

  const replayIntro = useCallback((forcedStyle = null) => {
    setIntroPreviewStyle(forcedStyle);
    setIntroVisible(true);
  }, []);

  const closeIntro = useCallback(() => {
    setIntroVisible(false);
    setIntroPreviewStyle(null);
  }, []);

  const t = useMemo(() => translations[lang] || translations.uz, [lang]);

  const mediaBySection = useMemo(() => {
    const grouped = {
      hero: [],
      portrait: [],
      story: [],
      venue: [],
      gallery: [],
    };
    mediaItems.forEach((item) => {
      if (grouped[item.section]) {
        grouped[item.section].push(item);
      }
    });
    Object.keys(grouped).forEach((key) => {
      if (grouped[key].length === 0) {
        grouped[key] = defaultMediaItems.filter((m) => m.section === key);
      } else {
        grouped[key].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      }
    });
    return grouped;
  }, [mediaItems]);

  const localized = useCallback(
    (field) => {
      if (!field) return '';
      if (typeof field === 'string') return field;
      return field[lang] || field.uz || field.en || field.ru || '';
    },
    [lang]
  );

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      localized,
      siteData,
      setSiteData,
      mediaItems,
      mediaBySection,
      wishes,
      loading,
      guestNameParam,
      introVisible,
      introPreviewStyle,
      replayIntro,
      closeIntro,
      musicPlaying,
      toggleMusic,
      startMusicIfAutoplay,
      adminOpen,
      setAdminOpen,
      toasts,
      showToast,
      dismissToast,
      refreshSite,
      refreshMedia,
      refreshWishes,
      dbMode: db.mode,
    }),
    [
      lang,
      setLang,
      t,
      localized,
      siteData,
      mediaItems,
      mediaBySection,
      wishes,
      loading,
      guestNameParam,
      introVisible,
      introPreviewStyle,
      replayIntro,
      closeIntro,
      musicPlaying,
      toggleMusic,
      startMusicIfAutoplay,
      adminOpen,
      toasts,
      showToast,
      dismissToast,
      refreshSite,
      refreshMedia,
      refreshWishes,
    ]
  );

  return <WeddingContext.Provider value={value}>{children}</WeddingContext.Provider>;
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error('useWedding must be used within WeddingProvider');
  return ctx;
}
