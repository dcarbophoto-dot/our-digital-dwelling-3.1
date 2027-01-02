import React from 'react';
import {
  AgentTestimonial,
  TESTIMONIALS_SECTION_HEADING,
  TESTIMONIALS_SECTION_SUBTITLE,
  getAgentInitials,
  getPublishedTestimonials,
} from '../../api/_lib/testimonials';

interface AgentTestimonialsSectionProps {
  testimonials?: readonly AgentTestimonial[];
  onStartFreeTrial?: () => void;
}

export const AgentTestimonialsSection: React.FC<AgentTestimonialsSectionProps> = ({
  testimonials,
  onStartFreeTrial,
}) => {
  const published = getPublishedTestimonials(testimonials);
  if (published.length === 0) {
    return null;
  }

  const gridColsClass =
    published.length === 1
      ? 'grid-cols-1 max-w-2xl'
      : published.length === 2 || published.length === 4
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      aria-labelledby="agents-live-listings-heading"
      className="py-20 px-6 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 transition-colors"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Real Estate Agents
          </p>
          <h2
            id="agents-live-listings-heading"
            className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 dark:text-white"
          >
            {TESTIMONIALS_SECTION_HEADING}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
            {TESTIMONIALS_SECTION_SUBTITLE}
          </p>
        </div>

        <div className={`grid ${gridColsClass} gap-6`}>
          {published.map((item) => (
            <figure
              key={item.id}
              className="bg-slate-50 dark:bg-slate-900 p-6 sm:p-8 rounded-[2rem] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-6 transition-colors"
            >
              <div className="space-y-4">
                <p className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800/60 text-xs font-bold text-indigo-700 dark:text-indigo-300 leading-snug">
                  {item.outcome}
                </p>
                <blockquote className="text-base text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <figcaption className="flex items-center gap-3.5 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                {item.photoUrl ? (
                  <img
                    src={item.photoUrl}
                    alt={item.photoAlt || `${item.name}, ${item.roleOrBrokerage}`}
                    width={item.photoAspect === 'landscape' ? 66 : 44}
                    height={44}
                    loading="lazy"
                    decoding="async"
                    className={`${item.photoAspect === 'landscape' ? 'w-[66px]' : 'w-11'} h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0`}
                  />
                ) : (
                  <div
                    className="w-11 h-11 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-700 dark:text-indigo-300 text-sm font-black shrink-0"
                    aria-hidden="true"
                  >
                    {getAgentInitials(item.name)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-black text-slate-900 dark:text-white truncate">
                    {item.name}
                  </p>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug">
                    {item.roleOrBrokerage}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        {onStartFreeTrial && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900 px-6 py-5 rounded-2xl border border-slate-200 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Try it on your own listing photos with 7 free credits &mdash; no credit card required.
            </p>
            <button
              type="button"
              onClick={onStartFreeTrial}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 dark:bg-[#4adb17] text-white text-sm font-black hover:bg-indigo-500 dark:hover:bg-[#3cae12] transition-colors shrink-0"
            >
              Start Free Trial
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default AgentTestimonialsSection;
