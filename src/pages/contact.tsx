import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Globe, Mail, Phone } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { ORGANIZATION_ID, SITE_URL, WEBSITE_ID, useSeoMeta } from '@/lib/seo';
import { trackSeoEvent } from '@/lib/analytics';

export function ContactPage() {
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ContactPage',
          '@id': `${SITE_URL}/contact#webpage`,
          url: `${SITE_URL}/contact`,
          name: 'Contact DuoKarma | Custom Software & AI Engineering',
          description:
            'Contact DuoKarma — an independent software engineering and technology company based in Gandhinagar, Gujarat, India, co-founded by Hatim Suttar and Moiz Dheela.',
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORGANIZATION_ID },
          mainEntity: { '@id': ORGANIZATION_ID },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE_URL}/contact` },
          ],
        },
      ],
    }),
    []
  );

  useSeoMeta({
    title: 'Contact DuoKarma | Custom Software & AI Engineering',
    description:
      'Get in touch with DuoKarma in Gandhinagar, Gujarat, India to discuss custom software, SaaS platforms, web and mobile apps, ERP/CRM systems, or AI-powered automation.',
    canonicalPath: '/contact',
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
            <span className="text-[#DFC8A2]">Contact</span>
          </nav>

          <div
            className="text-[11px] uppercase tracking-[0.2em] text-[#B9A078] mb-3"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            GET IN TOUCH
          </div>
          <h1
            className="text-3xl sm:text-5xl font-normal tracking-[-0.025em] max-w-[740px]"
            style={{ fontFamily: "'Fraunces', serif", lineHeight: 1.1 }}
          >
            Start a Conversation with DuoKarma
          </h1>
          <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.7] text-[#C6CEDB] max-w-[660px]">
            Speak directly with DuoKarma co-founders Hatim Suttar and Moiz Dheela about custom software, web platforms, mobile applications, business management systems, or intelligent automation solutions.
          </p>
        </div>
      </section>

      <section className="px-[5%] py-12 sm:py-16 lg:py-20">
        <div className="max-w-[1000px] mx-auto flex justify-center">
          <div className="w-full max-w-[560px] rounded-2xl border border-[#DED6C5] bg-white p-6 sm:p-8 lg:p-10 space-y-6 shadow-[0_8px_30px_rgba(25,24,21,0.04)]">
            <div>
              <div
                className="text-[11px] uppercase tracking-[0.16em] text-[#8C6F47] mb-2"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                DIRECT CHANNELS
              </div>
              <h2
                className="text-2xl font-normal text-[#191815]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Official Business Contact
              </h2>
            </div>

            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <Mail size={18} className="text-[#8C6F47] shrink-0 mt-1" />
                <div>
                  <div className="text-[12px] uppercase tracking-[0.12em] text-[#6F685C]">Email</div>
                  <a
                    href="mailto:duokarma54@gmail.com"
                    onClick={() =>
                      trackSeoEvent('contact_click', { method: 'email', location: 'contact_page' })
                    }
                    className="text-lg font-medium text-[#191815] hover:text-[#8C6F47] break-all"
                  >
                    duokarma54@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone size={18} className="text-[#8C6F47] shrink-0 mt-1" />
                <div>
                  <div className="text-[12px] uppercase tracking-[0.12em] text-[#6F685C]">
                    Phone / WhatsApp
                  </div>
                  <a
                    href="tel:+919313846266"
                    onClick={() =>
                      trackSeoEvent('contact_click', { method: 'phone', location: 'contact_page' })
                    }
                    className="text-lg font-medium text-[#191815] hover:text-[#8C6F47]"
                  >
                    +91 9313846266
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Globe size={18} className="text-[#8C6F47] shrink-0 mt-1" />
                <div>
                  <div className="text-[12px] uppercase tracking-[0.12em] text-[#6F685C]">
                    Company Identity
                  </div>
                  <p className="text-[15px] text-[#24221F]">
                    DuoKarma is an independent technology and software company that builds custom software, web platforms, mobile applications, business management systems, and intelligent automation solutions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
