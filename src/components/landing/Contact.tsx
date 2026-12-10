import { Calendar, MessageCircle, Mail } from 'lucide-react';
import { COLORS } from './ui/theme';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

export function Contact() {
  return (
    <section style={{ padding: "120px 4% 100px", background: COLORS.bg }} id="contact">
      <Reveal>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <Eyebrow>Contact</Eyebrow>
          <h2
            style={{
              fontFamily: "'Fraunces', serif",
              fontWeight: 400,
              fontSize: "clamp(32px, 4vw, 56px)",
              color: COLORS.text,
              marginTop: 16,
              marginBottom: 16,
            }}
          >
            Let's build something exceptional.
          </h2>
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "clamp(15px, 1.5vw, 18px)",
              color: COLORS.secondary,
              maxWidth: 600,
              margin: '0 auto'
            }}
          >
            Takes about 2 minutes &bull; No sales pressure &bull; Free consultation
          </p>
        </div>
      </Reveal>

      <div style={{ maxWidth: 1280, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <Reveal delay={0.1}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 16,
            width: '100%',
            boxSizing: 'border-box',
          }}>
            {/* Strategy Call */}
            <a
              href="https://calendar.app.google/ycwYzWhqVRR6ZB3R9"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '18px 20px',
                borderRadius: 16,
                background: COLORS.card,
                border: `1px solid ${COLORS.line}`,
                textDecoration: 'none',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
              }}
            >
              <div style={{
                width: 42, height: 42, flexShrink: 0, borderRadius: 10,
                background: 'rgba(185,160,120,0.1)',
                border: `1px solid ${COLORS.line}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Calendar size={18} color={COLORS.accent} />
              </div>
              <div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.accent, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>Free · 20 min</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14.5, fontWeight: 600, color: COLORS.text }}>Book a Strategy Call</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: COLORS.secondary, marginTop: 1 }}>Google Meet · Direct discussion</div>
              </div>
            </a>

            {/* WhatsApp */}
            <a
              href="https://wa.me/919313846266"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '18px 20px',
                borderRadius: 16,
                background: COLORS.card,
                border: `1px solid ${COLORS.line}`,
                textDecoration: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s',
              }}
            >
              <div style={{
                width: 42, height: 42, flexShrink: 0, borderRadius: 10,
                background: 'rgba(37,211,102,0.1)',
                border: `1px solid ${COLORS.line}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <MessageCircle size={18} color="#25D366" />
              </div>
              <div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: '#25D366', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>Direct line</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14.5, fontWeight: 600, color: COLORS.text }}>WhatsApp Us</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: COLORS.secondary, marginTop: 1 }}>+91 93138 46266</div>
              </div>
            </a>

            {/* Email */}
            <a
              href="mailto:duokarma54@gmail.com"
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '18px 20px',
                borderRadius: 16,
                background: COLORS.card,
                border: `1px solid ${COLORS.line}`,
                textDecoration: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s',
              }}
            >
              <div style={{
                width: 42, height: 42, flexShrink: 0, borderRadius: 10,
                background: 'rgba(170,180,194,0.1)',
                border: `1px solid ${COLORS.line}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Mail size={18} color={COLORS.secondary} />
              </div>
              <div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.secondary, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>Inquiries</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14.5, fontWeight: 600, color: COLORS.text }}>Email Us</div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: COLORS.secondary, marginTop: 1 }}>duokarma54@gmail.com</div>
              </div>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
