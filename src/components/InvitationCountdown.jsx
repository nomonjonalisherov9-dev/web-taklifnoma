import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { CalendarPlus, Share2 } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { downloadWeddingIcs } from '../utils/calendar';
import SmartImage from './SmartImage';

function OliveSprigSvg() {
  return (
    <svg
      viewBox="0 0 180 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-8 w-44 text-[#C29D59]"
      aria-hidden="true"
    >
      <path
        d="M8 22C42 20 82 14 172 16"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path d="M46 19C40 12 32 9 24 10C30 16 38 19 46 19Z" stroke="currentColor" strokeWidth="1" />
      <path d="M72 17C68 25 60 29 52 29C58 22 65 18 72 17Z" stroke="currentColor" strokeWidth="1" />
      <path d="M104 16C98 8 89 5 80 6C87 13 95 16 104 16Z" stroke="currentColor" strokeWidth="1" />
      <path d="M128 16C124 24 116 28 107 28C113 21 120 17 128 16Z" stroke="currentColor" strokeWidth="1" />
      <path d="M154 16C149 9 142 7 134 8C140 13 147 16 154 16Z" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function getTimeLeft(targetIso) {
  const target = new Date(targetIso).getTime();
  if (Number.isNaN(target)) return { expired: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  const diff = target - Date.now();
  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    expired: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function InvitationCountdown() {
  const { t, localized, siteData, mediaBySection, showToast } = useWedding();
  const eventIso = siteData?.couple?.eventDate || '2027-05-22T17:30:00+05:00';
  const [countdown, setCountdown] = useState(() => getTimeLeft(eventIso));

  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], [-22, 22]);

  useEffect(() => {
    setCountdown(getTimeLeft(eventIso));
    const timer = window.setInterval(() => {
      setCountdown(getTimeLeft(eventIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [eventIso]);

  const handleSaveCalendar = () => {
    downloadWeddingIcs({
      title: `${siteData?.couple?.groom || 'Amirbek'} & ${siteData?.couple?.bride || 'Nilufar'} — ${t.brand}`,
      description: localized(siteData?.invitation?.body),
      location: `${siteData?.venue?.name || 'Grand Zarafshon Saroyi'}, ${localized(siteData?.venue?.address)}`,
      startDateIso: eventIso,
    });
    showToast(t.schedule.calendarDownloaded, 'success');
  };

  const handleShareInvite = async () => {
    const shareUrl = window.location.href;
    const shareTitle = `${siteData?.couple?.groom || 'Amirbek'} & ${siteData?.couple?.bride || 'Nilufar'} — ${t.brand}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(t.admin.copied, 'success');
    } catch {
      showToast(shareUrl, 'info');
    }
  };

  const calendar = useMemo(() => {
    const d = new Date(eventIso);
    const valid = !Number.isNaN(d.getTime()) ? d : new Date('2027-05-22T17:30:00+05:00');
    const year = valid.getFullYear();
    const month = valid.getMonth();
    const weddingDay = valid.getDate();
    const firstDayJs = new Date(year, month, 1).getDay();
    const startOffset = (firstDayJs + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) cells.push(day);

    return {
      year,
      monthName: t.invitation.months[month] || '',
      weddingDay,
      cells,
    };
  }, [eventIso, t.invitation.months]);

  const portrait = mediaBySection.portrait?.[0];

  const timeBlocks = [
    { value: countdown.days, label: t.invitation.units.days },
    { value: countdown.hours, label: t.invitation.units.hours },
    { value: countdown.minutes, label: t.invitation.units.minutes },
    { value: countdown.seconds, label: t.invitation.units.seconds },
  ];

  return (
    <section
      id="invitation"
      ref={sectionRef}
      className="ivory-ambient relative py-24 text-[#132E27] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* 2-Column Couture Editorial Spread */}
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left: Invitation Letter */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-6 lg:pr-6"
          >
            <span className="inline-flex items-center gap-3 rounded-full border border-[#C29D59]/35 bg-[#FFFFFF] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C29D59] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C29D59]" />
              {t.invitation.eyebrow}
            </span>

            <h2 className="mt-6 font-serif text-4xl font-normal leading-[1.1] text-[#132E27] sm:text-5xl lg:text-[3.6rem]">
              {localized(siteData?.invitation?.heading)}
            </h2>

            <div className="my-7">
              <OliveSprigSvg />
            </div>

            <p className="text-base leading-[1.95] text-[#4E625B] sm:text-[17px]">
              {localized(siteData?.invitation?.body)}
            </p>

            <p className="mt-7 font-serif text-xl italic text-[#132E27] sm:text-2xl">
              {localized(siteData?.invitation?.families)}
            </p>

            <blockquote className="mt-9 rounded-2xl border border-[#C29D59]/25 bg-[#FFFFFF]/85 p-6 font-serif text-lg italic leading-relaxed text-[#4E625B] shadow-sm sm:text-xl">
              {localized(siteData?.invitation?.quote)}
            </blockquote>
          </motion.div>

          {/* Right: Signature Arched Portrait + Floating Mini-Calendar */}
          <div className="relative lg:col-span-6">
            <motion.div style={{ y: portraitY }} className="relative mx-auto max-w-md lg:ml-auto lg:mr-4">
              {/* Decorative Offset Gold Arch Outline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -right-3 inset-0 rounded-t-[240px] rounded-b-3xl border border-[#C29D59]/45"
              />

              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[240px] rounded-b-3xl border-2 border-[#FFFFFF] bg-[#F1ECE2] shadow-[0_28px_70px_-20px_rgba(13,35,29,0.24)]">
                <SmartImage
                  src={portrait?.image_url}
                  alt={portrait?.caption || 'Amirbek & Nilufar'}
                  className="h-full w-full"
                />
              </div>

              {/* Dynamic Mini-Calendar Card overlapping bottom-left corner */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.15 }}
                className="luxury-card relative -mt-12 ml-auto mr-3 w-[256px] rounded-2xl p-5 backdrop-blur-md sm:absolute sm:-bottom-8 sm:-left-10 sm:mt-0 sm:mr-0 sm:w-[276px]"
              >
                <div className="flex items-baseline justify-between border-b border-[#C29D59]/20 pb-2.5">
                  <span className="font-serif text-xl font-medium text-[#132E27]">
                    {calendar.monthName}
                  </span>
                  <span className="rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.2em] text-[#C29D59]">
                    {calendar.year}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-7 gap-1 text-center">
                  {t.invitation.weekdays.map((wd) => (
                    <span
                      key={wd}
                      className="text-[10px] font-semibold uppercase tracking-wider text-[#4E625B]/75"
                    >
                      {wd}
                    </span>
                  ))}
                  {calendar.cells.map((day, idx) => {
                    const isWedding = day === calendar.weddingDay;
                    return (
                      <span
                        key={idx}
                        className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs ${
                          day === null
                            ? ''
                            : isWedding
                            ? 'bg-gradient-to-br from-[#C29D59] to-[#DFC080] font-semibold text-[#0D231D] shadow-[0_4px_14px_rgba(194,157,89,0.55)]'
                            : 'text-[#132E27]/80'
                        }`}
                      >
                        {day || ''}
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Elevated Luxury Countdown Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8 }}
          className="luxury-card mt-24 rounded-3xl px-6 py-12 sm:mt-28 sm:px-12 sm:py-16"
        >
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.34em] text-[#C29D59]">
            {t.invitation.countdownLabel}
          </p>

          {countdown.expired ? (
            <p className="mt-5 text-center font-serif text-4xl italic text-[#C29D59] sm:text-5xl">
              {t.invitation.eventStarted}
            </p>
          ) : (
            <div className="mx-auto mt-8 grid max-w-4xl grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#C29D59]/25">
              {timeBlocks.map((item) => (
                <div key={item.label} className="flex flex-col items-center px-4">
                  <span className="font-serif text-5xl font-light tabular-nums leading-none text-[#132E27] sm:text-6xl lg:text-7xl">
                    {String(item.value).padStart(2, '0')}
                  </span>
                  <span className="mt-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C29D59]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Pill Quick Actions */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSaveCalendar}
              className="inline-flex items-center gap-2 rounded-full border border-[#C29D59]/40 bg-[#FAF7F2] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#132E27] transition-all hover:border-[#C29D59] hover:bg-[#0D231D] hover:text-[#FAF7F2]"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-[#C29D59]" strokeWidth={1.4} />
              <span>{t.schedule.addToCalendar}</span>
            </button>
            <button
              type="button"
              onClick={handleShareInvite}
              className="inline-flex items-center gap-2 rounded-full border border-[#C29D59]/40 bg-[#FAF7F2] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#132E27] transition-all hover:border-[#C29D59] hover:bg-[#0D231D] hover:text-[#FAF7F2]"
            >
              <Share2 className="h-3.5 w-3.5 text-[#C29D59]" strokeWidth={1.4} />
              <span>{t.admin.copyLink}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
