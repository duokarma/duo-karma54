import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { INSIGHT_ARTICLES } from '@/data/seo-insights';
import { useSeoMeta } from '@/lib/seo';

export function InsightsIndexPage() {
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Blog',
          '@id': 'https://duokarma.com/insights#blog',
          name: 'DuoKarma Engineering Insights',
          url: 'https://duokarma.com/insights',
          publisher: { '@id': 'https://duokarma.com/#organization' },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://duokarma.com/' },
            { '@type': 'ListItem', position: 2, name: 'Insights', item: 'https://duokarma.com/insights' },
          ],
        },
      ],
    }),
    []
  );

  useSeoMeta({
    title: 'Engineering Insights & Guides | DuoKarma',
    description:
      'Practical guides on custom ERP/CRM systems, multi-branch operations portals, and AI business automation for Indian and global businesses.',
    canonicalPath: '/insights',
    robots: 'index, follow',
    jsonLd,
  });

  return (
    <MarketingShell>
      <section className="px-[5%] py-16 sm:py-24 bg-[#15171C] text-[#FAF8F2] border-b border-[#252830]">
        <div className="max-w-[1000px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#A2AAB7] mb-6"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <Link to="/" className="hover:text-[#DFC8A2]">
              Home
            </Link>
            <ChevronRight size={12} />
            <span className="text-[#DFC8A2]">Insights</span>
          </nav>

          <h1
            className="text-3xl sm:text-5xl font-normal tracking-[-0.025em]"
            style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.1 }}
          >
            Engineering &amp; Operations Insights
          </h1>
          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[680px]">
            Practical notes on replacing manual operational bottlenecks with custom software, ERP/CRM systems, and AI workflows.
          </p>
        </div>
      </section>

      <section className="px-[5%] py-16 sm:py-20">
        <div className="max-w-[1000px] mx-auto space-y-6">
          {INSIGHT_ARTICLES.map((article) => (
            <article
              key={article.slug}
              className="rounded-2xl border border-[#DED6C5] bg-white p-6 sm:p-8 hover:border-[#8C6F47] transition-colors"
            >
              <div
                className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-[#8C6F47] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span>{article.category}</span>
                <span className="text-[#9A9080]">·</span>
                <span className="text-[#575147]">{article.readTime}</span>
              </div>
              <h2
                className="text-2xl sm:text-3xl font-normal text-[#191815] mb-3"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                <Link to={`/insights/${article.slug}`} className="hover:text-[#8C6F47] transition-colors">
                  {article.title}
                </Link>
              </h2>
              <p className="text-[15px] leading-[1.7] text-[#575147] mb-5">{article.summary}</p>
              <Link
                to={`/insights/${article.slug}`}
                className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#8C6F47] hover:text-[#191815]"
              >
                <span>Read Article</span>
                <ArrowRight size={14} />
              </Link>
            </article>
          ))}
        </div>
      </section>
    </MarketingShell>
  );
}
