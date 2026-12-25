import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2, Sparkles } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { db } from '../lib/db';

function formatRelativeTime(isoString, t) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return t.wishes.justNow;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return t.wishes.minAgo.replace('{n}', String(mins));
  const hours = Math.floor(mins / 60);
  if (hours < 24) return t.wishes.hourAgo.replace('{n}', String(hours));
  const days = Math.floor(hours / 24);
  return t.wishes.dayAgo.replace('{n}', String(days));
}

export default function WishesSection() {
  const { t, siteData, wishes, refreshWishes, showToast } = useWedding();
  const [authorName, setAuthorName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || cooldown > 0) return;

    if (authorName.trim().length < 2) {
      showToast(t.wishes.validationName, 'error');
      return;
    }
    if (message.trim().length < 3) {
      showToast(t.wishes.validationMsg, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const moderation = Boolean(siteData?.settings?.wishModeration);
      const res = await db.submitWish({ authorName, message }, moderation);
      setAuthorName('');
      setMessage('');
      setCooldown(5);
      await refreshWishes();
      showToast(
        res.moderated ? t.wishes.successModerated : t.wishes.successPublished,
        'success'
      );
    } catch {
      showToast('Tilak yuborishda xatolik yuz berdi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const quickTemplates = t.wishes.quickTemplates || [];
  const visibleWishes = wishes.slice(0, visibleCount);

  return (
    <section id="wishes" className="paper-grain relative bg-[#F1ECE2] py-24 text-[#132E27] sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left: Compact Wish Submission Form */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <span className="h-px w-8 bg-[#C29D59]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C29D59]">
                  {t.wishes.eyebrow}
                </span>
              </div>
              {wishes.length > 0 && t.wishes.countLabel && (
                <span className="border border-[#C29D59]/35 bg-[#FFFFFF]/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4E625B]">
                  {t.wishes.countLabel.replace('{n}', String(wishes.length))}
                </span>
              )}
            </div>

            <h2 className="mt-4 font-serif text-4xl font-normal text-[#132E27] sm:text-5xl">
              {t.wishes.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4E625B]">{t.wishes.subtitle}</p>

            <form
              onSubmit={handleSubmit}
              className="mt-7 space-y-4 border border-[#132E27]/10 bg-[#FFFFFF] p-6 shadow-sm"
            >
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4E625B]">
                  {t.wishes.nameLabel}
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder={t.wishes.namePlaceholder}
                  maxLength={60}
                  className="mt-1.5 w-full border border-[#132E27]/15 bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#132E27] placeholder:text-[#4E625B]/55 focus:border-[#C29D59] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4E625B]">
                    {t.wishes.messageLabel}
                  </label>
                  <span className="text-[10px] tabular-nums text-[#4E625B]/65">
                    {message.length} / 400
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.wishes.messagePlaceholder}
                  maxLength={400}
                  className="mt-1.5 w-full resize-none border border-[#132E27]/15 bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#132E27] placeholder:text-[#4E625B]/55 focus:border-[#C29D59] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>

              {/* Quick Blessing Starter Chips */}
              {quickTemplates.length > 0 && (
                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4E625B]/80">
                    <Sparkles className="h-3 w-3 text-[#C29D59]" strokeWidth={1.4} />
                    <span>{t.wishes.quickLabel}</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickTemplates.map((tpl, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setMessage(tpl)}
                        className="max-w-full truncate border border-[#132E27]/12 bg-[#FAF7F2] px-2.5 py-1 text-left text-[11px] text-[#4E625B] transition-colors hover:border-[#C29D59] hover:text-[#132E27]"
                      >
                        {tpl.slice(0, 34)}…
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || cooldown > 0}
                className="btn-shimmer flex w-full items-center justify-center gap-2 bg-[#0D231D] py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF7F2] transition-colors hover:bg-[#133028] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.4} />
                ) : (
                  <Send className="h-3.5 w-3.5" strokeWidth={1.4} />
                )}
                <span>
                  {submitting
                    ? t.wishes.sending
                    : cooldown > 0
                    ? t.wishes.cooldown.replace('{sec}', String(cooldown))
                    : t.wishes.submit}
                </span>
              </button>
            </form>
          </div>

          {/* Right: 3-Column Editorial Wish Cards (1 col on mobile) */}
          <div className="lg:col-span-8">
            {wishes.length === 0 ? (
              <div className="border border-[#132E27]/10 bg-[#FFFFFF] p-12 text-center">
                <p className="font-serif text-2xl italic text-[#4E625B]">{t.wishes.empty}</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {visibleWishes.map((wish, idx) => (
                    <motion.article
                      key={wish.id || idx}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.5, delay: Math.min(idx * 0.05, 0.25) }}
                      className="flex flex-col justify-between border border-[#132E27]/10 bg-[#FFFFFF] p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C29D59]/45 hover:shadow-md"
                    >
                      <div>
                        <span
                          aria-hidden="true"
                          className="block font-serif text-5xl leading-none text-[#C29D59]"
                        >
                          “
                        </span>
                        <p className="-mt-2 text-sm leading-[1.8] text-[#132E27]/90">
                          {wish.message}
                        </p>
                      </div>

                      <div className="mt-6 flex items-baseline justify-between gap-2 border-t border-[#132E27]/10 pt-4">
                        <span className="font-serif text-lg font-medium text-[#132E27]">
                          {wish.author_name}
                        </span>
                        <span className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-[#4E625B]/75">
                          {formatRelativeTime(wish.created_at, t)}
                        </span>
                      </div>
                    </motion.article>
                  ))}
                </div>

                {wishes.length > visibleCount && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 6)}
                      className="border border-[#132E27]/20 bg-[#FFFFFF] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#132E27] transition-colors hover:border-[#C29D59] hover:text-[#C29D59]"
                    >
                      {t.wishes.showMore} ({wishes.length - visibleCount})
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
