import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Lock,
  LogOut,
  Save,
  Trash2,
  Download,
  Copy,
  Send,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Upload,
  Plus,
  Sparkles,
  RotateCcw,
  Loader2,
  Check,
  Database,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { db } from '../lib/db';
import { defaultSiteData } from '../data/defaultData';
import { compressImage } from '../utils/imageCompress';
import SmartImage from './SmartImage';

const SESSION_PIN_KEY = 'visol_admin_session_pin';

function toDatetimeLocalValue(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '2027-05-22T17:30';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function AdminModal() {
  const {
    t,
    siteData,
    adminOpen,
    setAdminOpen,
    refreshSite,
    refreshMedia,
    refreshWishes,
    replayIntro,
    showToast,
    dbMode,
  } = useWedding();

  const [pinInput, setPinInput] = useState('');
  const [verifiedPin, setVerifiedPin] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_PIN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [pinError, setPinError] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [activeTab, setActiveTab] = useState('general');
  const [draftSite, setDraftSite] = useState(() => structuredClone(siteData));
  const [savingSite, setSavingSite] = useState(false);

  // Admin datasets
  const [rsvps, setRsvps] = useState([]);
  const [allWishes, setAllWishes] = useState([]);
  const [allMedia, setAllMedia] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // RSVP filters
  const [rsvpFilter, setRsvpFilter] = useState('all');
  const [rsvpSearch, setRsvpSearch] = useState('');

  // Media manager state
  const [mediaSection, setMediaSection] = useState('gallery');
  const [newUrl, setNewUrl] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Personal Link builder
  const [linkGuestName, setLinkGuestName] = useState('');

  // Change PIN form
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [changingPin, setChangingPin] = useState(false);

  // Custom confirm dialog
  const [confirmModal, setConfirmModal] = useState(null);

  useEffect(() => {
    if (adminOpen) {
      setDraftSite(structuredClone(siteData));
    }
  }, [adminOpen, siteData]);

  const loadAdminData = useCallback(
    async (pin) => {
      if (!pin) return;
      setLoadingData(true);
      try {
        const [rsvpList, wishList, mediaList] = await Promise.all([
          db.adminGetRsvps(pin),
          db.adminGetAllWishes(pin),
          db.adminGetAllMedia(pin),
        ]);
        setRsvps(rsvpList);
        setAllWishes(wishList);
        setAllMedia(mediaList);
      } catch (err) {
        if (String(err?.message || '').includes('INVALID_PIN')) {
          setVerifiedPin('');
          try {
            sessionStorage.removeItem(SESSION_PIN_KEY);
          } catch {}
        } else {
          showToast('Admin ma’lumotlarini yuklashda xatolik', 'error');
        }
      } finally {
        setLoadingData(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (adminOpen && verifiedPin) {
      loadAdminData(verifiedPin);
    }
  }, [adminOpen, verifiedPin, loadAdminData]);

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    if (verifying) return;
    setVerifying(true);
    setPinError(false);
    try {
      const ok = await db.verifyPin(pinInput);
      if (ok) {
        setVerifiedPin(pinInput);
        try {
          sessionStorage.setItem(SESSION_PIN_KEY, pinInput);
        } catch {}
        setPinInput('');
      } else {
        setPinError(true);
        showToast(t.admin.pinWrong, 'error');
      }
    } catch {
      setPinError(true);
      showToast(t.admin.pinWrong, 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleLogout = () => {
    setVerifiedPin('');
    try {
      sessionStorage.removeItem(SESSION_PIN_KEY);
    } catch {}
    setAdminOpen(false);
  };

  const saveSiteDraft = async (nextDraft = draftSite) => {
    setSavingSite(true);
    try {
      await db.adminUpdateSettings(verifiedPin, nextDraft);
      await refreshSite();
      showToast(t.admin.saved, 'success');
    } catch {
      showToast('Sozlamalarni saqlashda xatolik', 'error');
    } finally {
      setSavingSite(false);
    }
  };

  // --- RSVP STATS & EXPORT ---
  const rsvpStats = useMemo(() => {
    const yesList = rsvps.filter((r) => r.status === 'yes');
    const noList = rsvps.filter((r) => r.status === 'no');
    const maybeList = rsvps.filter((r) => r.status === 'maybe');
    const totalGuests = yesList.reduce((acc, r) => acc + (Number(r.guests_count) || 1), 0);
    return {
      total: rsvps.length,
      yes: yesList.length,
      guests: totalGuests,
      no: noList.length,
      maybe: maybeList.length,
    };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    return rsvps.filter((r) => {
      if (rsvpFilter !== 'all' && r.status !== rsvpFilter) return false;
      if (
        rsvpSearch.trim() &&
        !String(r.guest_name || '')
          .toLowerCase()
          .includes(rsvpSearch.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [rsvps, rsvpFilter, rsvpSearch]);

  const exportRsvpCsv = () => {
    const headers = ['Ism', 'Holat', 'Mehmonlar soni', 'Izoh', 'Sana'];
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = rsvps.map((r) => [
      escapeCell(r.guest_name),
      escapeCell(r.status),
      escapeCell(r.guests_count),
      escapeCell(r.note),
      escapeCell(new Date(r.created_at).toLocaleString()),
    ]);
    const csv = '\uFEFF' + [headers.map(escapeCell).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visol-rsvp-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // --- MEDIA HELPERS ---
  const sectionMedia = useMemo(
    () =>
      allMedia
        .filter((m) => m.section === mediaSection)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    [allMedia, mediaSection]
  );

  const handleMediaFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const blob = await compressImage(file, 1400, 0.78);
      const { imageUrl, storagePath } = await db.uploadImageFile(blob, mediaSection);
      await db.adminUpsertMedia(verifiedPin, {
        section: mediaSection,
        image_url: imageUrl,
        storage_path: storagePath,
        caption: newCaption.trim(),
        author_name: 'Admin',
        sort_order: sectionMedia.length + 1,
        is_approved: true,
      });
      setNewCaption('');
      await Promise.all([loadAdminData(verifiedPin), refreshMedia()]);
      showToast(t.admin.saved, 'success');
    } catch {
      showToast('Rasm yuklashda xatolik', 'error');
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handleAddMediaUrl = async (e) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    setUploadingMedia(true);
    try {
      await db.adminUpsertMedia(verifiedPin, {
        section: mediaSection,
        image_url: newUrl.trim(),
        storage_path: null,
        caption: newCaption.trim(),
        author_name: 'Admin',
        sort_order: sectionMedia.length + 1,
        is_approved: true,
      });
      setNewUrl('');
      setNewCaption('');
      await Promise.all([loadAdminData(verifiedPin), refreshMedia()]);
      showToast(t.admin.saved, 'success');
    } catch {
      showToast('URL qo‘shishda xatolik', 'error');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleMoveMedia = async (idx, delta) => {
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= sectionMedia.length) return;
    const itemA = sectionMedia[idx];
    const itemB = sectionMedia[targetIdx];
    try {
      await Promise.all([
        db.adminUpsertMedia(verifiedPin, { ...itemA, sort_order: targetIdx + 1 }),
        db.adminUpsertMedia(verifiedPin, { ...itemB, sort_order: idx + 1 }),
      ]);
      await Promise.all([loadAdminData(verifiedPin), refreshMedia()]);
    } catch {
      showToast('Tartibni o‘zgartirishda xatolik', 'error');
    }
  };

  const handleToggleMedia = async (item) => {
    try {
      await db.adminUpsertMedia(verifiedPin, {
        ...item,
        is_approved: !item.is_approved,
      });
      await Promise.all([loadAdminData(verifiedPin), refreshMedia()]);
    } catch {
      showToast('Xatolik yuz berdi', 'error');
    }
  };

  const handleUpdateMediaCaption = async (item, caption) => {
    try {
      await db.adminUpsertMedia(verifiedPin, { ...item, caption });
      await Promise.all([loadAdminData(verifiedPin), refreshMedia()]);
      showToast(t.admin.saved, 'success');
    } catch {
      showToast('Izohni saqlashda xatolik', 'error');
    }
  };

  const handleDeleteMedia = async (id) => {
    try {
      await db.adminDeleteMedia(verifiedPin, id);
      await Promise.all([loadAdminData(verifiedPin), refreshMedia()]);
      showToast(t.admin.saved, 'success');
    } catch {
      showToast('O‘chirishda xatolik', 'error');
    }
  };

  // --- PERSONAL LINK BUILDER ---
  const generatedLink = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const base = `${window.location.origin}${window.location.pathname}`;
    const trimmed = linkGuestName.trim().slice(0, 40);
    return trimmed ? `${base}?to=${encodeURIComponent(trimmed)}` : base;
  }, [linkGuestName]);

  const copyPersonalLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink);
      showToast(t.admin.copied, 'success');
    } catch {
      showToast('Nusxalab bo‘lmadi', 'error');
    }
  };

  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(
    generatedLink
  )}&text=${encodeURIComponent(
    `${draftSite.couple.groom} & ${draftSite.couple.bride} — Nikoh to‘yi taklifnomasi`
  )}`;

  const handleChangePin = async (e) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      showToast('Yangi PIN kamida 4 belgidan iborat bo‘lsin', 'error');
      return;
    }
    setChangingPin(true);
    try {
      await db.adminChangePin(oldPin, newPin.trim());
      setVerifiedPin(newPin.trim());
      try {
        sessionStorage.setItem(SESSION_PIN_KEY, newPin.trim());
      } catch {}
      setOldPin('');
      setNewPin('');
      showToast(t.admin.pinChanged, 'success');
    } catch {
      showToast(t.admin.pinWrong, 'error');
    } finally {
      setChangingPin(false);
    }
  };

  const tabs = [
    { id: 'general', label: t.admin.tabs.general },
    { id: 'intro', label: t.admin.tabs.intro },
    { id: 'media', label: t.admin.tabs.media },
    { id: 'schedule', label: t.admin.tabs.schedule },
    { id: 'rsvp', label: t.admin.tabs.rsvp },
    { id: 'wishes', label: t.admin.tabs.wishes },
    { id: 'settings', label: t.admin.tabs.settings },
  ];

  const introCards = [
    { id: 'doors', title: 'Doors — Saroy eshiklari', desc: 'Oltin hoshiyali ikki to‘q zumrad eshik va A & N medalyoni.' },
    { id: 'curtain', title: 'Curtain — 3 qavatli ipak parda', desc: 'Ketma-ket to‘lqin bo‘lib tepaga ko‘tariluvchi pardalar.' },
    { id: 'iris', title: 'Iris — Fil suyagi arkasi', desc: 'Yorug‘ ekranda kengayib ochiluvchi arka shaklidagi rasm.' },
    { id: 'split', title: 'Split — Diagonal kino ekran', desc: 'Qarama-qarshi burchaklarga silliq ajraluvchi diagonal qismlar.' },
  ];

  return (
    <AnimatePresence>
      {adminOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9400] flex items-center justify-center bg-[#0D231D]/80 p-3 backdrop-blur-md sm:p-6"
        >
          {/* STEP 1: PIN ENTRY */}
          {!verifiedPin ? (
            <motion.div
              key="pin-modal"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={
                pinError
                  ? { opacity: 1, x: [0, -10, 10, -8, 8, 0] }
                  : { opacity: 1, y: 0, scale: 1, x: 0 }
              }
              transition={{ duration: 0.35 }}
              className="relative w-full max-w-sm rounded-3xl border border-[#C29D59]/45 bg-[#FAF7F2] p-7 text-[#132E27] shadow-2xl sm:p-9"
            >
              <button
                type="button"
                onClick={() => setAdminOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 text-[#4E625B] hover:text-[#132E27]"
              >
                <X className="h-5 w-5" strokeWidth={1.4} />
              </button>

              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#C29D59]/60 bg-[#0D231D] text-[#C29D59]">
                <Lock className="h-5 w-5" strokeWidth={1.4} />
              </div>

              <h3 className="mt-5 text-center font-serif text-3xl text-[#132E27]">
                {t.admin.pinTitle}
              </h3>
              <p className="mt-2 text-center text-xs text-[#4E625B]">{t.admin.pinSubtitle}</p>

              <form onSubmit={handlePinSubmit} className="mt-6 space-y-4">
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError(false);
                  }}
                  placeholder={t.admin.pinPlaceholder}
                  className={`w-full border bg-[#FFFFFF] px-4 py-3 text-center text-lg tracking-[0.4em] text-[#132E27] focus:outline-none ${
                    pinError ? 'border-[#9E4F4F]' : 'border-[#132E27]/20 focus:border-[#C29D59]'
                  }`}
                />
                <button
                  type="submit"
                  disabled={verifying || !pinInput.trim()}
                  className="flex w-full items-center justify-center gap-2 bg-[#0D231D] py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#FAF7F2] transition-colors hover:bg-[#133028] disabled:opacity-50"
                >
                  {verifying && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.4} />}
                  <span>{t.admin.pinSubmit}</span>
                </button>
              </form>
            </motion.div>
          ) : (
            /* STEP 2: FULL 7-TAB ADMIN STUDIO */
            <motion.div
              key="admin-studio"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-[#C29D59]/40 bg-[#FAF7F2] text-[#132E27] shadow-2xl"
            >
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#132E27]/12 bg-[#0D231D] px-5 py-4 text-[#FAF7F2]">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-serif text-2xl tracking-wide text-[#FAF7F2]">
                    {t.admin.title}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                      dbMode === 'supabase'
                        ? 'border-[#2E7D5B] bg-[#2E7D5B]/20 text-[#8AE0B8]'
                        : 'border-[#C29D59]/50 bg-[#C29D59]/15 text-[#D4B16E]'
                    }`}
                  >
                    <Database className="h-3 w-3" strokeWidth={1.4} />
                    {dbMode === 'supabase' ? t.admin.modeLive : t.admin.modeDemo}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 border border-[#FAF7F2]/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#FAF7F2]/80 hover:border-[#C29D59] hover:text-[#FAF7F2]"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.4} />
                    <span className="hidden sm:inline">{t.admin.logout}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminOpen(false)}
                    className="flex h-8 w-8 items-center justify-center border border-[#FAF7F2]/20 text-[#FAF7F2]/80 hover:border-[#C29D59] hover:text-[#FAF7F2]"
                  >
                    <X className="h-4 w-4" strokeWidth={1.4} />
                  </button>
                </div>
              </div>

              {/* 7 Tabs Bar */}
              <div className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b border-[#132E27]/12 bg-[#F1ECE2] px-4 py-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 px-4 py-2 text-xs font-medium tracking-[0.12em] transition-colors ${
                      activeTab === tab.id
                        ? 'bg-[#0D231D] text-[#FAF7F2]'
                        : 'text-[#4E625B] hover:bg-[#FFFFFF] hover:text-[#132E27]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7">
                {loadingData && (
                  <div className="mb-4 flex items-center gap-2 text-xs text-[#4E625B]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#C29D59]" strokeWidth={1.4} />
                    <span>Ma’lumotlar yangilanmoqda...</span>
                  </div>
                )}

                {/* TAB 1: GENERAL */}
                {activeTab === 'general' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E625B]">
                          Kuyov ismi
                        </label>
                        <input
                          type="text"
                          value={draftSite.couple.groom}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              couple: { ...s.couple, groom: e.target.value },
                            }))
                          }
                          className="mt-1.5 w-full border border-[#132E27]/15 bg-[#FFFFFF] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E625B]">
                          Kelin ismi
                        </label>
                        <input
                          type="text"
                          value={draftSite.couple.bride}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              couple: { ...s.couple, bride: e.target.value },
                            }))
                          }
                          className="mt-1.5 w-full border border-[#132E27]/15 bg-[#FFFFFF] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E625B]">
                          Monogramma
                        </label>
                        <input
                          type="text"
                          value={draftSite.couple.monogram}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              couple: { ...s.couple, monogram: e.target.value },
                            }))
                          }
                          className="mt-1.5 w-full border border-[#132E27]/15 bg-[#FFFFFF] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E625B]">
                          To‘y sanasi va vaqti
                        </label>
                        <input
                          type="datetime-local"
                          value={toDatetimeLocalValue(draftSite.couple.eventDate)}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              couple: {
                                ...s.couple,
                                eventDate: `${e.target.value}:00+05:00`,
                              },
                            }))
                          }
                          className="mt-1.5 w-full border border-[#132E27]/15 bg-[#FFFFFF] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    {/* City (UZ / RU / EN) */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {(['uz', 'ru', 'en']).map((code) => (
                        <div key={code}>
                          <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E625B]">
                            Shahar ({code.toUpperCase()})
                          </label>
                          <input
                            type="text"
                            value={draftSite.couple.city[code] || ''}
                            onChange={(e) =>
                              setDraftSite((s) => ({
                                ...s,
                                couple: {
                                  ...s.couple,
                                  city: { ...s.couple.city, [code]: e.target.value },
                                },
                              }))
                            }
                            className="mt-1.5 w-full border border-[#132E27]/15 bg-[#FFFFFF] px-3 py-2 text-sm"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Invitation texts (UZ / RU / EN) */}
                    {(['uz', 'ru', 'en']).map((code) => (
                      <div key={code} className="border border-[#132E27]/10 bg-[#FFFFFF] p-4 space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C29D59]">
                          Taklif matnlari — {code.toUpperCase()}
                        </p>
                        <input
                          type="text"
                          value={draftSite.invitation.heading[code] || ''}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              invitation: {
                                ...s.invitation,
                                heading: { ...s.invitation.heading, [code]: e.target.value },
                              },
                            }))
                          }
                          placeholder="Sarlavha"
                          className="w-full border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                        <textarea
                          rows={3}
                          value={draftSite.invitation.body[code] || ''}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              invitation: {
                                ...s.invitation,
                                body: { ...s.invitation.body, [code]: e.target.value },
                              },
                            }))
                          }
                          placeholder="Taklif matni"
                          className="w-full border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={draftSite.invitation.quote[code] || ''}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              invitation: {
                                ...s.invitation,
                                quote: { ...s.invitation.quote, [code]: e.target.value },
                              },
                            }))
                          }
                          placeholder="Iqtibos"
                          className="w-full border border-[#132E27]/15 px-3 py-2 text-sm italic"
                        />
                      </div>
                    ))}

                    <button
                      type="button"
                      disabled={savingSite}
                      onClick={() => saveSiteDraft()}
                      className="inline-flex items-center gap-2 bg-[#0D231D] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] hover:bg-[#133028] disabled:opacity-50"
                    >
                      <Save className="h-4 w-4" strokeWidth={1.4} />
                      <span>{savingSite ? t.admin.saving : t.admin.save}</span>
                    </button>
                  </div>
                )}

                {/* TAB 2: INTRO ANIMATION */}
                {activeTab === 'intro' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {introCards.map((card) => {
                        const selected = draftSite.settings.introStyle === card.id;
                        return (
                          <div
                            key={card.id}
                            onClick={() =>
                              setDraftSite((s) => ({
                                ...s,
                                settings: { ...s.settings, introStyle: card.id },
                              }))
                            }
                            className={`cursor-pointer border p-5 transition-all ${
                              selected
                                ? 'border-[#C29D59] bg-[#0D231D] text-[#FAF7F2]'
                                : 'border-[#132E27]/15 bg-[#FFFFFF] hover:border-[#C29D59]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="font-serif text-xl">{card.title}</h4>
                              {selected && <Check className="h-4 w-4 text-[#C29D59]" strokeWidth={1.4} />}
                            </div>
                            <p
                              className={`mt-2 text-xs leading-relaxed ${
                                selected ? 'text-[#FAF7F2]/75' : 'text-[#4E625B]'
                              }`}
                            >
                              {card.desc}
                            </p>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAdminOpen(false);
                                replayIntro(card.id);
                              }}
                              className={`mt-4 inline-flex items-center gap-1.5 border px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] ${
                                selected
                                  ? 'border-[#C29D59] text-[#C29D59] hover:bg-[#C29D59] hover:text-[#0D231D]'
                                  : 'border-[#132E27]/20 text-[#132E27] hover:border-[#C29D59]'
                              }`}
                            >
                              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.4} />
                              <span>{t.admin.testIntro}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <label className="flex cursor-pointer items-center justify-between border border-[#132E27]/12 bg-[#FFFFFF] p-4">
                      <span className="text-sm font-medium text-[#132E27]">
                        {t.admin.randomIntro}
                      </span>
                      <input
                        type="checkbox"
                        checked={Boolean(draftSite.settings.introRandom)}
                        onChange={(e) =>
                          setDraftSite((s) => ({
                            ...s,
                            settings: { ...s.settings, introRandom: e.target.checked },
                          }))
                        }
                        className="h-4 w-4 accent-[#0D231D]"
                      />
                    </label>

                    <button
                      type="button"
                      disabled={savingSite}
                      onClick={() => saveSiteDraft()}
                      className="inline-flex items-center gap-2 bg-[#0D231D] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] hover:bg-[#133028]"
                    >
                      <Save className="h-4 w-4" strokeWidth={1.4} />
                      <span>{savingSite ? t.admin.saving : t.admin.save}</span>
                    </button>
                  </div>
                )}

                {/* TAB 3: MEDIA MANAGER */}
                {activeTab === 'media' && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap gap-2">
                      {(['hero', 'portrait', 'story', 'venue', 'gallery']).map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setMediaSection(sec)}
                          className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] ${
                            mediaSection === sec
                              ? 'border-[#0D231D] bg-[#0D231D] text-[#FAF7F2]'
                              : 'border-[#132E27]/15 bg-[#FFFFFF] text-[#4E625B]'
                          }`}
                        >
                          {sec} ({allMedia.filter((m) => m.section === sec).length})
                        </button>
                      ))}
                    </div>

                    {/* Add by File or URL */}
                    <div className="grid grid-cols-1 gap-4 border border-[#132E27]/12 bg-[#FFFFFF] p-4 lg:grid-cols-12">
                      <div className="lg:col-span-4">
                        <label className="flex h-full cursor-pointer items-center justify-center gap-2 border border-dashed border-[#C29D59] bg-[#FAF7F2] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#132E27] hover:bg-[#F1ECE2]">
                          <Upload className="h-4 w-4 text-[#C29D59]" strokeWidth={1.4} />
                          <span>{uploadingMedia ? '...' : 'Fayl yuklash (siqiladi)'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingMedia}
                            onChange={handleMediaFileUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <form onSubmit={handleAddMediaUrl} className="flex flex-col gap-2 sm:flex-row lg:col-span-8">
                        <input
                          type="url"
                          value={newUrl}
                          onChange={(e) => setNewUrl(e.target.value)}
                          placeholder="Yoki rasm URL havolasi (https://...)"
                          className="flex-1 border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={newCaption}
                          onChange={(e) => setNewCaption(e.target.value)}
                          placeholder="Izoh (ixtiyoriy)"
                          className="sm:w-44 border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                        <button
                          type="submit"
                          disabled={uploadingMedia || !newUrl.trim()}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#0D231D] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF7F2] disabled:opacity-50"
                        >
                          <Plus className="h-4 w-4" strokeWidth={1.4} />
                          <span>Qo‘shish</span>
                        </button>
                      </form>
                    </div>

                    {/* Media List */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {sectionMedia.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex flex-col border border-[#132E27]/12 bg-[#FFFFFF]"
                        >
                          <div className="aspect-[16/10] w-full overflow-hidden">
                            <SmartImage src={item.image_url} alt={item.caption} className="h-full w-full" />
                          </div>
                          <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                            <input
                              type="text"
                              defaultValue={item.caption || ''}
                              onBlur={(e) => {
                                if (e.target.value !== (item.caption || '')) {
                                  handleUpdateMediaCaption(item, e.target.value);
                                }
                              }}
                              placeholder="Izoh..."
                              className="w-full border border-[#132E27]/12 px-2.5 py-1.5 text-xs"
                            />
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMoveMedia(idx, -1)}
                                  className="border border-[#132E27]/15 p-1.5 text-[#132E27] disabled:opacity-30"
                                  title="Move up"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.4} />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === sectionMedia.length - 1}
                                  onClick={() => handleMoveMedia(idx, 1)}
                                  className="border border-[#132E27]/15 p-1.5 text-[#132E27] disabled:opacity-30"
                                  title="Move down"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.4} />
                                </button>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleToggleMedia(item)}
                                  className={`border p-1.5 ${
                                    item.is_approved
                                      ? 'border-[#2E7D5B]/40 text-[#2E7D5B]'
                                      : 'border-[#8A7752]/40 text-[#8A7752]'
                                  }`}
                                  title={item.is_approved ? t.admin.hide : t.admin.approve}
                                >
                                  {item.is_approved ? (
                                    <Eye className="h-3.5 w-3.5" strokeWidth={1.4} />
                                  ) : (
                                    <EyeOff className="h-3.5 w-3.5" strokeWidth={1.4} />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMedia(item.id)}
                                  className="border border-[#9E4F4F]/35 p-1.5 text-[#9E4F4F] hover:bg-[#9E4F4F] hover:text-[#FAF7F2]"
                                  title={t.admin.delete}
                                >
                                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.4} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 4: SCHEDULE & VENUE */}
                {activeTab === 'schedule' && (
                  <div className="space-y-6">
                    <div className="border border-[#132E27]/12 bg-[#FFFFFF] p-5 space-y-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C29D59]">
                        To‘yxona va Manzil
                      </p>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <input
                          type="text"
                          value={draftSite.venue.name}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              venue: { ...s.venue, name: e.target.value },
                            }))
                          }
                          placeholder="To‘yxona nomi"
                          className="border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                        <input
                          type="url"
                          value={draftSite.venue.googleMapsUrl}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              venue: { ...s.venue, googleMapsUrl: e.target.value },
                            }))
                          }
                          placeholder="Google Maps URL"
                          className="border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                        <input
                          type="url"
                          value={draftSite.venue.yandexMapsUrl}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              venue: { ...s.venue, yandexMapsUrl: e.target.value },
                            }))
                          }
                          placeholder="Yandex Maps URL"
                          className="border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {(['uz', 'ru', 'en']).map((code) => (
                          <input
                            key={code}
                            type="text"
                            value={draftSite.venue.address[code] || ''}
                            onChange={(e) =>
                              setDraftSite((s) => ({
                                ...s,
                                venue: {
                                  ...s.venue,
                                  address: { ...s.venue.address, [code]: e.target.value },
                                },
                              }))
                            }
                            placeholder={`Manzil (${code.toUpperCase()})`}
                            className="border border-[#132E27]/15 px-3 py-2 text-sm"
                          />
                        ))}
                      </div>
                    </div>

                    {/* Schedule Stages */}
                    <div className="space-y-3">
                      {draftSite.schedule.map((stage, idx) => (
                        <div
                          key={stage.id || idx}
                          className="border border-[#132E27]/12 bg-[#FFFFFF] p-4 space-y-3"
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="text"
                              value={stage.time}
                              onChange={(e) => {
                                const next = [...draftSite.schedule];
                                next[idx] = { ...next[idx], time: e.target.value };
                                setDraftSite((s) => ({ ...s, schedule: next }));
                              }}
                              className="w-24 border border-[#132E27]/15 px-3 py-1.5 text-sm font-semibold"
                            />
                            <span className="text-xs uppercase tracking-[0.2em] text-[#C29D59]">
                              Bosqich 0{idx + 1}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {(['uz', 'ru', 'en']).map((code) => (
                              <div key={code} className="space-y-1.5">
                                <input
                                  type="text"
                                  value={stage.title[code] || ''}
                                  onChange={(e) => {
                                    const next = [...draftSite.schedule];
                                    next[idx] = {
                                      ...next[idx],
                                      title: { ...next[idx].title, [code]: e.target.value },
                                    };
                                    setDraftSite((s) => ({ ...s, schedule: next }));
                                  }}
                                  placeholder={`Sarlavha (${code.toUpperCase()})`}
                                  className="w-full border border-[#132E27]/15 px-2.5 py-1.5 text-xs font-medium"
                                />
                                <input
                                  type="text"
                                  value={stage.description[code] || ''}
                                  onChange={(e) => {
                                    const next = [...draftSite.schedule];
                                    next[idx] = {
                                      ...next[idx],
                                      description: {
                                        ...next[idx].description,
                                        [code]: e.target.value,
                                      },
                                    };
                                    setDraftSite((s) => ({ ...s, schedule: next }));
                                  }}
                                  placeholder={`Tavsif (${code.toUpperCase()})`}
                                  className="w-full border border-[#132E27]/15 px-2.5 py-1.5 text-xs"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={savingSite}
                      onClick={() => saveSiteDraft()}
                      className="inline-flex items-center gap-2 bg-[#0D231D] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] hover:bg-[#133028]"
                    >
                      <Save className="h-4 w-4" strokeWidth={1.4} />
                      <span>{savingSite ? t.admin.saving : t.admin.save}</span>
                    </button>
                  </div>
                )}

                {/* TAB 5: RSVP LIST & STATS */}
                {activeTab === 'rsvp' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                      {[
                        { label: t.admin.rsvpStats.total, val: rsvpStats.total, color: 'text-[#132E27]' },
                        { label: t.admin.rsvpStats.yes, val: rsvpStats.yes, color: 'text-[#2E7D5B]' },
                        { label: t.admin.rsvpStats.guests, val: rsvpStats.guests, color: 'text-[#C29D59]' },
                        { label: t.admin.rsvpStats.no, val: rsvpStats.no, color: 'text-[#9E4F4F]' },
                        { label: t.admin.rsvpStats.maybe, val: rsvpStats.maybe, color: 'text-[#8A7752]' },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="border border-[#132E27]/12 bg-[#FFFFFF] p-4 text-center"
                        >
                          <p className={`font-serif text-3xl font-medium ${stat.color}`}>
                            {stat.val}
                          </p>
                          <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#4E625B]">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {(['all', 'yes', 'no', 'maybe']).map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setRsvpFilter(f)}
                            className={`border px-3 py-1.5 text-xs uppercase tracking-[0.14em] ${
                              rsvpFilter === f
                                ? 'border-[#0D231D] bg-[#0D231D] text-[#FAF7F2]'
                                : 'border-[#132E27]/15 bg-[#FFFFFF] text-[#4E625B]'
                            }`}
                          >
                            {f === 'all' ? t.admin.filterAll : f}
                          </button>
                        ))}
                        <input
                          type="text"
                          value={rsvpSearch}
                          onChange={(e) => setRsvpSearch(e.target.value)}
                          placeholder={t.admin.searchPlaceholder}
                          className="border border-[#132E27]/15 bg-[#FFFFFF] px-3 py-1.5 text-xs"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={exportRsvpCsv}
                        className="inline-flex items-center gap-2 border border-[#C29D59] bg-[#C29D59] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0D231D] hover:bg-[#D4B16E]"
                      >
                        <Download className="h-3.5 w-3.5" strokeWidth={1.4} />
                        <span>{t.admin.exportCsv}</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto border border-[#132E27]/12 bg-[#FFFFFF]">
                      {filteredRsvps.length === 0 ? (
                        <p className="p-8 text-center text-sm text-[#4E625B]">{t.admin.noData}</p>
                      ) : (
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-[#132E27]/10 bg-[#F1ECE2] text-[10px] uppercase tracking-[0.18em] text-[#4E625B]">
                            <tr>
                              <th className="px-4 py-3">Mehmon</th>
                              <th className="px-4 py-3">Holat</th>
                              <th className="px-4 py-3">Soni</th>
                              <th className="px-4 py-3">Izoh</th>
                              <th className="px-4 py-3 text-right">Amal</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#132E27]/8">
                            {filteredRsvps.map((r) => (
                              <tr key={r.id}>
                                <td className="px-4 py-3 font-medium">{r.guest_name}</td>
                                <td className="px-4 py-3">
                                  <span
                                    className="inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FAF7F2]"
                                    style={{
                                      backgroundColor:
                                        r.status === 'yes'
                                          ? '#2E7D5B'
                                          : r.status === 'no'
                                          ? '#9E4F4F'
                                          : '#8A7752',
                                    }}
                                  >
                                    {r.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3">{r.guests_count}</td>
                                <td className="px-4 py-3 text-xs text-[#4E625B]">{r.note || '—'}</td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await db.adminDeleteRsvp(verifiedPin, r.id);
                                      loadAdminData(verifiedPin);
                                    }}
                                    className="text-[#9E4F4F] hover:opacity-75"
                                    title={t.admin.delete}
                                  >
                                    <Trash2 className="h-4 w-4" strokeWidth={1.4} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 6: WISHES MODERATION */}
                {activeTab === 'wishes' && (
                  <div className="space-y-5">
                    <label className="flex cursor-pointer items-center justify-between border border-[#132E27]/12 bg-[#FFFFFF] p-4">
                      <span className="text-sm font-medium text-[#132E27]">
                        {t.admin.wishModLabel}
                      </span>
                      <input
                        type="checkbox"
                        checked={Boolean(draftSite.settings.wishModeration)}
                        onChange={(e) => {
                          const updated = {
                            ...draftSite,
                            settings: { ...draftSite.settings, wishModeration: e.target.checked },
                          };
                          setDraftSite(updated);
                          saveSiteDraft(updated);
                        }}
                        className="h-4 w-4 accent-[#0D231D]"
                      />
                    </label>

                    <div className="space-y-3">
                      {allWishes.length === 0 ? (
                        <p className="border border-[#132E27]/10 bg-[#FFFFFF] p-8 text-center text-sm text-[#4E625B]">
                          {t.admin.noData}
                        </p>
                      ) : (
                        allWishes.map((w) => (
                          <div
                            key={w.id}
                            className="flex flex-col justify-between gap-4 border border-[#132E27]/12 bg-[#FFFFFF] p-4 sm:flex-row sm:items-center"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2.5">
                                <span className="font-serif text-lg font-medium text-[#132E27]">
                                  {w.author_name}
                                </span>
                                <span
                                  className={`px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#FAF7F2] ${
                                    w.is_approved ? 'bg-[#2E7D5B]' : 'bg-[#8A7752]'
                                  }`}
                                >
                                  {w.is_approved ? t.admin.approved : t.admin.pending}
                                </span>
                              </div>
                              <p className="mt-1.5 text-sm text-[#4E625B]">{w.message}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  await db.adminToggleWish(verifiedPin, w.id, !w.is_approved);
                                  await Promise.all([loadAdminData(verifiedPin), refreshWishes()]);
                                }}
                                className="border border-[#132E27]/20 px-3 py-1.5 text-xs hover:border-[#C29D59]"
                              >
                                {w.is_approved ? t.admin.hide : t.admin.approve}
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await db.adminDeleteWish(verifiedPin, w.id);
                                  await Promise.all([loadAdminData(verifiedPin), refreshWishes()]);
                                }}
                                className="border border-[#9E4F4F]/35 p-1.5 text-[#9E4F4F] hover:bg-[#9E4F4F] hover:text-[#FAF7F2]"
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.4} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 7: LINKS & SETTINGS */}
                {activeTab === 'settings' && (
                  <div className="space-y-6">
                    {/* Personal Link Builder */}
                    <div className="border border-[#132E27]/12 bg-[#FFFFFF] p-5 space-y-4">
                      <h4 className="font-serif text-2xl text-[#132E27]">
                        {t.admin.linkBuilderTitle}
                      </h4>
                      <input
                        type="text"
                        value={linkGuestName}
                        onChange={(e) => setLinkGuestName(e.target.value)}
                        placeholder={t.admin.guestNameInput}
                        maxLength={40}
                        className="w-full border border-[#132E27]/15 px-3.5 py-2.5 text-sm"
                      />
                      <div className="flex flex-col gap-2 bg-[#FAF7F2] p-3 text-xs text-[#4E625B] sm:flex-row sm:items-center sm:justify-between">
                        <code className="break-all">{generatedLink}</code>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={copyPersonalLink}
                            className="inline-flex items-center gap-1.5 bg-[#0D231D] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF7F2]"
                          >
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.4} />
                            <span>{t.admin.copyLink}</span>
                          </button>
                          <a
                            href={telegramShareUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 border border-[#C29D59] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#132E27]"
                          >
                            <Send className="h-3.5 w-3.5 text-[#C29D59]" strokeWidth={1.4} />
                            <span>{t.admin.shareTelegram}</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Feature Toggles & Audio */}
                    <div className="border border-[#132E27]/12 bg-[#FFFFFF] p-5 space-y-4">
                      <label className="flex cursor-pointer items-center justify-between">
                        <span className="text-sm text-[#132E27]">{t.admin.guestUploadLabel}</span>
                        <input
                          type="checkbox"
                          checked={draftSite.settings.guestUpload !== false}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              settings: { ...s.settings, guestUpload: e.target.checked },
                            }))
                          }
                          className="h-4 w-4 accent-[#0D231D]"
                        />
                      </label>

                      <label className="flex cursor-pointer items-center justify-between border-t border-[#132E27]/8 pt-4">
                        <span className="text-sm text-[#132E27]">{t.admin.autoplayMusicLabel}</span>
                        <input
                          type="checkbox"
                          checked={Boolean(draftSite.settings.autoplayMusic)}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              settings: { ...s.settings, autoplayMusic: e.target.checked },
                            }))
                          }
                          className="h-4 w-4 accent-[#0D231D]"
                        />
                      </label>

                      <div className="border-t border-[#132E27]/8 pt-4">
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E625B]">
                          {t.admin.customAudioLabel}
                        </label>
                        <input
                          type="url"
                          value={draftSite.settings.customAudioUrl || ''}
                          onChange={(e) =>
                            setDraftSite((s) => ({
                              ...s,
                              settings: { ...s.settings, customAudioUrl: e.target.value },
                            }))
                          }
                          placeholder="https://example.com/wedding-melody.mp3"
                          className="mt-1.5 w-full border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={savingSite}
                        onClick={() => saveSiteDraft()}
                        className="inline-flex items-center gap-2 bg-[#0D231D] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2]"
                      >
                        <Save className="h-4 w-4" strokeWidth={1.4} />
                        <span>{savingSite ? t.admin.saving : t.admin.save}</span>
                      </button>
                    </div>

                    {/* Change PIN */}
                    <form
                      onSubmit={handleChangePin}
                      className="border border-[#132E27]/12 bg-[#FFFFFF] p-5 space-y-3"
                    >
                      <h4 className="font-serif text-xl text-[#132E27]">
                        {t.admin.changePinTitle}
                      </h4>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          type="password"
                          value={oldPin}
                          onChange={(e) => setOldPin(e.target.value)}
                          placeholder={t.admin.oldPin}
                          className="border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                        <input
                          type="password"
                          value={newPin}
                          onChange={(e) => setNewPin(e.target.value)}
                          placeholder={t.admin.newPin}
                          className="border border-[#132E27]/15 px-3 py-2 text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={changingPin || !oldPin || newPin.length < 4}
                        className="bg-[#0D231D] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] disabled:opacity-50"
                      >
                        {t.admin.changePinBtn}
                      </button>
                    </form>

                    {/* Reset to Defaults */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#9E4F4F]/30 bg-[#FFFFFF] p-5">
                      <div>
                        <p className="text-sm font-medium text-[#132E27]">{t.admin.resetTitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmModal({
                            title: t.admin.resetConfirmTitle,
                            desc: t.admin.resetConfirmDesc,
                            onConfirm: async () => {
                              const fresh = structuredClone(defaultSiteData);
                              setDraftSite(fresh);
                              await saveSiteDraft(fresh);
                              setConfirmModal(null);
                            },
                          })
                        }
                        className="inline-flex items-center gap-2 border border-[#9E4F4F] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9E4F4F] hover:bg-[#9E4F4F] hover:text-[#FAF7F2]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.4} />
                        <span>{t.admin.resetBtn}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Custom Confirmation Modal (no window.confirm) */}
          <AnimatePresence>
            {confirmModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[9600] flex items-center justify-center bg-[#0D231D]/70 p-4 backdrop-blur-sm"
              >
                <div className="w-full max-w-sm border border-[#C29D59]/45 bg-[#FAF7F2] p-6 text-[#132E27] shadow-2xl">
                  <h4 className="font-serif text-2xl">{confirmModal.title}</h4>
                  <p className="mt-2 text-sm text-[#4E625B]">{confirmModal.desc}</p>
                  <div className="mt-6 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setConfirmModal(null)}
                      className="border border-[#132E27]/20 px-4 py-2 text-xs uppercase tracking-[0.14em]"
                    >
                      {t.admin.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={confirmModal.onConfirm}
                      className="bg-[#9E4F4F] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF7F2]"
                    >
                      {t.admin.confirm}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
