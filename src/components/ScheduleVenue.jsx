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
      className="relative bg-[#0D231D] py-24 text-[#FAF7F2] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* PART A: 4-Stage Evening Program */}
        <div>
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#FAF7F2]/12 pb-8 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-3.5">
                <span className="h-px w-8 bg-[#C29D59]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C29D59]">
                  {t.schedule.eyebrow}
                </span>
              </div>
              <h2 className="mt-4 font-serif text-4xl font-normal text-[#FAF7F2] sm:text-5xl">
                {t.schedule.title}
              </h2>
            </div>
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#FAF7F2]/65">
              <Clock className="h-4 w-4 text-[#C29D59]" strokeWidth={1.4} />
              {readableDate}
            </p>
          </div>

          {/* Horizontal on Desktop, Vertical on Mobile */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#FAF7F2]/12">
            {scheduleItems.map((item, idx) => (
              <motion.div
                key={item.id || idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className="relative border border-[#FAF7F2]/12 bg-[#133028]/55 p-7 lg:border-0 lg:bg-transparent lg:px-7 lg:py-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-4xl font-light text-[#C29D59]">
                    {item.time}
                  </span>
                  <span className="text-[11px] tracking-[0.24em] text-[#FAF7F2]/40">
                    0{idx + 1}
                  </span>
                </div>
                <div className="my-5 h-px w-full bg-gradient-to-r from-[#C29D59]/60 to-transparent" />
                <h3 className="font-serif text-2xl font-normal text-[#FAF7F2]">
                  {localized(item.title)}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#FAF7F2]/70">
                  {localized(item.description)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* PART B: Venue & Interactive Dress Code (Strictly Equal Height Columns) */}
        <div id="venue" className="mt-24 pt-6 sm:mt-28">
          <div className="mb-10 flex items-center gap-3.5">
            <span className="h-px w-8 bg-[#C29D59]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C29D59]">
              {t.schedule.venueEyebrow}
            </span>
          </div>

          <div className="grid grid-cols-1 items-stretch border border-[#C29D59]/25 bg-[#133028] lg:grid-cols-12">
            {/* Left: Full-height Venue Image with zero empty space below */}
            <div className="relative h-full min-h-[400px] lg:col-span-6">
              <SmartImage
                src={venuePhoto?.image_url}
                alt={siteData?.venue?.name || 'Grand Zarafshon Saroyi'}
                className="h-full min-h-[400px] w-full"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D231D]/85 via-[#0D231D]/30 to-transparent p-6">
                <p className="font-serif text-2xl text-[#FAF7F2]">
                  {siteData?.venue?.name}
                </p>
              </div>
            </div>

            {/* Right: Venue Info, Interactive Dress Code & Action Buttons */}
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
                    <span className="font-serif text-base italic text-[#FAF7F2]">
                      {DRESS_CODE_PALETTE[selectedColor]?.names[lang] ||
                        DRESS_CODE_PALETTE[selectedColor]?.names.uz}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#FAF7F2]/65">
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
                          className={`group relative flex h-11 w-11 items-center justify-center rounded-full border transition-transform duration-200 ${
                            isActive
                              ? 'scale-110 ring-2 ring-[#C29D59] ring-offset-2 ring-offset-[#133028]'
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

              {/* 3 Action Buttons */}
              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <a
                  href={siteData?.venue?.googleMapsUrl || 'https://maps.google.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 border border-[#FAF7F2]/25 px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] transition-colors hover:border-[#C29D59] hover:text-[#D4B16E]"
                >
                  <Navigation className="h-3.5 w-3.5" strokeWidth={1.4} />
                  <span>{t.schedule.googleMaps}</span>
                </a>

                <a
                  href={siteData?.venue?.yandexMapsUrl || 'https://yandex.uz/maps'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 border border-[#FAF7F2]/25 px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] transition-colors hover:border-[#C29D59] hover:text-[#D4B16E]"
                >
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.4} />
                  <span>{t.schedule.yandexMaps}</span>
                </a>

                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex items-center justify-center gap-2 border border-[#C29D59] bg-[#C29D59] px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0D231D] transition-colors hover:bg-[#D4B16E]"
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
