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
import { VERIFIED_TECHNOLOGIES } from '@/data/duo-facts';
import { SITE_URL, useSeoMeta } from '@/lib/seo';
import { trackSeoEvent } from '@/lib/analytics';

const MOIZ_WHAT_I_DO = [
  {
    number: '01',
    title: 'Websites, Web Applications & SaaS Products',
    description:
      'Design and develop responsive websites, full-stack web applications, and SaaS products tailored to practical business workflows and long-term maintainability.',
  },
  {
    number: '02',
    title: 'AI-Powered Applications & Automation Workflows',
    description:
      'Build AI-powered applications and business automation workflows that streamline repetitive processes, inquiry handling, and internal coordination.',
  },
  {
    number: '03',
    title: 'Client Acquisition, Lead Generation & Sales',
    description:
      'Handle outreach, lead generation, discovery conversations, and sales for DuoKarma, translating business requirements into clear project scope.',
  },
  {
    number: '04',
    title: 'Client Communication & Business Development',
    description:
      'Manage ongoing client communication and business development, keeping stakeholders aligned across planning, milestones, and delivery.',
  },
  {
    number: '05',
    title: 'Day-to-Day Business Operations',
    description:
      'Handle and coordinate DuoKarma’s day-to-day business operations across project tracking, client onboarding, scheduling, and internal workflows.',
  },
] as const;

const MOIZ_CORE_EXPERTISE = [
  'Co-Founder of DuoKarma',
  'Software Engineer',
  'Full-Stack Web Developer',
  'AI Automation Developer',
  'SaaS & Product Developer',
  'Sales & Business Development Professional',
  'Company Operations Manager',
] as const;

const MOIZ_SALES_POINTS = [
  'Client acquisition and lead generation for custom software, web, SaaS, and automation engagements.',
  'Direct sales conversations that clarify business goals, scope, timelines, and operational fit.',
  'Ongoing client communication and business development from initial inquiry through project delivery.',
] as const;

const MOIZ_OPERATIONS_POINTS = [
  'Coordinating DuoKarma’s day-to-day business operations alongside co-founded engineering delivery.',
  'Structuring internal workflows, client onboarding, and milestone tracking across active projects.',
  'Connecting business requirements directly with engineering execution to keep delivery consistent.',
] as const;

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
                {founder.verifiedLinks?.length ? (
                  founder.verifiedLinks.map((link, idx) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.ariaLabel}
                      onClick={() =>
                        trackSeoEvent('founder_profile_click', {
                          founder_name: founder.name,
                          destination: link.platform,
                        })
                      }
                      className={
                        idx === 0
                          ? 'inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#FAF8F2] hover:bg-[#EFE9DC] text-[#111318] text-[13.5px] font-semibold transition-colors'
                          : 'inline-flex items-center gap-2 h-11 px-5 rounded-full border border-white/20 text-[13.5px] font-medium text-[#FAF8F2] hover:border-[#DFC8A2] hover:text-[#DFC8A2] transition-colors'
                      }
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight size={15} />
                    </a>
                  ))
                ) : (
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
                )}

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
                {founder.id === 'moiz' ? 'OVERVIEW' : 'LEADERSHIP & ENGINEERING FOCUS'}
              </div>
              <h2
                className="text-2xl sm:text-3xl font-normal text-[#191815]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {founder.id === 'moiz' ? 'Professional Introduction' : 'Role at DuoKarma'}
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

      {founder.id === 'moiz' && (
        <>
          <section className="px-[5%] py-14 sm:py-16 border-b border-[#DED6C5] bg-[#FAF7F0]">
            <div className="max-w-[1100px] mx-auto">
              <div className="mb-8">
                <div
                  className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  RESPONSIBILITIES
                </div>
                <h2
                  className="text-2xl sm:text-3xl font-normal text-[#191815]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  What I Do
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {MOIZ_WHAT_I_DO.map((item) => (
                  <div
                    key={item.number}
                    className="rounded-xl border border-[#DED6C5] bg-white p-6"
                  >
                    <div
                      className="text-[11px] uppercase tracking-[0.16em] text-[#8C6F47] mb-2"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {item.number}
                    </div>
                    <h3
                      className="text-[18px] font-normal text-[#191815] mb-2"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {item.title}
                    </h3>
                    <p className="text-[14px] leading-[1.68] text-[#575147] m-0">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="px-[5%] py-14 sm:py-16 border-b border-[#DED6C5]">
            <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <div
                    className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    DISCIPLINES
                  </div>
                  <h2
                    className="text-2xl sm:text-3xl font-normal text-[#191815]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    Core Expertise
                  </h2>
                </div>
                <p className="text-[15px] leading-[1.7] text-[#575147]">
                  Working across both software engineering and business leadership at DuoKarma,
                  Moiz Dheela contributes to product development, automation workflows, client
                  growth, and operational coordination.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  {MOIZ_CORE_EXPERTISE.map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center rounded-full border border-[#DED6C5] bg-[#FAF7F0] px-3.5 py-2 text-[13px] font-medium text-[#24221F]"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div>
                  <div
                    className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    TOOLS &amp; PLATFORMS
                  </div>
                  <h2
                    className="text-2xl sm:text-3xl font-normal text-[#191815]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    Technology Stack
                  </h2>
                </div>
                <p className="text-[15px] leading-[1.7] text-[#575147]">
                  Technologies used across DuoKarma’s production websites, web applications,
                  business management systems, and operational tools.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  {VERIFIED_TECHNOLOGIES.map((tech) => (
                    <div
                      key={tech.name}
                      className="rounded-xl border border-[#DED6C5] bg-white p-4"
                    >
                      <h3 className="text-[14.5px] font-semibold text-[#191815] mb-1">
                        {tech.name}
                      </h3>
                      <p className="text-[13px] leading-[1.55] text-[#575147] m-0">
                        {tech.usage}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="px-[5%] py-14 sm:py-16 border-b border-[#DED6C5] bg-[#FAF7F0]">
            <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-[#DED6C5] bg-white p-6 sm:p-7">
                <div
                  className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  GROWTH &amp; RELATIONSHIPS
                </div>
                <h2
                  className="text-2xl font-normal text-[#191815] mb-3"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Sales &amp; Business Development
                </h2>
                <p className="text-[14.5px] leading-[1.7] text-[#24221F] mb-4">
                  Alongside software development, Moiz manages client acquisition, lead generation,
                  sales, and client communication to connect businesses with practical technical
                  solutions from DuoKarma.
                </p>
                <ul className="space-y-2.5">
                  {MOIZ_SALES_POINTS.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[14px] leading-[1.6] text-[#575147]"
                    >
                      <CheckCircle2 size={16} className="text-[#8C6F47] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#DED6C5] bg-white p-6 sm:p-7">
                <div
                  className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-2"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  EXECUTION &amp; COORDINATION
                </div>
                <h2
                  className="text-2xl font-normal text-[#191815] mb-3"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Company Operations
                </h2>
                <p className="text-[14.5px] leading-[1.7] text-[#24221F] mb-4">
                  As Co-Founder, Moiz handles and coordinates DuoKarma’s day-to-day business
                  operations, supporting structured communication and reliable delivery across
                  company projects.
                </p>
                <ul className="space-y-2.5">
                  {MOIZ_OPERATIONS_POINTS.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[14px] leading-[1.6] text-[#575147]"
                    >
                      <CheckCircle2 size={16} className="text-[#8C6F47] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </>
      )}

      <section className="px-[5%] py-14 sm:py-16 bg-[#EFE9DC]/45">
        <div className="max-w-[1100px] mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              {founder.id === 'moiz' && (
                <div
                  className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-1.5"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  DUOKARMA PORTFOLIO
                </div>
              )}
              <h2
                className="text-2xl font-normal text-[#191815]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {founder.id === 'moiz'
                  ? 'Notable Projects at DuoKarma'
                  : 'Production Systems Delivered by DuoKarma'}
              </h2>
            </div>
            <Link
              to="/founders"
              className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#8C6F47] hover:text-[#191815]"
            >
              <ArrowLeft size={14} />
              <span>All Founders</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(founder.id === 'moiz' ? FOLIO_PROJECTS.slice(0, 6) : featuredWork).map((proj) => (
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
                <h3
                  className="text-lg font-medium text-[#191815] mb-1.5"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {proj.name}
                </h3>
                <p className="text-[13.5px] text-[#575147] line-clamp-2">{proj.overview}</p>
                {founder.id === 'moiz' && proj.demoUrl && (
                  <Link
                    to={proj.demoUrl}
                    className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#8C6F47] hover:text-[#191815]"
                  >
                    <span>Explore Demo</span>
                    <ArrowRight size={13} />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
