import { Suspense, lazy, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import {
  FOUNDER_PROFILES_LIST,
  buildFounderProfileJsonLd,
  getFounderBySlug,
} from '@/data/founders';
import { FOLIO_PROJECTS } from '@/components/landing/magazine/folio-projects';
import { SITE_URL, useSeoMeta } from '@/lib/seo';
import { trackSeoEvent } from '@/lib/analytics';

const NotFoundPage = lazy(() =>
  import('@/pages/not-found').then((m) => ({ default: m.NotFoundPage }))
);

export function FounderDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const founder = getFounderBySlug(slug);

  const jsonLd = useMemo(
    () => (founder ? buildFounderProfileJsonLd(founder) : null),
    [founder]
  );

  useSeoMeta(
    founder
      ? {
          title: founder.metaTitle,
          description: founder.metaDescription,
          canonicalPath: founder.profilePath,
          robots: 'index, follow',
          ogType: 'profile',
          ogImage: `${SITE_URL}${founder.image}`,
          ogImageAlt: founder.alt,
          jsonLd,
        }
      : {
          title: 'Founder Not Found | DuoKarma',
          description: 'The requested DuoKarma founder profile was not found.',
          robots: 'noindex, nofollow',
        }
  );

  if (!founder) {
    return (
      <Suspense fallback={null}>
        <NotFoundPage />
      </Suspense>
    );
  }

  const fellowFounder = FOUNDER_PROFILES_LIST.find((f) => f.id !== founder.id);
  const featuredWork = FOLIO_PROJECTS.slice(0, 3);

  return (
    <MarketingShell>
      <section className="px-[5%] py-16 sm:py-24 bg-[#15171C] text-[#FAF8F2] border-b border-[#252830]">
        <div className="max-w-[1100px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#A2AAB7] mb-8"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <Link to="/" className="hover:text-[#DFC8A2] transition-colors">
              Home
            </Link>
            <ChevronRight size={12} />
            <Link to="/founders" className="hover:text-[#DFC8A2] transition-colors">
              Founders
            </Link>
            <ChevronRight size={12} />
            <span className="text-[#DFC8A2]">{founder.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-4 flex justify-center lg:justify-start">
              <div className="w-full max-w-[260px] sm:max-w-[300px] aspect-square rounded-full p-2.5 border border-[#B9A078]/35 bg-[#FAF7F0]">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#181715]">
                  <img
                    src={founder.image}
                    alt={founder.alt}
                    width={300}
                    height={300}
                    loading="eager"
                    className="w-full h-full object-cover object-top scale-[1.04]"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div
                className="text-[11px] uppercase tracking-[0.18em] text-[#B9A078] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                CHAPTER {founder.chapter} · {founder.fullRole.toUpperCase()}
              </div>

              <h1
                className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] text-[#FAF8F2]"
                style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.08 }}
              >
                {founder.id === 'moiz'
                  ? `${founder.name} — Co-Founder of DuoKarma`
                  : founder.name}
              </h1>

              <p className="mt-4 text-[13.5px] text-[#A2AAB7]">
                {founder.id === 'moiz'
                  ? 'DuoKarma — Independent Software Engineering & Technology Company · Gandhinagar, Gujarat, India'
                  : 'DuoKarma — Independent Technology & Software Company'}
              </p>

              <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[680px]">
                {founder.extendedBio}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={founder.externalProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={founder.externalAriaLabel}
                  onClick={() =>
                    trackSeoEvent('founder_profile_click', {
                      founder_name: founder.name,
                      destination: founder.externalPlatform,
                    })
                  }
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#FAF8F2] hover:bg-[#EFE9DC] text-[#111318] text-[13.5px] font-semibold transition-colors"
                >
                  <span>{founder.externalAriaLabel}</span>
                  <ArrowUpRight size={15} />
                </a>

                <Link
                  to="/"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-white/20 text-[13.5px] font-medium text-[#FAF8F2] hover:border-[#DFC8A2] hover:text-[#DFC8A2] transition-colors"
                >
                  <span>DuoKarma Official Website</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-[5%] py-16 sm:py-20 border-b border-[#DED6C5]">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div
                className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                LEADERSHIP &amp; ENGINEERING FOCUS
              </div>
              <h2
                className="text-2xl sm:text-3xl font-normal text-[#191815]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Role at DuoKarma
              </h2>
            </div>

            <p className="text-[15.5px] leading-[1.75] text-[#24221F]">
              {founder.bio}
            </p>

            <ul className="space-y-3 pt-2">
              {founder.focusAreas.map((area) => (
                <li
                  key={area}
                  className="flex items-start gap-3 rounded-xl border border-[#DED6C5] bg-white p-4 text-[14.5px] text-[#24221F]"
                >
                  <CheckCircle2 size={17} className="text-[#8C6F47] shrink-0 mt-0.5" />
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-[#DED6C5] bg-[#FAF7F0] p-6">
              <div
                className="text-[11px] uppercase tracking-[0.16em] text-[#8C6F47] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                DUOKARMA CAPABILITIES
              </div>
              <div className="space-y-2.5">
                {[
                  'Custom Software & Web Platforms',
                  'Mobile Applications & PWAs',
                  'Business Management, ERP & CRM Systems',
                  'Intelligent Automation Solutions',
                ].map((title) => (
                  <Link
                    key={title}
                    to="/#work"
                    className="block rounded-lg border border-[#DED6C5] bg-white px-4 py-3 text-[14px] font-medium text-[#191815] hover:border-[#8C6F47] transition-colors"
                  >
                    {title}
                  </Link>
                ))}
              </div>
            </div>

            {fellowFounder && (
              <div className="rounded-xl border border-[#DED6C5] bg-white p-6">
                <div
                  className="text-[11px] uppercase tracking-[0.16em] text-[#8C6F47] mb-2"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  CO-FOUNDER AT DUOKARMA
                </div>
                <h3
                  className="text-xl font-normal text-[#191815] mb-2"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {fellowFounder.name}
                </h3>
                <p className="text-[14px] leading-[1.6] text-[#575147] mb-4">
                  {fellowFounder.bio}
                </p>
                <Link
                  to={fellowFounder.profilePath}
                  className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#8C6F47] hover:text-[#191815]"
                >
                  <span>View {fellowFounder.name}&apos;s Profile</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section className="px-[5%] py-14 sm:py-16 bg-[#EFE9DC]/45">
        <div className="max-w-[1100px] mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2
              className="text-2xl font-normal text-[#191815]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Production Systems Delivered by DuoKarma
            </h2>
            <Link
              to="/founders"
              className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#8C6F47] hover:text-[#191815]"
            >
              <ArrowLeft size={14} />
              <span>All Founders</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredWork.map((proj) => (
              <div
                key={proj.id}
                className="rounded-xl border border-[#DED6C5] bg-white p-5"
              >
                <div
                  className="text-[11px] uppercase tracking-[0.14em] text-[#8C6F47] mb-1"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {proj.category}
                </div>
                <div
                  className="text-lg font-medium text-[#191815] mb-1.5"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {proj.name}
                </div>
                <p className="text-[13.5px] text-[#575147] line-clamp-2">{proj.overview}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
