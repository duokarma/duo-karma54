import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import {
  FOUNDER_PROFILES_LIST,
  LEADERSHIP_FAQS,
  buildFoundersIndexJsonLd,
} from '@/data/founders';
import { useSeoMeta } from '@/lib/seo';
import { trackSeoEvent } from '@/lib/analytics';

export function FoundersIndexPage() {
  const jsonLd = useMemo(() => buildFoundersIndexJsonLd(), []);

  useSeoMeta({
    title: 'Hatim Suttar & Moiz Dheela — Co-Founders of DuoKarma | Independent Technology & Software Company',
    description:
      'Hatim Suttar and Moiz Dheela are the Co-Founders of DuoKarma, an independent technology and software company. Both actively contribute to software engineering, product development, and technical architecture.',
    canonicalPath: '/founders',
    robots: 'index, follow',
    jsonLd,
  });

  return (
    <MarketingShell>
      <section className="px-[5%] py-16 sm:py-24 bg-[#15171C] text-[#FAF8F2] border-b border-[#252830]">
        <div className="max-w-[1100px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#A2AAB7] mb-6"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <Link to="/" className="hover:text-[#DFC8A2]">
              Home
            </Link>
            <ChevronRight size={12} />
            <span className="text-[#DFC8A2]">Founders</span>
          </nav>

          <h1
            className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] max-w-[780px]"
            style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.1 }}
          >
            Hatim Suttar &amp; Moiz Dheela &mdash; Co-Founders of DuoKarma
          </h1>
          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[700px]">
            Hatim Suttar and Moiz Dheela are the Co-Founders of DuoKarma, an independent technology and software company building custom software, web platforms, mobile applications, business management systems, and intelligent automation solutions.
          </p>
        </div>
      </section>

      <section className="px-[5%] py-16 sm:py-24 border-b border-[#DED6C5]">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {FOUNDER_PROFILES_LIST.map((founder) => (
            <article
              key={founder.id}
              className="rounded-2xl border border-[#DED6C5] bg-white p-6 sm:p-8 flex flex-col"
            >
              <div className="flex items-center gap-5 mb-6">
                <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-full p-1.5 border border-[#8C6F47]/35 bg-[#FAF7F0]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#181715]">
                    <img
                      src={founder.image}
                      alt={founder.alt}
                      width={112}
                      height={112}
                      loading="eager"
                      className="w-full h-full object-cover object-top scale-[1.04]"
                    />
                  </div>
                </div>

                <div>
                  <div
                    className="text-[11px] uppercase tracking-[0.16em] text-[#8C6F47] mb-1"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {founder.chapter} · {founder.fullRole}
                  </div>
                  <h2
                    className="text-2xl sm:text-3xl font-normal text-[#191815]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    <Link
                      to={founder.profilePath}
                      className="hover:text-[#8C6F47] transition-colors"
                    >
                      {founder.name}
                    </Link>
                  </h2>
                </div>
              </div>

              <p className="text-[15px] leading-[1.7] text-[#24221F] mb-5">
                {founder.extendedBio}
              </p>

              <ul className="space-y-2 mb-7 flex-1">
                {founder.focusAreas.map((area) => (
                  <li key={area} className="text-[14px] text-[#575147] flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8C6F47] mt-2 shrink-0" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-5 border-t border-[#DED6C5] flex flex-wrap items-center justify-between gap-3">
                <Link
                  to={founder.profilePath}
                  className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#8C6F47] hover:text-[#191815] transition-colors"
                >
                  <span>View Founder Profile</span>
                  <ArrowRight size={14} />
                </Link>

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
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#575147] hover:text-[#191815] transition-colors"
                >
                  <span>{founder.externalPlatform} Profile</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="px-[5%] py-14 sm:py-16 border-b border-[#DED6C5] bg-[#FAF7F0]">
        <div className="max-w-[1100px] mx-auto">
          <div className="mb-8">
            <div
              className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-1.5"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              LEADERSHIP CLARITY
            </div>
            <h2
              className="text-2xl sm:text-3xl font-normal text-[#191815]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Frequently Asked Questions About DuoKarma&apos;s Co-Founders
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {LEADERSHIP_FAQS.map((item) => (
              <div
                key={item.question}
                className="rounded-xl border border-[#DED6C5] bg-white p-5 sm:p-6"
              >
                <h3
                  className="text-[18px] font-normal text-[#191815] mb-2"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {item.question}
                </h3>
                <p className="text-[14.5px] leading-[1.68] text-[#575147] m-0">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-[5%] py-14 sm:py-16 bg-[#EFE9DC]/45">
        <div className="max-w-[1100px] mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <div
                className="text-[11px] uppercase tracking-[0.18em] text-[#8C6F47] mb-1.5"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                DUOKARMA CAPABILITIES
              </div>
              <h2
                className="text-2xl font-normal text-[#191815]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Software &amp; Engineering Capabilities
              </h2>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#8C6F47] hover:text-[#191815]"
            >
              <span>Visit DuoKarma Homepage</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              'Custom Software & Web Platforms',
              'Mobile Applications & PWAs',
              'Business Management, ERP & CRM Systems',
              'Intelligent Automation Solutions',
            ].map((title) => (
              <Link
                key={title}
                to="/#work"
                className="rounded-xl border border-[#DED6C5] bg-white p-4 hover:border-[#8C6F47] transition-colors"
              >
                <div className="text-[14.5px] font-semibold text-[#191815]">{title}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
