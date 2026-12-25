import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  X,
  HelpCircle,
  Minus,
  Plus,
  Lock,
  ArrowUp,
  Loader2,
  RotateCcw,
  CalendarPlus,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { db } from '../lib/db';
import { launchChampagneConfetti } from '../utils/confetti';
import { downloadWeddingIcs } from '../utils/calendar';

export default function FooterRsvp() {
  const {
    lang,
    setLang,
    t,
    localized,
    siteData,
    guestNameParam,
    setAdminOpen,
    showToast,
  } = useWedding();

  const [guestName, setGuestName] = useState(guestNameParam || '');
  const [status, setStatus] = useState('yes');
  const [guestsCount, setGuestsCount] = useState(1);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    if (guestNameParam && !guestName) {
      setGuestName(guestNameParam);
    }
  }, [guestNameParam, guestName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (guestName.trim().length < 2) {
      showToast(t.rsvp.validationName, 'error');
      return;
    }
    if (!['yes', 'no', 'maybe'].includes(status)) {
      showToast(t.rsvp.validationStatus, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await db.submitRsvp({
        guestName,
        status,
        guestsCount,
        note,
      });
      setSubmittedData({
        guestName: guestName.trim(),
        status,
        guestsCount: status === 'yes' ? guestsCount : 1,
        note: saved.note || note,
      });
      launchChampagneConfetti();
      showToast(t.rsvp.savedToast, 'success');
    } catch {
      showToast('RSVP saqlashda xatolik yuz berdi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const eventDate = new Date(siteData?.couple?.eventDate || '2027-05-22T17:30:00+05:00');
  const pad = (n) => String(n).padStart(2, '0');
  const footerDate = Number.isNaN(eventDate.getTime())
    ? '22.05.2027'
    : `${pad(eventDate.getDate())}.${pad(eventDate.getMonth() + 1)}.${eventDate.getFullYear()}`;
  const footerYear = Number.isNaN(eventDate.getTime()) ? 2027 : eventDate.getFullYear();

  const coupleNames = `${siteData?.couple?.groom || 'Amirbek'} & ${siteData?.couple?.bride || 'Nilufar'}`;
  const monogram = siteData?.couple?.monogram || 'A & N';

  const statusOptions = [
    {
      value: 'yes',
      label: t.rsvp.options.yes,
      icon: Check,
      activeBg: 'bg-[#2E7D5B]/28 border-[#2E7D5B] text-[#FAF7F2] shadow-lg',
      iconColor: 'text-[#76E0B1]',
    },
    {
      value: 'no',
      label: t.rsvp.options.no,
      icon: X,
      activeBg: 'bg-[#9E4F4F]/28 border-[#9E4F4F] text-[#FAF7F2] shadow-lg',
      iconColor: 'text-[#E8A0A0]',
    },
    {
      value: 'maybe',
      label: t.rsvp.options.maybe,
      icon: HelpCircle,
      activeBg: 'bg-[#8A7752]/28 border-[#8A7752] text-[#FAF7F2] shadow-lg',
      iconColor: 'text-[#EBD196]',
    },
  ];

  return (
    <footer
      data-cursor-theme="dark"
      className="emerald-ambient relative text-[#FAF7F2]"
    >
      {/* Top Integrated RSVP Section */}
      <section id="rsvp" className="mx-auto max-w-5xl px-5 pb-20 pt-24 sm:px-8 sm:pt-32">
        <div className="text-center">
          <span className="inline-flex items-center gap-3 rounded-full border border-[#C29D59]/40 bg-[#133028]/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E3C685]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C29D59]" />
            {t.rsvp.eyebrow}
          </span>
          <h2 className="mt-5 font-serif text-4xl font-normal text-[#FAF7F2] sm:text-5xl lg:text-6xl">
            {t.rsvp.title}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#FAF7F2]/72 sm:text-base">
            {t.rsvp.subtitle}
          </p>
        </div>

        <div className="luxury-card-dark mt-12 rounded-3xl p-6 sm:p-10 lg:p-12">
          {submittedData ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-6 text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C29D59] bg-[#C29D59]/15 text-[#E3C685] shadow-[0_0_30px_rgba(194,157,89,0.28)]">
                <Check className="h-7 w-7" strokeWidth={1.4} />
              </div>

              <h3 className="mt-6 font-serif text-3xl text-[#FAF7F2] sm:text-4xl">
                {t.rsvp.thankYouTitle.replace('{name}', submittedData.guestName)}
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#FAF7F2]/75 sm:text-base">
                {submittedData.status === 'yes'
                  ? t.rsvp.thankYouYes
                  : submittedData.status === 'no'
                  ? t.rsvp.thankYouNo
                  : t.rsvp.thankYouMaybe}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {submittedData.status === 'yes' && (
                  <button
                    type="button"
                    onClick={() => {
                      downloadWeddingIcs({
                        title: `${coupleNames} — ${t.brand}`,
                        description: localized(siteData?.invitation?.body),
                        location: `${siteData?.venue?.name || 'Grand Zarafshon Saroyi'}, ${localized(
                          siteData?.venue?.address
                        )}`,
                        startDateIso: siteData?.couple?.eventDate || '2027-05-22T17:30:00+05:00',
                      });
                      showToast(t.schedule.calendarDownloaded, 'success');
                    }}
                    className="btn-gold btn-shimmer inline-flex items-center gap-2 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0D231D]"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.4} />
                    <span>{t.schedule.addToCalendar}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSubmittedData(null)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C29D59]/50 px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E3C685] transition-colors hover:border-[#C29D59] hover:bg-[#C29D59] hover:text-[#0D231D]"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.4} />
                  <span>{t.rsvp.changeResponse}</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* 1. Full Name */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E3C685]">
                  {t.rsvp.nameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={t.rsvp.namePlaceholder}
                  maxLength={80}
                  className="mt-2.5 w-full rounded-xl border border-[#FAF7F2]/20 bg-[#0D231D]/75 px-4 py-3.5 text-base text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#C29D59] focus:outline-none"
                />
              </div>

              {/* 2. 3 Large Response Card-Buttons */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E3C685]">
                  {t.rsvp.statusLabel} *
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  {statusOptions.map((opt) => {
                    const Icon = opt.icon;
                    const active = status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setStatus(opt.value)}
                        className={`flex flex-col items-start justify-between gap-4 rounded-2xl border p-5 text-left transition-all ${
                          active
                            ? opt.activeBg
                            : 'border-[#FAF7F2]/15 bg-[#0D231D]/50 text-[#FAF7F2]/80 hover:border-[#C29D59]/50'
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 ${active ? opt.iconColor : 'text-[#FAF7F2]/45'}`}
                          strokeWidth={1.4}
                        />
                        <span className="font-serif text-xl leading-snug">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Conditional Guests Count + Note */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
                {status === 'yes' && (
                  <div className="sm:col-span-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E3C685]">
                      {t.rsvp.guestsLabel}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between rounded-xl border border-[#FAF7F2]/20 bg-[#0D231D]/75 px-3 py-2">
                      <button
                        type="button"
                        onClick={() => setGuestsCount((c) => Math.max(1, c - 1))}
                        aria-label="Decrease guests"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FAF7F2]/20 text-[#FAF7F2] transition-colors hover:border-[#C29D59] hover:text-[#E3C685]"
                      >
                        <Minus className="h-4 w-4" strokeWidth={1.4} />
                      </button>
                      <span className="font-serif text-3xl text-[#FAF7F2]">{guestsCount}</span>
                      <button
                        type="button"
                        onClick={() => setGuestsCount((c) => Math.min(10, c + 1))}
                        aria-label="Increase guests"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FAF7F2]/20 text-[#FAF7F2] transition-colors hover:border-[#C29D59] hover:text-[#E3C685]"
                      >
                        <Plus className="h-4 w-4" strokeWidth={1.4} />
                      </button>
                    </div>
                  </div>
                )}

                <div className={status === 'yes' ? 'sm:col-span-7' : 'sm:col-span-12'}>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E3C685]">
                    {status === 'yes' ? t.rsvp.noteLabelYes : t.rsvp.noteLabelOther}
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.rsvp.notePlaceholder}
                    maxLength={200}
                    className="mt-2.5 w-full rounded-xl border border-[#FAF7F2]/20 bg-[#0D231D]/75 px-4 py-3.5 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#C29D59] focus:outline-none"
                  />
                </div>
              </div>

              {/* 4. Submit CTA */}
              <button
                type="submit"
                disabled={submitting}
                className="btn-gold btn-shimmer flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-semibold uppercase tracking-[0.26em] text-[#0D231D] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.4} />}
                <span>{submitting ? t.rsvp.submitting : t.rsvp.submit}</span>
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Monogram Crest & Bottom Bar */}
      <div className="border-t border-[#FAF7F2]/12">
        <div className="mx-auto flex max-w-7xl flex-col items-center px-5 py-14 text-center sm:px-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#C29D59]/55 bg-[#133028]/70 shadow-[0_0_40px_rgba(194,157,89,0.2)]">
            <span className="font-serif text-3xl italic tracking-wider text-[#E3C685]">
              {monogram}
            </span>
          </div>
          <p className="mt-5 font-serif text-2xl text-[#FAF7F2]">{coupleNames}</p>
          <p className="mt-1.5 text-xs uppercase tracking-[0.32em] text-[#C29D59]">
            {footerDate}
          </p>
        </div>

        {/* Bottom 3-Column Row (ONLY place where Admin link exists) */}
        <div className="border-t border-[#FAF7F2]/10">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-4 px-5 pb-20 pt-6 text-xs text-[#FAF7F2]/55 sm:grid-cols-3 sm:py-6 sm:pl-8 sm:pr-24">
            <p className="text-center sm:text-left">
              © {footerYear} {coupleNames}
            </p>

            <div className="flex items-center justify-center gap-4 uppercase tracking-[0.2em]">
              <div className="flex items-center gap-2">
                {(['uz', 'ru', 'en']).map((code, idx) => (
                  <React.Fragment key={code}>
                    <button
                      type="button"
                      onClick={() => setLang(code)}
                      className={`transition-colors ${
                        lang === code
                          ? 'font-semibold text-[#E3C685]'
                          : 'text-[#FAF7F2]/50 hover:text-[#FAF7F2]'
                      }`}
                    >
                      {code}
                    </button>
                    {idx < 2 && <span className="text-[#FAF7F2]/25">·</span>}
                  </React.Fragment>
                ))}
              </div>
              <span className="text-[#FAF7F2]/20">|</span>
              <a
                href="#hero"
                className="inline-flex items-center gap-1 text-[#FAF7F2]/65 transition-colors hover:text-[#E3C685]"
              >
                <span>{t.rsvp.backToTop}</span>
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.4} />
              </a>
            </div>

            <div className="flex justify-center sm:justify-end">
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] tracking-[0.16em] text-[#FAF7F2]/40 transition-colors hover:bg-[#FAF7F2]/10 hover:text-[#FAF7F2]/90"
              >
                <Lock className="h-3 w-3" strokeWidth={1.4} />
                <span>{t.rsvp.adminLink}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
