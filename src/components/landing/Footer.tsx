import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { DkMonogram } from '@/components/shared/DkMonogram';
import { useConsent } from '@/hooks/use-consent';

const PROJECT_TYPES = [
  'Web App',
  'CRM / ERP',
  'AI & Automation',
  'UI/UX',
  'Custom Software',
] as const;

const PAPER_GRAIN_BG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

function ArchitecturalLightBackdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(23, 22, 20, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(23, 22, 20, 0.03) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{ backgroundImage: PAPER_GRAIN_BG }}
      />
    </>
  );
}

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState<string>('Web App');
  const [summary, setSummary] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const subject = encodeURIComponent(`[DuoKarma Inquiry] ${projectType} — ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nWork Email: ${email.trim()}\nProject Type: ${projectType}\n\nProject Summary:\n${summary.trim() || '(No summary provided)'}`
    );
    window.location.href = `mailto:hello@duokarma.in?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <section
      id="footer"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden px-[5%] pt-16 sm:pt-24 pb-16 sm:pb-20 border-t border-[#E6E1D6]"
      style={{
        background: 'linear-gradient(180deg, #F6F4EF 0%, #FAF9F6 100%)',
        color: '#171614',
      }}
    >
      <ArchitecturalLightBackdrop />

      {/* Diffused warm champagne radial glow behind the inquiry card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 58% at 74% 48%, rgba(192, 166, 120, 0.08) 0%, rgba(192, 166, 120, 0.03) 50%, transparent 78%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column: Contact & Trust */}
          <div className="lg:col-span-5 pt-2">
            <div
              className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.2em] mb-5 text-[#8A7E6C] font-medium"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <span className="w-5 h-px bg-[#8A7E6C]/70" aria-hidden="true" />
              <span>START A CONVERSATION</span>
            </div>

            <h2
              id="contact-heading"
              className="m-0 font-normal tracking-[-0.025em] text-[#171614] mb-4"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(32px, 3.8vw, 48px)',
                lineHeight: 1.1,
              }}
            >
              Let&apos;s build something{' '}
              <span className="italic">extraordinary.</span>
            </h2>

            <p
              className="m-0 text-[14.5px] sm:text-[15px] max-w-[420px] leading-[1.65] text-[#524E47] mb-10"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Reach out to discuss your digital product, custom software, or AI vision. Our team responds within 24 hours.
            </p>

            {/* Info Rows */}
            <div className="border-t border-[#E6E1D6]">
              <div className="py-4 border-b border-[#E6E1D6]">
                <div
                  className="text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-1"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  EMAIL
                </div>
                <a
                  href="mailto:hello@duokarma.in"
                  className="text-[15.5px] font-medium text-[#171614] hover:text-[#7A5E39] transition-colors"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  hello@duokarma.in
                </a>
              </div>

              <div className="py-4 border-b border-[#E6E1D6]">
                <div
                  className="text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-1"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  LOCATION
                </div>
                <div
                  className="text-[15.5px] font-medium text-[#171614]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  India &amp; Global Delivery
                </div>
              </div>

              <div className="py-4 border-b border-[#E6E1D6]">
                <div
                  className="text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-1"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  RESPONSE TIME
                </div>
                <div
                  className="text-[15.5px] font-medium text-[#171614]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Within 1 business day
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div
              className="mt-7 flex flex-wrap items-center gap-3 text-[12.5px] text-[#8A7E6C]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#171614] transition-colors"
              >
                LinkedIn
              </a>
              <span aria-hidden="true" className="text-[#C8BFB0]">·</span>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#171614] transition-colors"
              >
                X (Twitter)
              </a>
              <span aria-hidden="true" className="text-[#C8BFB0]">·</span>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#171614] transition-colors"
              >
                Instagram
              </a>
            </div>
          </div>

          {/* Right Column: Elevated Inquiry Card */}
          <div className="lg:col-span-7">
            <div
              className="rounded-2xl bg-white p-6 sm:p-8 lg:p-10 border border-[rgba(23,22,20,0.07)] shadow-[0_24px_60px_-20px_rgba(23,22,20,0.12),0_4px_16px_-4px_rgba(23,22,20,0.04)]"
            >
              <div className="mb-7">
                <h3
                  className="m-0 text-[22px] sm:text-[25px] font-normal text-[#171614] tracking-[-0.02em]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Send an Inquiry
                </h3>
                <p
                  className="m-0 mt-1 text-[13px] text-[#524E47]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Tell us about your project.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-1.5"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    YOUR NAME
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (submitted) setSubmitted(false);
                    }}
                    placeholder="Enter your full name"
                    className="w-full bg-transparent border-0 border-b border-[#E6E1D6] focus:border-[#171614] py-2.5 text-[14.5px] text-[#171614] placeholder:text-[#A39B8F] focus:outline-none transition-colors"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-1.5"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    WORK EMAIL
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (submitted) setSubmitted(false);
                    }}
                    placeholder="name@company.com"
                    className="w-full bg-transparent border-0 border-b border-[#E6E1D6] focus:border-[#171614] py-2.5 text-[14.5px] text-[#171614] placeholder:text-[#A39B8F] focus:outline-none transition-colors"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  />
                </div>

                <div>
                  <div
                    className="text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-2.5"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    PROJECT TYPE
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PROJECT_TYPES.map((type) => {
                      const active = projectType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setProjectType(type)}
                          className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#171614] text-[#FAF9F6] border border-[#171614]'
                              : 'bg-transparent text-[#524E47] border border-[#E6E1D6] hover:border-[#8A7E6C] hover:text-[#171614]'
                          }`}
                          style={{ fontFamily: "'Inter', sans-serif" }}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-summary"
                    className="block text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-1.5"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    PROJECT SUMMARY
                  </label>
                  <textarea
                    id="inquiry-summary"
                    rows={3}
                    value={summary}
                    onChange={(e) => {
                      setSummary(e.target.value);
                      if (submitted) setSubmitted(false);
                    }}
                    placeholder="Tell us briefly about what you want to build..."
                    className="w-full bg-transparent border-0 border-b border-[#E6E1D6] focus:border-[#171614] py-2.5 text-[14.5px] text-[#171614] placeholder:text-[#A39B8F] focus:outline-none resize-y transition-colors"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  />
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-full bg-[#171614] hover:bg-[#2B2925] text-[#FAF9F6] text-[14px] font-medium transition-colors cursor-pointer"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Send Inquiry →
                  </button>
                </div>

                {submitted && (
                  <p className="m-0 text-[12.5px] text-[#524E47] text-center">
                    Opening your email client to send this inquiry to{' '}
                    <span className="font-medium text-[#171614]">hello@duokarma.in</span>.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FooterBar() {
  const { openPreferences } = useConsent();
  const [notesEmail, setNotesEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!notesEmail.trim()) return;
    setSubscribed(true);
    setNotesEmail('');
  };

  return (
    <footer
      className="relative overflow-hidden px-[5%] pt-0 pb-24 md:pb-14"
      style={{
        background: '#FAF9F6',
        color: '#171614',
      }}
    >
      <ArchitecturalLightBackdrop />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        {/* Centered Studio Divider */}
        <div className="relative flex items-center justify-center py-6">
          <div className="w-full h-px bg-[#E6E1D6]" aria-hidden="true" />
          <span
            className="absolute px-4 bg-[#FAF9F6] text-[10px] uppercase tracking-[0.26em] text-[#8A7E6C]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            DUOKARMA — STUDIO
          </span>
        </div>

        {/* Footer Grid */}
        <div className="pt-8 pb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-8">
            <div>
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 text-[#171614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A7E6C] rounded-sm"
              >
                <DkMonogram className="w-7 h-6 shrink-0" />
                <span
                  style={{ fontFamily: "'Fraunces', serif" }}
                  className="text-[1.35rem] font-normal tracking-[-0.02em] text-[#171614]"
                >
                  DuoKarma
                </span>
              </Link>
              <p
                className="mt-4 text-[13px] leading-[1.6] text-[#524E47] max-w-[270px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Engineering digital products &amp; intelligent systems built for real-world operations.
              </p>
            </div>

            <div
              className="text-[12px] text-[#8A7E6C]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              © 2026 DuoKarma. All rights reserved.
            </div>
          </div>

          {/* CAPABILITIES */}
          <div className="lg:col-span-2">
            <div
              className="text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-4"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              CAPABILITIES
            </div>
            <ul className="list-none p-0 m-0 space-y-2.5 text-[13px]" style={{ fontFamily: "'Inter', sans-serif" }}>
              <li><a href="/#services" className="text-[#171614] hover:text-[#7A5E39] transition-colors">Custom Software</a></li>
              <li><a href="/#services" className="text-[#171614] hover:text-[#7A5E39] transition-colors">CRM &amp; ERP Systems</a></li>
              <li><a href="/#services" className="text-[#171614] hover:text-[#7A5E39] transition-colors">AI &amp; Automation</a></li>
              <li><a href="/#services" className="text-[#171614] hover:text-[#7A5E39] transition-colors">Web Applications</a></li>
              <li><a href="/#services" className="text-[#171614] hover:text-[#7A5E39] transition-colors">Backend &amp; API</a></li>
            </ul>
          </div>

          {/* RESOURCES */}
          <div className="lg:col-span-2">
            <div
              className="text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-4"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              RESOURCES
            </div>
            <ul className="list-none p-0 m-0 space-y-2.5 text-[13px]" style={{ fontFamily: "'Inter', sans-serif" }}>
              <li><Link to="/work" className="text-[#171614] hover:text-[#7A5E39] transition-colors">Selected Work</Link></li>
              <li><a href="/#work" className="text-[#171614] hover:text-[#7A5E39] transition-colors">Products</a></li>
              <li><a href="/#process" className="text-[#171614] hover:text-[#7A5E39] transition-colors">Process</a></li>
              <li><Link to="/about" className="text-[#171614] hover:text-[#7A5E39] transition-colors">About</Link></li>
              <li><Link to="/founders" className="text-[#171614] hover:text-[#7A5E39] transition-colors">Founders</Link></li>
              <li><a href="/#collaborate" className="text-[#171614] hover:text-[#7A5E39] transition-colors">Careers</a></li>
            </ul>
          </div>

          {/* OFFICES */}
          <div className="lg:col-span-2">
            <div
              className="text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-4"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              OFFICES
            </div>
            <ul className="list-none p-0 m-0 space-y-2.5 text-[13px]" style={{ fontFamily: "'Inter', sans-serif" }}>
              <li className="text-[#171614]">Gandhinagar, India</li>
              <li className="text-[#171614]">Remote Global Delivery</li>
              <li>
                <a href="/#footer" className="text-[#171614] hover:text-[#7A5E39] transition-colors">
                  Schedule a Call
                </a>
              </li>
            </ul>
          </div>

          {/* STAY UPDATED */}
          <div className="lg:col-span-2 flex flex-col justify-between gap-6">
            <div>
              <div
                className="text-[10.5px] uppercase tracking-[0.18em] text-[#8A7E6C] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                STAY UPDATED
              </div>
              <form onSubmit={handleSubscribe} className="border-b border-[#E6E1D6] focus-within:border-[#171614] pb-2 transition-colors">
                <input
                  type="email"
                  required
                  value={notesEmail}
                  onChange={(e) => {
                    setNotesEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="Email address"
                  aria-label="Email for Studio Notes"
                  className="w-full bg-transparent border-0 p-0 mb-2 text-[13px] text-[#171614] placeholder:text-[#A39B8F] focus:outline-none"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                />
                <button
                  type="submit"
                  className="text-[12.5px] font-medium text-[#171614] hover:text-[#7A5E39] transition-colors cursor-pointer"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Join Studio Notes →
                </button>
              </form>
              {subscribed && (
                <p className="mt-2 mb-0 text-[11.5px] text-[#524E47]">
                  Subscribed to Studio Notes.
                </p>
              )}
              <div className="mt-4 flex items-center gap-2 text-[12px] text-[#524E47]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                <span>Systems Operational — 2026</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-5 border-t border-[#E6E1D6] flex flex-wrap items-center justify-end gap-4 sm:gap-6 text-[12px] text-[#8A7E6C]">
          <Link
            to="/privacy-policy"
            className="hover:text-[#171614] transition-colors"
          >
            Privacy Policy
          </Link>
          <span aria-hidden="true" className="text-[#D4CEC2]">·</span>
          <Link
            to="/cookie-policy"
            className="hover:text-[#171614] transition-colors"
          >
            Cookie Policy
          </Link>
          <span aria-hidden="true" className="text-[#D4CEC2]">·</span>
          <button
            type="button"
            onClick={openPreferences}
            className="hover:text-[#171614] transition-colors cursor-pointer"
          >
            Cookie Preferences
          </button>
        </div>
      </div>
    </footer>
  );
}

export function Footer() {
  return (
    <>
      <ContactSection />
      <FooterBar />
    </>
  );
}
