import { memo, useState, lazy, Suspense } from 'react';
import { Gsap } from '../utils/gsapAnimate';
import { Trophy, ArrowUpRight, MapPin } from 'lucide-react';
import SplitReveal from '../utils/SplitReveal';

const HackathonDetailModal = lazy(() => import('./HackathonDetailModal'));

/* ─────────────────────────────────────────
   Static data
   ───────────────────────────────────────── */
const achievements = [];

const STATS = [
  { value: '200+', label: 'Apps\nShipped' },
  { value: '2.5+', label: 'Years\nExperience' },
  { value: '4', label: 'Platforms\nCovered' },
];

const CAPABILITIES = [
  'Flutter & Dart',
  'Firebase & REST APIs',
  'Payments & FCM',
  'Store Deployment',
];

/* ─────────────────────────────────────────
   Achievement Card
   ───────────────────────────────────────── */
const AchievementCard = ({ achievement, index, onClick }) => {
  const Icon = achievement.icon;
  return (
    <Gsap.div
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.12 + index * 0.1, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2 }}
      className="group relative cursor-pointer rounded-[8px] overflow-hidden border border-[#f3f3ef]/[0.08] bg-[#10100f] shadow-[0_4px_14px_rgba(0,0,0,0.03)] hover:border-[#f3f3ef]/14 hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] transition-all duration-300"
    >
      <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-lime-300/[0.16] blur-3xl opacity-35 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-br from-lime-200/[0.08] via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      <div className="absolute inset-0 border border-[#f3f3ef]/[0.03] rounded-[8px] pointer-events-none" />

      <div className="relative z-10 p-6 md:p-7">
        {/* Top meta row */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            {/* Category tag */}
            <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#f3f3ef]/45 border border-[#f3f3ef]/[0.1] px-2.5 py-1 rounded-[2px] bg-[#10100f]/90 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
              {achievement.category}
            </span>
            {/* Rank badge */}
            {achievement.rank && (
              <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] bg-black text-white px-2.5 py-1 rounded-[2px]">
                {achievement.rank}
              </span>
            )}
          </div>
          {/* Year */}
          <span className="font-mono text-[11px] font-bold text-[#f3f3ef]/30 tabular-nums">{achievement.year}</span>
        </div>

        {/* Main content */}
        <div className="flex items-start justify-between gap-5">
          <div className="flex-1">
            {/* Index + title */}
            <div className="flex items-baseline gap-3 mb-3">
              <span className="font-mono text-[10px] text-[#f3f3ef]/22 font-bold tabular-nums select-none border border-[#f3f3ef]/[0.08] px-1.5 py-0.5 rounded-[2px] leading-none">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="font-display font-bold text-[24px] md:text-[29px] tracking-[-0.022em] text-[#f3f3ef] leading-[0.98]">
                {achievement.title}
              </h3>
            </div>

            {/* Event name */}
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#f3f3ef]/40 ml-8 mb-4">
              {achievement.event}
            </p>

            {/* Description */}
            {achievement.description && (
              <p className="text-[13px] text-[#f3f3ef]/58 font-light leading-[1.72] ml-8 max-w-[470px]">
                {achievement.description}
              </p>
            )}
          </div>

          {/* Icon circle */}
          <div className="shrink-0 w-11 h-11 rounded-full border border-[#f3f3ef]/[0.1] bg-[#10100f]/95 shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-center group-hover:border-[#f3f3ef]/20 transition-all duration-300">
            <Icon size={16} className="text-[#f3f3ef]/35 group-hover:text-[#f3f3ef]/55 transition-colors duration-300" />
          </div>
        </div>

        {/* Footer CTA */}
        <div className="mt-6 pt-5 border-t border-[#f3f3ef]/[0.07] flex items-center justify-between">
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#f3f3ef]/28">
            Click to view details
          </span>
          <div className="flex items-center gap-1.5 text-[#f3f3ef]/38 group-hover:text-[#f3f3ef] transition-colors duration-300">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] font-bold">Open Highlight</span>
            <ArrowUpRight size={13} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300" />
          </div>
        </div>
      </div>
    </Gsap.div>
  );
};

/* ─────────────────────────────────────────
   Main Component
   ───────────────────────────────────────── */
const AboutSection = memo(function AboutSection() {
  const [showHackathonDetail, setShowHackathonDetail] = useState(false);

  return (
    <section id="about-section" className="py-20 md:py-28 w-full relative bg-[#01040b] overflow-hidden">

      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <div className="absolute right-0 top-1/4 w-[520px] h-[520px] bg-lime-300/[0.07] rounded-full blur-[110px]" />
        <div className="absolute -left-24 bottom-0 w-[380px] h-[380px] bg-[#f3f3ef]/[0.04] rounded-full blur-[100px]" />
      </div>

      <div className="max-w-[1380px] mx-auto px-6 md:px-12 relative z-10">

        {/* ── Section Label ── */}
        <Gsap.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-3 mb-16 md:mb-20"
        >
          <span className="w-[6px] h-[6px] rounded-full bg-lime-500 shrink-0" />
          <span className="font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-[0.24em] text-[#f3f3ef]/32">
            01 — About
          </span>
          <div className="flex-1 h-px bg-[#f3f3ef]/[0.08]" />
        </Gsap.div>

        <div className="grid lg:grid-cols-[400px_1fr] xl:grid-cols-[440px_1fr] gap-14 lg:gap-20 xl:gap-28 items-start">

          {/* ══════════════════════════════
              LEFT COLUMN — Image & Meta
              ══════════════════════════════ */}
          <Gsap.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="lg:sticky lg:top-28"
          >
            {/* Profile image with decorative offset border */}
            <div className="relative">
              <div className="absolute -top-2.5 -left-2.5 w-full h-full border border-lime-400/25 rounded-[4px] pointer-events-none" />

              <div className="relative aspect-[4/5] w-full rounded-[4px] overflow-hidden border border-[#f3f3ef]/[0.07] bg-[#f3f3ef]/[0.05] group">
                {/* Hover desaturation overlay */}
                <div className="absolute inset-0 bg-black/[0.12] group-hover:bg-transparent transition-colors duration-700 z-10 mix-blend-multiply pointer-events-none" />

                <picture>
                  <img
                    src="/profile-placeholder.svg"
                    alt="Vivek Bisht"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top grayscale-[25%] group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  />
                </picture>

                {/* Name plate at bottom */}
                <div className="absolute bottom-0 left-0 right-0 px-5 pt-10 pb-4 bg-gradient-to-t from-black/65 via-black/30 to-transparent z-20">
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/50 mb-0.5">Name</p>
                  <p className="text-white font-bold text-[15px] tracking-wide leading-snug">Vivek Bisht</p>
                </div>

                {/* Corner brackets */}
                <span className="absolute top-3.5 left-3.5 w-5 h-px bg-[#10100f]/65 z-20" />
                <span className="absolute top-3.5 left-3.5 w-px h-5 bg-[#10100f]/65 z-20" />
                <span className="absolute bottom-3.5 right-3.5 w-5 h-px bg-[#10100f]/65 z-20" />
                <span className="absolute bottom-3.5 right-3.5 w-px h-5 bg-[#10100f]/65 z-20" />
              </div>
            </div>

            {/* Status + Location */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="bg-[#10100f] border border-[#f3f3ef]/[0.08] rounded-[3px] py-3.5 px-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#f3f3ef]/32 mb-1.5">Status</p>
                <div className="flex items-center gap-2">
                  <span className="w-[6px] h-[6px] rounded-full bg-lime-500 shrink-0" />
                  <span className="text-[13px] font-bold text-[#f3f3ef]">Available</span>
                </div>
              </div>
              <div className="bg-[#10100f] border border-[#f3f3ef]/[0.08] rounded-[3px] py-3.5 px-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#f3f3ef]/32 mb-1.5">Location</p>
                <div className="flex items-center gap-1.5">
                  <MapPin size={11} className="text-[#f3f3ef]/38 shrink-0" />
                  <span className="text-[13px] font-bold text-[#f3f3ef]">Dehradun, India</span>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="mt-2.5 grid grid-cols-3 gap-2.5">
              {STATS.map((stat, i) => (
                <div key={i} className="bg-[#10100f] border border-[#f3f3ef]/[0.08] rounded-[3px] py-4 px-3 text-center">
                  <p className="font-black text-[22px] text-[#f3f3ef] leading-none tabular-nums">{stat.value}</p>
                  <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-[#f3f3ef]/32 mt-1.5 leading-tight whitespace-pre-line">{stat.label}</p>
                </div>
              ))}
            </div>
          </Gsap.div>

          {/* ══════════════════════════════
              RIGHT COLUMN — Content
              ══════════════════════════════ */}
          <div className="flex flex-col">

            {/* Headline */}
            <Gsap.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="mb-8 md:mb-10"
            >
              {/* Eyebrow */}
              <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-[#f3f3ef]/30 mb-5">
                Based in Dehradun, India — Open to Work
              </p>

              {/* Main title */}
              <h2 className="font-display font-bold tracking-[-0.025em] leading-[1.08] text-[#f3f3ef]">
                <SplitReveal
                  text="Flutter Developer"
                  as="span"
                  stagger={0.03}
                  className="block text-[44px] sm:text-[56px] lg:text-[64px] xl:text-[72px]"
                />

                <SplitReveal
                  text="with End-to-End App Delivery"
                  as="span"
                  stagger={0.016}
                  delay={0.25}
                  className="block text-[22px] sm:text-[26px] lg:text-[30px] xl:text-[34px] font-medium tracking-[-0.01em] text-[#f3f3ef]/55 mt-2"
                />
              </h2>
            </Gsap.div>

            {/* Role subtitle */}
            <Gsap.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08, duration: 0.65 }}
              className="flex items-center gap-3 mb-8 md:mb-9"
            >

              <span className="font-mono text-[10px] md:text-[10.5px] uppercase tracking-[0.2em] text-[#f3f3ef]/35">
                Android · iOS · Web · Wear OS
              </span>
            </Gsap.div>

            {/* Bio */}
            <Gsap.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.14, duration: 0.75, ease: 'easeOut' }}
              className="space-y-4 text-[15px] md:text-[15.5px] font-light text-[#f3f3ef]/60 leading-[1.88] max-w-[580px]"
            >
              <p>
                I'm <strong className="text-[#f3f3ef] font-semibold">Vivek Bisht</strong>, a Flutter Developer with 2.5+ years of experience carrying apps from first commit to production — across Android, iOS, Web and even Wear OS smartwatches.
              </p>
              <p>
                I specialize in payment gateway integration, Firebase-powered realtime systems and GetX state management, with 50+ apps shipped to the App Store and 150+ to the Play Store along the way.
              </p>
            </Gsap.div>

            {/* Divider */}
            <div className="mt-10 md:mt-12 mb-10 md:mb-12 h-px bg-[#f3f3ef]/[0.08] max-w-[580px]" />

            {/* Core Capabilities */}
            <Gsap.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.18, duration: 0.75 }}
            >
              <p className="font-mono text-[9.5px] md:text-[10px] uppercase tracking-[0.22em] text-[#f3f3ef]/32 mb-4">
                Core Focus & Supporting Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {CAPABILITIES.map((cap, i) => (
                  <span
                    key={i}
                    className="font-mono text-[10px] md:text-[10.5px] uppercase tracking-[0.12em] font-bold text-[#f3f3ef]/75 border border-[#f3f3ef]/[0.11] px-3.5 py-[9px] rounded-[3px] hover:border-lime-400 hover:bg-lime-400 hover:text-[#10100f] transition-all duration-200 cursor-default"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </Gsap.div>

            {/* Achievements */}
            {achievements.length > 0 && (
              <Gsap.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.22, duration: 0.75 }}
                className="mt-14 md:mt-16"
              >
                <div className="flex items-center gap-3 mb-5">
                  <span className="w-[5px] h-[5px] rounded-full bg-lime-500 shrink-0" />
                  <p className="font-mono text-[9.5px] md:text-[10px] uppercase tracking-[0.22em] text-[#f3f3ef]/40">
                    Notable Achievements
                  </p>
                  <div className="flex-1 h-px bg-gradient-to-r from-black/[0.1] to-transparent" />
                  <span className="font-mono text-[9px] font-bold border border-[#f3f3ef]/[0.1] bg-[#10100f] px-2.5 py-1 rounded-[2px] text-[#f3f3ef]/35 tabular-nums">
                    {achievements.length} Award{achievements.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {achievements.map((achievement, index) => (
                    <AchievementCard
                      key={index}
                      achievement={achievement}
                      index={index}
                      onClick={() => setShowHackathonDetail(true)}
                    />
                  ))}
                </div>
              </Gsap.div>
            )}

          </div>
        </div>
      </div>

      {/* Modal */}
      <Suspense fallback={null}>
        <HackathonDetailModal
          isOpen={showHackathonDetail}
          onClose={() => setShowHackathonDetail(false)}
        />
      </Suspense>

    </section>
  );
});

export default AboutSection;
