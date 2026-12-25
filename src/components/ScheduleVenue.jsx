import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, CalendarPlus, Navigation, Clock } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { DRESS_CODE_PALETTE } from '../data/defaultData';
import { downloadWeddingIcs } from '../utils/calendar';
import SmartImage from './SmartImage';

export default function ScheduleVenue() {
  const { lang, t, localized, siteData, mediaBySection, showToast } = useWedding();
  const [selectedColor, setSelectedColor] = useState(0);

  const scheduleItems = siteData?.schedule || [];
  const venuePhoto = mediaBySection.venue?.[0];

  const eventDate = new Date(siteData?.couple?.eventDate || '2027-05-22T17:30:00+05:00');
  const validDate = !Number.isNaN(eventDate.getTime())
    ? eventDate
    : new Date('2027-05-22T17:30:00+05:00');
  const pad = (n) => String(n).padStart(2, '0');
  const dayName = t.invitation.dayNames[validDate.getDay()] || '';
  const monthName = t.invitation.months[validDate.getMonth()] || '';
  const readableDate = `${validDate.getDate()} ${monthName} ${validDate.getFullYear()} · ${dayName} · ${pad(
    validDate.getHours()
  )}:${pad(validDate.getMinutes())}`;

  const handleDownloadIcs = () => {
    downloadWeddingIcs({
      title: `${siteData?.couple?.groom || 'Amirbek'} & ${siteData?.couple?.bride || 'Nilufar'} — ${t.brand}`,
      description: localized(siteData?.invitation?.body),
      location: `${siteData?.venue?.name || 'Grand Zarafshon Saroyi'}, ${localized(siteData?.venue?.address)}`,
      startDateIso: siteData?.couple?.eventDate || '2027-05-22T17:30:00+05:00',
    });
    showToast(t.schedule.calendarDownloaded, 'success');
  };

  return (
    <section
      id="schedule"
      data-cursor-theme="dark"
      className="emerald-ambient relative py-24 text-[#FAF7F2] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* PART A: 4-Stage Evening Program */}
        <div>
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-3 rounded-full border border-[#C29D59]/40 bg-[#133028]/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E3C685]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C29D59]" />
                {t.schedule.eyebrow}
              </span>
              <h2 className="mt-5 font-serif text-4xl font-normal text-[#FAF7F2] sm:text-5xl">
                {t.schedule.title}
              </h2>
            </div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#FAF7F2]/15 bg-[#133028]/70 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#FAF7F2]/80">
              <Clock className="h-4 w-4 text-[#C29D59]" strokeWidth={1.4} />
              {readableDate}
            </p>
          </div>

          {/* Luminous Glassmorphic Timeline Cards */}
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {scheduleItems.map((item, idx) => (
              <motion.div
                key={item.id || idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className="luxury-card-dark group relative rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#C29D59]/55"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-4xl font-light text-[#E3C685]">
                    {item.time}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C29D59]/35 bg-[#0D231D]/60 text-[11px] tracking-widest text-[#C29D59]">
                    0{idx + 1}
                  </span>
                </div>
                <div className="my-5 h-px w-full bg-gradient-to-r from-[#C29D59]/65 to-transparent" />
                <h3 className="font-serif text-2xl font-normal text-[#FAF7F2]">
                  {localized(item.title)}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#FAF7F2]/72">
                  {localized(item.description)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* PART B: Venue & Interactive Dress Code (Strictly Equal Height Columns) */}
        <div id="venue" className="mt-24 pt-4 sm:mt-28">
          <div className="mb-8">
            <span className="inline-flex items-center gap-3 rounded-full border border-[#C29D59]/40 bg-[#133028]/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E3C685]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C29D59]" />
              {t.schedule.venueEyebrow}
            </span>
          </div>

          <div className="luxury-card-dark grid grid-cols-1 items-stretch overflow-hidden rounded-3xl lg:grid-cols-12">
            {/* Left: Full-height Venue Image with zero empty space below */}
            <div className="relative h-full min-h-[400px] lg:col-span-6">
              <SmartImage
                src={venuePhoto?.image_url}
                alt={siteData?.venue?.name || 'Grand Zarafshon Saroyi'}
                className="h-full min-h-[400px] w-full"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D231D]/90 via-[#0D231D]/35 to-transparent p-7">
                <span className="inline-block rounded-full border border-[#C29D59]/45 bg-[#0D231D]/65 px-3.5 py-1 text-[10px] uppercase tracking-[0.24em] text-[#E3C685] backdrop-blur-sm">
                  {localized(siteData?.couple?.city) || 'Samarqand'}
                </span>
                <p className="mt-2 font-serif text-3xl text-[#FAF7F2]">
                  {siteData?.venue?.name}
                </p>
              </div>
            </div>

            {/* Right: Venue Info, Interactive Dress Code & Pill Action Buttons */}
            <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-6">
              <div>
                <h3 className="font-serif text-3xl font-normal text-[#FAF7F2] sm:text-4xl">
                  {siteData?.venue?.name}
                </h3>

                <div className="mt-7 space-y-5 border-y border-[#FAF7F2]/12 py-6">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C29D59]">
                      {t.schedule.dateLabel}
                    </p>
                    <p className="mt-1.5 text-base text-[#FAF7F2]/95">{readableDate}</p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C29D59]">
                      {t.schedule.addressLabel}
                    </p>
                    <p className="mt-1.5 flex items-start gap-2 text-base text-[#FAF7F2]/95">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C29D59]" strokeWidth={1.4} />
                      <span>{localized(siteData?.venue?.address)}</span>
                    </p>
                  </div>
                </div>

                {/* Interactive Dress Code Swatches */}
                <div className="mt-7">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C29D59]">
                      {t.schedule.dressCodeTitle}
                    </p>
                    <span className="rounded-full border border-[#C29D59]/35 bg-[#0D231D]/60 px-3.5 py-1 font-serif text-sm italic text-[#F3DDA8]">
                      {DRESS_CODE_PALETTE[selectedColor]?.names[lang] ||
                        DRESS_CODE_PALETTE[selectedColor]?.names.uz}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#FAF7F2]/68">
                    {t.schedule.dressCodeNote}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    {DRESS_CODE_PALETTE.map((swatch, idx) => {
                      const isActive = idx === selectedColor;
                      const label = swatch.names[lang] || swatch.names.uz;
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          onMouseEnter={() => setSelectedColor(idx)}
                          onFocus={() => setSelectedColor(idx)}
                          onClick={() => setSelectedColor(idx)}
                          aria-label={label}
                          title={label}
                          className={`relative flex h-12 w-12 items-center justify-center rounded-full border shadow-md transition-transform duration-200 ${
                            isActive
                              ? 'scale-110 ring-2 ring-[#E3C685] ring-offset-2 ring-offset-[#133028]'
                              : 'hover:scale-105'
                          }`}
                          style={{
                            backgroundColor: swatch.hex,
                            borderColor: swatch.border,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 3 Pill Action Buttons */}
              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <a
                  href={siteData?.venue?.googleMapsUrl || 'https://maps.google.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#FAF7F2]/25 bg-[#0D231D]/50 px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAF7F2] transition-all hover:border-[#C29D59] hover:text-[#E3C685]"
                >
                  <Navigation className="h-3.5 w-3.5" strokeWidth={1.4} />
                  <span>{t.schedule.googleMaps}</span>
                </a>

                <a
                  href={siteData?.venue?.yandexMapsUrl || 'https://yandex.uz/maps'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#FAF7F2]/25 bg-[#0D231D]/50 px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAF7F2] transition-all hover:border-[#C29D59] hover:text-[#E3C685]"
                >
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.4} />
                  <span>{t.schedule.yandexMaps}</span>
                </a>

                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="btn-gold btn-shimmer inline-flex items-center justify-center gap-2 rounded-full px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0D231D]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.4} />
                  <span>{t.schedule.addToCalendar}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
