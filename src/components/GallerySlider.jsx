import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Upload,
  Pause,
  Play,
  Loader2,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { db } from '../lib/db';
import { compressImage } from '../utils/imageCompress';
import SmartImage from './SmartImage';

export default function GallerySlider() {
  const { t, siteData, mediaBySection, refreshMedia, showToast } = useWedding();
  const photos = mediaBySection.gallery || [];
  const scrollerRef = useRef(null);

  const [autoplay, setAutoplay] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [lightboxIdx]);

  const dragState = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });
  const touchStartX = useRef(0);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  const scrollByCard = useCallback((dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.min(440, el.clientWidth * 0.82);
    if (dir > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 20) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: dir * step, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (!autoplay || lightboxIdx !== null) return;
    const timer = window.setInterval(() => scrollByCard(1), 3600);
    return () => clearInterval(timer);
  }, [autoplay, lightboxIdx, scrollByCard]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % photos.length);
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, photos.length]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const onMouseDown = (e) => {
    const el = scrollerRef.current;
    if (!el) return;
    dragState.current = {
      down: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onMouseMove = (e) => {
    if (!dragState.current.down || !scrollerRef.current) return;
    const x = e.pageX - scrollerRef.current.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.3;
    if (Math.abs(walk) > 6) dragState.current.moved = true;
    scrollerRef.current.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const onMouseUp = () => {
    dragState.current.down = false;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleGuestUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile || uploading) return;
    setUploading(true);
    try {
      const compressedBlob = await compressImage(selectedFile, 1400, 0.78);
      await db.addGuestGalleryPhoto({
        blob: compressedBlob,
        caption,
        authorName,
      });
      await refreshMedia();
      showToast(t.gallery.uploadSuccess, 'success');
      setUploadOpen(false);
      setSelectedFile(null);
      setAuthorName('');
      setCaption('');
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
    } catch (err) {
      if (err?.message === 'QUOTA_EXCEEDED') {
        showToast('Brauzer xotirasi to‘ldi (demo rejim). Kichikroq rasm tanlang.', 'error');
      } else {
        showToast(t.gallery.uploadError, 'error');
      }
    } finally {
      setUploading(false);
    }
  };

  const guestUploadEnabled = siteData?.settings?.guestUpload !== false;

  return (
    <section id="gallery" className="ivory-ambient relative py-24 text-[#132E27] sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-3 rounded-full border border-[#C29D59]/35 bg-[#FFFFFF] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C29D59] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C29D59]" />
              {t.gallery.eyebrow}
            </span>
            <h2 className="mt-5 font-serif text-4xl font-normal text-[#132E27] sm:text-5xl">
              {t.gallery.title}
            </h2>
            <p className="mt-2 text-sm text-[#4E625B] sm:text-base">{t.gallery.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {guestUploadEnabled && (
              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#0D231D] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] shadow-md transition-colors hover:bg-[#133028]"
              >
                <Plus className="h-3.5 w-3.5 text-[#E3C685]" strokeWidth={1.4} />
                <span>{t.gallery.addPhoto.replace(/^\+\s*/, '')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setAutoplay((a) => !a)}
              className="inline-flex items-center gap-2 rounded-full border border-[#C29D59]/35 bg-[#FFFFFF] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4E625B] shadow-sm transition-colors hover:border-[#C29D59] hover:text-[#132E27]"
            >
              {autoplay ? (
                <Pause className="h-3.5 w-3.5 text-[#C29D59]" strokeWidth={1.4} />
              ) : (
                <Play className="h-3.5 w-3.5 text-[#C29D59]" strokeWidth={1.4} />
              )}
              <span>{autoplay ? t.gallery.autoplayOn : t.gallery.autoplayOff}</span>
            </button>

            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Scroll left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C29D59]/35 bg-[#FFFFFF] text-[#132E27] shadow-sm transition-all hover:border-[#C29D59] hover:bg-[#0D231D] hover:text-[#FAF7F2]"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Scroll right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C29D59]/35 bg-[#FFFFFF] text-[#132E27] shadow-sm transition-all hover:border-[#C29D59] hover:bg-[#0D231D] hover:text-[#FAF7F2]"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
            </button>
          </div>
        </div>

        {/* Horizontal Draggable Luxury Carousel */}
        <div
          ref={scrollerRef}
          data-cursor="drag"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 pt-2 select-none"
        >
          {photos.map((photo, idx) => (
            <div
              key={photo.id || idx}
              data-cursor="view"
              onClick={() => {
                if (!dragState.current.moved) setLightboxIdx(idx);
              }}
              className="luxury-card group relative w-[80vw] shrink-0 snap-start overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C29D59]/55 sm:w-[360px] lg:w-[400px]"
            >
              <div className="aspect-[4/5] w-full overflow-hidden">
                <SmartImage
                  src={photo.image_url}
                  alt={photo.caption || `Gallery ${idx + 1}`}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div className="flex items-center justify-between gap-3 px-6 py-4">
                <div className="min-w-0">
                  <p className="truncate font-serif text-xl text-[#132E27]">
                    {photo.caption || `${t.brand} · 0${idx + 1}`}
                  </p>
                  <p className="truncate text-[11px] uppercase tracking-[0.18em] text-[#4E625B]/80">
                    {photo.author_name || t.gallery.noAuthor}
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] font-serif text-sm text-[#C29D59]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Screen Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && photos[lightboxIdx] && (
          <motion.div
            data-cursor-theme="dark"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              const delta = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(delta) > 45) {
                if (delta < 0) setLightboxIdx((i) => (i + 1) % photos.length);
                else setLightboxIdx((i) => (i - 1 + photos.length) % photos.length);
              }
            }}
            className="fixed inset-0 z-[9200] flex flex-col justify-between bg-[#0D231D]/95 p-4 text-[#FAF7F2] backdrop-blur-md sm:p-8"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-[#C29D59]/40 bg-[#133028]/70 px-4 py-1 font-serif text-base tracking-widest text-[#E3C685]">
                {lightboxIdx + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FAF7F2]/25 text-[#FAF7F2] transition-colors hover:border-[#C29D59] hover:text-[#E3C685]"
              >
                <X className="h-5 w-5" strokeWidth={1.4} />
              </button>
            </div>

            <div className="relative my-4 flex flex-1 items-center justify-center overflow-hidden">
              <button
                type="button"
                onClick={() => setLightboxIdx((i) => (i - 1 + photos.length) % photos.length)}
                aria-label="Previous image"
                className="absolute left-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#FAF7F2]/25 bg-[#0D231D]/70 text-[#FAF7F2] transition-colors hover:border-[#C29D59] sm:left-4"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.4} />
              </button>

              <motion.img
                key={photos[lightboxIdx].id || lightboxIdx}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: zoomed ? 1.45 : 1 }}
                transition={{ duration: 0.3 }}
                onClick={() => setZoomed((z) => !z)}
                src={photos[lightboxIdx].image_url}
                alt={photos[lightboxIdx].caption || ''}
                className={`max-h-[64vh] max-w-[85vw] rounded-2xl border border-[#C29D59]/35 object-contain shadow-2xl transition-transform ${
                  zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              />

              <button
                type="button"
                onClick={() => setLightboxIdx((i) => (i + 1) % photos.length)}
                aria-label="Next image"
                className="absolute right-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#FAF7F2]/25 bg-[#0D231D]/70 text-[#FAF7F2] transition-colors hover:border-[#C29D59] sm:right-4"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.4} />
              </button>
            </div>

            <div className="space-y-4 text-center">
              <div>
                {photos[lightboxIdx].caption && (
                  <p className="font-serif text-xl text-[#FAF7F2] sm:text-2xl">
                    {photos[lightboxIdx].caption}
                  </p>
                )}
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-[#C29D59]">
                  {photos[lightboxIdx].author_name || t.gallery.noAuthor}
                </p>
              </div>

              {/* Lightbox Thumbnail Strip */}
              <div className="no-scrollbar mx-auto flex max-w-2xl items-center justify-center gap-2 overflow-x-auto pb-1">
                {photos.map((thumb, tIdx) => (
                  <button
                    key={thumb.id || tIdx}
                    type="button"
                    onClick={() => setLightboxIdx(tIdx)}
                    aria-label={`Photo ${tIdx + 1}`}
                    className={`h-11 w-14 shrink-0 overflow-hidden rounded-lg border transition-all ${
                      tIdx === lightboxIdx
                        ? 'border-[#C29D59] opacity-100 ring-1 ring-[#C29D59]'
                        : 'border-[#FAF7F2]/20 opacity-45 hover:opacity-80'
                    }`}
                  >
                    <img src={thumb.image_url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Guest Photo Upload Modal */}
      <AnimatePresence>
        {uploadOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9200] flex items-center justify-center bg-[#0D231D]/75 p-4 backdrop-blur-sm"
            onClick={() => !uploading && setUploadOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-[#C29D59]/40 bg-[#FAF7F2] p-6 text-[#132E27] shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between border-b border-[#C29D59]/20 pb-4">
                <div>
                  <h3 className="font-serif text-2xl text-[#132E27]">{t.gallery.uploadTitle}</h3>
                  <p className="mt-1 text-xs text-[#4E625B]">{t.gallery.uploadDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => !uploading && setUploadOpen(false)}
                  className="rounded-full p-1 text-[#4E625B] hover:text-[#132E27]"
                >
                  <X className="h-5 w-5" strokeWidth={1.4} />
                </button>
              </div>

              <form onSubmit={handleGuestUpload} className="mt-5 space-y-4">
                <label className="flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#C29D59]/60 bg-[#FFFFFF] p-5 text-center transition-colors hover:bg-[#F1ECE2]/60">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-48 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <>
                      <Upload className="h-6 w-6 text-[#C29D59]" strokeWidth={1.4} />
                      <span className="mt-2 text-xs font-medium uppercase tracking-[0.18em] text-[#132E27]">
                        {t.gallery.chooseFile}
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4E625B]">
                    {t.gallery.yourName}
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder={t.gallery.yourNamePlaceholder}
                    maxLength={60}
                    className="mt-1.5 w-full rounded-xl border border-[#132E27]/15 bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#132E27] focus:border-[#C29D59] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4E625B]">
                    {t.gallery.caption}
                  </label>
                  <input
                    type="text"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder={t.gallery.captionPlaceholder}
                    maxLength={120}
                    className="mt-1.5 w-full rounded-xl border border-[#132E27]/15 bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#132E27] focus:border-[#C29D59] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedFile || uploading}
                  className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-full bg-[#0D231D] py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#FAF7F2] transition-colors hover:bg-[#133028] disabled:opacity-50"
                >
                  {uploading && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.4} />}
                  <span>{uploading ? t.gallery.uploading : t.gallery.uploadBtn}</span>
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
