import React from 'react';
import {
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Download,
  GraduationCap,
  Link2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { formatIndex } from '../../lib/mediaPipeline';
import { InterceptedLink, WorkplacePhoto } from './shared';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Team-First Uniform Grid Business Mode surface (`/business`).
 * Renders clean positioning hero, competency-filtered equal-height experience
 * deep-links, a dedicated academic ledger, and an isolated contact footer.
 */
export default function BusinessModeView({
  profile,
  competencyTags,
  filteredExperiences,
  selectedTagIds,
  matchMode,
  onToggleTag,
  onSetMatchMode,
  onClearTags,
  onOpenExperience,
  onOpenResume,
  onSwitchMode,
  onCopy,
  copiedKey,
  scrollToSection,
  isSwitching = false,
}) {
  const leadCredential = profile.credentials?.[0];

  return (
    <div
      id="top"
      data-surface="business"
      className="min-h-screen bg-[var(--surface-canvas,#F7F7F5)] text-[var(--ink-primary,#111318)] selection:bg-[var(--accent-primary,#4F46E5)] selection:text-white pb-24"
    >
      {/* Centered Floating Capsule Header */}
      <header className="sticky top-3 z-40 px-4 flex justify-center pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 sm:gap-4 px-3 sm:px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-black/[0.09] shadow-sm">
          <button
            type="button"
            onClick={() => scrollToSection('top')}
            className="flex items-center gap-2 min-h-[36px] cursor-pointer"
          >
            <img
              src={profile.logoUrl}
              alt={profile.name}
              className="w-6 h-6 rounded-full border border-black/[0.08] object-contain"
            />
            <span className="font-jakarta text-xs sm:text-sm font-bold hidden sm:inline">
              {profile.name}
            </span>
          </button>

          <nav
            aria-label="Business Mode sections"
            className="hidden md:flex items-center gap-4 text-xs font-medium text-[var(--ink-muted,#686C78)]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('work')}
              className="hover:text-[var(--ink-primary,#111318)] transition-colors cursor-pointer"
            >
              Experience
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('education')}
              className="hover:text-[var(--ink-primary,#111318)] transition-colors cursor-pointer"
            >
              Education
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="hover:text-[var(--ink-primary,#111318)] transition-colors cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <div
            aria-label="Mode Switcher"
            className="inline-flex items-center rounded-full bg-[var(--surface-subtle,#EFEFE9)] p-0.5 text-[11px] font-medium"
          >
            <span className="px-2.5 py-1.5 rounded-full bg-[var(--surface-elevated,#FFFFFF)] text-[var(--ink-primary,#111318)] font-semibold shadow-[0_1px_2px_rgba(17,19,24,0.06)]">
              Business
            </span>
            <InterceptedLink
              href="/portfolio"
              onIntercept={(e) => {
                if (!isSwitching) onSwitchMode(e);
              }}
              className="px-2.5 py-1.5 rounded-full text-[var(--ink-muted,#686C78)] hover:text-[var(--ink-primary,#111318)] transition-colors no-underline"
            >
              Creative
            </InterceptedLink>
          </div>

          <InterceptedLink
            href="/business?resume=1"
            onIntercept={onOpenResume}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-full bg-[#111318] hover:bg-[#232732] active:scale-[0.97] text-white text-xs font-semibold transition-all no-underline"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Resume</span>
          </InterceptedLink>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 space-y-16">
        {/* 1. CLEAN POSITIONING HERO */}
        <section id="biz-hero" className="scroll-mt-20">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface-elevated,#FFFFFF)] border border-black/[0.08] font-tabular-mono text-[11px] font-medium text-[var(--ink-secondary,#42454F)]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{profile.title}</span>
            </div>

            <h1 className="font-jakarta text-4xl sm:text-6xl font-extrabold tracking-[-0.035em] leading-[1.06] text-[var(--ink-primary,#111318)]">
              {profile.name}.
              <span className="block text-[var(--ink-secondary,#42454F)] font-semibold text-xl sm:text-2xl mt-3 tracking-tight">
                Integrated marketing, campaign execution &amp; cross-functional storytelling.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[var(--ink-muted,#686C78)] leading-relaxed">
              {profile.summary}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('work')}
                className="px-5 min-h-[44px] py-2.5 rounded-full bg-[#111318] hover:bg-[#232732] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer"
              >
                Explore Experience
              </button>
              <InterceptedLink
                href="/business?resume=1"
                onIntercept={onOpenResume}
                className="inline-flex items-center gap-1.5 px-5 min-h-[44px] py-2.5 rounded-full bg-[var(--surface-elevated,#FFFFFF)] border border-black/[0.11] hover:border-black/25 active:scale-[0.98] text-[var(--ink-primary,#111318)] text-xs sm:text-sm font-semibold transition-all no-underline"
              >
                <Download className="w-4 h-4" />
                <span>Resume PDF</span>
              </InterceptedLink>
            </div>
          </div>
        </section>

        {/* 2. COMPETENCY FILTERING & UNIFORM CLICKABLE WORK EXPERIENCE CARDS */}
        <section id="work" className="scroll-mt-20 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-tabular-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-primary,#4F46E5)] font-semibold">
                Work &amp; Team Contributions
              </p>
              <h2 className="font-jakarta text-2xl sm:text-3xl font-bold mt-0.5">
                Selected Roles ({filteredExperiences.length})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {competencyTags.map((tag) => {
                const active = selectedTagIds.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToggleTag(tag.id)}
                    className={`px-3 min-h-[36px] py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all active:scale-[0.97] ${
                      active
                        ? 'bg-[#111318] text-white shadow-sm'
                        : 'bg-[var(--surface-elevated,#FFFFFF)] border border-black/[0.09] text-[var(--ink-secondary,#42454F)] hover:border-black/25'
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}
              {selectedTagIds.length > 1 && (
                <button
                  type="button"
                  onClick={() => onSetMatchMode(matchMode === 'any' ? 'all' : 'any')}
                  className="px-3 min-h-[36px] py-1.5 rounded-full bg-[var(--surface-subtle,#EFEFE9)] hover:bg-[#E5E5DC] text-[11px] font-tabular-mono font-semibold transition-colors cursor-pointer"
                >
                  {matchMode.toUpperCase()}
                </button>
              )}
              {selectedTagIds.length > 0 && (
                <button
                  type="button"
                  onClick={onClearTags}
                  className="px-3 min-h-[36px] py-1.5 text-xs text-[var(--ink-muted,#686C78)] hover:text-[var(--ink-primary,#111318)] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {filteredExperiences.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {filteredExperiences.map((exp, idx) => {
                const leadMetric = exp.whatIsMyImpact.metrics[0];
                return (
                  <InterceptedLink
                    key={exp.id}
                    href={`/business?exp=${exp.id}`}
                    onIntercept={() => onOpenExperience(exp.id)}
                    className="group rounded-2xl bg-[var(--surface-elevated,#FFFFFF)] border border-black/[0.09] hover:border-[var(--accent-primary,#4F46E5)] hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(17,19,24,0.07)] overflow-hidden flex flex-col transition-all duration-200 no-underline text-left cursor-pointer"
                  >
                    <div className="relative h-48 bg-[#111318] overflow-hidden shrink-0">
                      <WorkplacePhoto
                        src={exp.workplaceImage}
                        alt={exp.workplaceCaption || exp.company}
                        fallbackGradient={exp.accentGlow}
                        imageClassName="opacity-90 group-hover:scale-[1.03] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-sm text-white font-tabular-mono text-[10px]">
                        {formatIndex(idx)} · {exp.period}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div>
                          <p className="font-tabular-mono text-[11px] uppercase tracking-wider text-[var(--accent-primary,#4F46E5)] font-semibold">
                            {exp.company}
                          </p>
                          <p className="text-[11px] text-[var(--ink-muted,#686C78)]">
                            {exp.subUnit}
                          </p>
                          <h3 className="font-jakarta text-lg font-bold text-[var(--ink-primary,#111318)] mt-1 group-hover:text-[var(--accent-primary,#4F46E5)] transition-colors">
                            {exp.role}
                          </h3>
                        </div>

                        <p className="text-xs text-[var(--ink-secondary,#42454F)] leading-relaxed">
                          {exp.previewSummary}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {exp.whatIDid.deliverables.slice(0, 3).map((item) => (
                            <span
                              key={item}
                              className="px-2 py-0.5 rounded bg-[var(--surface-canvas,#F7F7F5)] border border-black/[0.06] text-[10.5px] font-medium text-[var(--ink-secondary,#42454F)]"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3.5 border-t border-black/[0.06] flex items-center justify-between gap-2">
                        {leadMetric ? (
                          <span className="text-[11px] text-[var(--ink-muted,#686C78)] truncate">
                            Team:{' '}
                            <strong className="font-tabular-mono text-[var(--ink-primary,#111318)]">
                              {leadMetric.value}
                            </strong>{' '}
                            {leadMetric.label.toLowerCase()}
                          </span>
                        ) : (
                          <span />
                        )}
                        <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary,#4F46E5)]">
                          <span>Details</span>
                          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>
                    </div>
                  </InterceptedLink>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-[var(--surface-elevated,#FFFFFF)] border border-black/[0.09] p-8 text-center space-y-3">
              <p className="text-sm font-semibold">No matching roles</p>
              <button
                type="button"
                onClick={onClearTags}
                className="inline-flex items-center gap-1.5 px-4 min-h-[44px] py-2 rounded-full bg-[#111318] text-white text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            </div>
          )}
        </section>

        {/* 3. REWORKED EDUCATION & IELTS 8.0 LEDGER */}
        <section id="education" className="scroll-mt-20 space-y-5">
          <div>
            <p className="font-tabular-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-primary,#4F46E5)] font-semibold">
              Academic Foundation
            </p>
            <h2 className="font-jakarta text-2xl sm:text-3xl font-bold mt-0.5">
              Education &amp; Language
            </h2>
          </div>

          <div className="rounded-2xl bg-[var(--surface-elevated,#FFFFFF)] border border-black/[0.09] divide-y divide-black/[0.07]">
            {profile.education.map((edu) => (
              <div
                key={edu.school}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[var(--surface-canvas,#F7F7F5)] border border-black/[0.07] text-[var(--accent-primary,#4F46E5)] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-jakarta text-base sm:text-lg font-bold text-[var(--ink-primary,#111318)]">
                      {edu.school}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary,#42454F)] mt-0.5">
                      {edu.degree} ·{' '}
                      <span className="text-[var(--ink-muted,#686C78)]">{edu.note}</span>
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col sm:items-end justify-between gap-1 pl-13 sm:pl-0 shrink-0">
                  <span className="font-tabular-mono text-xs text-[var(--ink-muted,#686C78)]">
                    {edu.period}
                  </span>
                  <span className="font-tabular-mono text-sm font-bold text-[var(--ink-primary,#111318)]">
                    {edu.scoreLabel}: {edu.scoreValue}
                  </span>
                </div>
              </div>
            ))}

            {leadCredential && (
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAFAFA] rounded-b-2xl">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/70 text-[var(--accent-primary,#4F46E5)] flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-jakarta text-base font-bold text-[var(--ink-primary,#111318)]">
                      {leadCredential.label} — IELTS Academic
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-muted,#686C78)] mt-0.5">
                      Bilingual campaign copywriting, research &amp; stakeholder communications
                    </p>
                  </div>
                </div>

                <span className="self-start sm:self-center ml-13 sm:ml-0 px-3.5 py-1.5 rounded-full bg-[#111318] text-white font-tabular-mono text-sm font-bold shrink-0">
                  {leadCredential.value}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* 4. SEPARATE DEDICATED CONTACT SECTION */}
        <footer id="contact" className="scroll-mt-20">
          <div className="rounded-2xl bg-[var(--surface-elevated,#FFFFFF)] border border-black/[0.09] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <p className="font-tabular-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-primary,#4F46E5)] font-semibold">
                  Get in Touch
                </p>
                <h2 className="font-jakarta text-2xl sm:text-3xl font-bold mt-1">
                  Open to marketing &amp; brand opportunities.
                </h2>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--ink-muted,#686C78)]">
                  <MapPin className="w-4 h-4" />
                  <span>{profile.contact.address}</span>
                </p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <InterceptedLink
                  href={`mailto:${profile.contact.email}`}
                  onIntercept={() => onCopy(profile.contact.email, 'Email', 'email')}
                  className="inline-flex items-center justify-center gap-2.5 px-5 min-h-[44px] py-3 rounded-xl bg-[#111318] hover:bg-[#232732] active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all no-underline"
                >
                  <Mail className="w-4 h-4 text-white/80" />
                  <span>{profile.contact.email}</span>
                  {copiedKey === 'email' ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-white/60" />
                  )}
                </InterceptedLink>

                <InterceptedLink
                  href={`tel:${profile.contact.phone.replace(/[^+\d]/g, '')}`}
                  onIntercept={() => onCopy(profile.contact.phone, 'Phone', 'phone')}
                  className="inline-flex items-center justify-center gap-2.5 px-5 min-h-[44px] py-3 rounded-xl bg-[var(--surface-canvas,#F7F7F5)] hover:bg-[var(--surface-subtle,#EFEFE9)] active:scale-[0.98] border border-black/[0.09] text-[var(--ink-primary,#111318)] text-xs sm:text-sm font-medium transition-all no-underline"
                >
                  <Phone className="w-4 h-4 text-[var(--ink-muted,#686C78)]" />
                  <span>{profile.contact.phone}</span>
                  {copiedKey === 'phone' ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[var(--ink-muted,#686C78)]" />
                  )}
                </InterceptedLink>
              </div>
            </div>

            <div className="pt-5 border-t border-black/[0.07] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--ink-muted,#686C78)]">
              <span>
                &copy; {CURRENT_YEAR} {profile.name} · Cookieless, anonymous analytics
              </span>
              <div className="flex items-center gap-3 font-tabular-mono text-[11px]">
                <button
                  type="button"
                  onClick={() =>
                    onCopy(
                      `${window.location.origin}/business`,
                      'Business link',
                      'copy-business-url'
                    )
                  }
                  className="inline-flex items-center gap-1 min-h-[36px] text-[var(--accent-primary,#4F46E5)] hover:underline cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>/business</span>
                </button>
                <span>·</span>
                <InterceptedLink
                  href="/portfolio"
                  onIntercept={(e) => {
                    if (!isSwitching) onSwitchMode(e);
                  }}
                  className="inline-flex items-center gap-1 min-h-[36px] text-[var(--ink-primary,#111318)] font-semibold hover:text-[var(--accent-primary,#4F46E5)] transition-colors no-underline"
                >
                  <span>Switch to Creative Mode</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </InterceptedLink>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
