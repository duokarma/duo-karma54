import { Suspense, lazy, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { getInsightBySlug } from '@/data/seo-insights';
import { OG_IMAGE_URL, ORGANIZATION_ID, SITE_URL, useSeoMeta } from '@/lib/seo';

const NotFoundPage = lazy(() =>
  import('@/pages/not-found').then((m) => ({ default: m.NotFoundPage }))
);

export function InsightsDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const article = getInsightBySlug(slug);

  const jsonLd = useMemo(() => {
    if (!article) return null;
    const url = `${SITE_URL}/insights/${article.slug}`;
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': `${url}#article`,
          headline: article.title,
          description: article.metaDescription,
          datePublished: article.publishedAt,
          dateModified: article.publishedAt,
          url,
          image: OG_IMAGE_URL,
          author: { '@id': ORGANIZATION_ID },
          publisher: { '@id': ORGANIZATION_ID },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Insights', item: `${SITE_URL}/insights` },
            { '@type': 'ListItem', position: 3, name: article.title, item: url },
          ],
        },
      ],
    };
  }, [article]);

  useSeoMeta(
    article
      ? {
          title: article.metaTitle,
          description: article.metaDescription,
          canonicalPath: `/insights/${article.slug}`,
          robots: 'index, follow',
          ogType: 'article',
          jsonLd,
        }
      : {
          title: 'Article Not Found | DuoKarma',
          description: 'The requested article could not be found.',
          robots: 'noindex, nofollow',
        }
  );

  if (!article) {
    return (
      <Suspense fallback={null}>
        <NotFoundPage />
      </Suspense>
    );
  }

  return (
    <MarketingShell>
      <article>
        <header className="px-[5%] py-14 sm:py-20 bg-[#15171C] text-[#FAF8F2] border-b border-[#252830]">
          <div className="max-w-[820px] mx-auto">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#A2AAB7] mb-6"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <Link to="/" className="hover:text-[#DFC8A2]">
                Home
              </Link>
              <ChevronRight size={12} />
              <Link to="/insights" className="hover:text-[#DFC8A2]">
                Insights
              </Link>
            </nav>

            <div
              className="text-[11px] uppercase tracking-[0.16em] text-[#B9A078] mb-3"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {article.category} · {article.readTime}
            </div>
            <h1
              className="text-3xl sm:text-4xl font-normal tracking-[-0.02em]"
              style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.15 }}
            >
              {article.title}
            </h1>
            <p className="mt-5 text-[16px] sm:text-[17.5px] leading-[1.7] text-[#C6CEDB]">
              {article.summary}
            </p>
          </div>
        </header>

        <div className="px-[5%] py-14 sm:py-20">
          <div className="max-w-[820px] mx-auto space-y-10">
            {article.sections.map((section) => (
              <section key={section.heading} className="space-y-4">
                <h2
                  className="text-2xl font-normal text-[#191815]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {section.heading}
                </h2>
                {section.paragraphs.map((p) => (
                  <p key={p} className="text-[15.5px] leading-[1.78] text-[#24221F]">
                    {p}
                  </p>
                ))}
              </section>
            ))}

            <div className="pt-8 border-t border-[#DED6C5] flex flex-wrap items-center justify-between gap-4">
              <Link
                to="/insights"
                className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#8C6F47] hover:text-[#191815]"
              >
                <ArrowLeft size={15} />
                <span>All Insights</span>
              </Link>

              <div className="flex flex-wrap items-center gap-3">
                {article.relatedWorkPath && article.relatedWorkLabel && (
                  <Link
                    to={article.relatedWorkPath}
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-[#8C6F47] text-[#8C6F47] text-[13.5px] font-medium hover:bg-[#8C6F47] hover:text-[#FAF8F2] transition-colors"
                  >
                    <span>{article.relatedWorkLabel}</span>
                    <ArrowRight size={14} />
                  </Link>
                )}
                <Link
                  to={article.relatedServicePath}
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#15171C] text-[#FAF8F2] text-[13.5px] font-medium hover:bg-[#2A2D36] transition-colors"
                >
                  <span>{article.relatedServiceLabel}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>
    </MarketingShell>
  );
}
