import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

const APPROACH_PILLARS = [
  {
    title: 'Reliable Engineering',
    description:
      'Software built to work reliably every day, thoroughly tested so your team never runs into surprises.',
  },
  {
    title: 'Scalable Architecture',
    description:
      'Clean foundations built to grow with your business—handling more users, new features, and heavier workloads smoothly.',
  },
  {
    title: 'Secure Systems',
    description:
      'Built-in user permissions, safe workflows, and strong data protection so your business information stays secure.',
  },
  {
    title: 'Maintainable Software',
    description:
      'Well-organized, clean code that makes future updates, fixes, and new features fast and straightforward.',
  },
  {
    title: 'Business-Focused Solutions',
    description:
      'Every screen and workflow is shaped around how your team actually works—no clutter, no unnecessary steps.',
  },
  {
    title: 'Long-Term Product Evolution',
    description:
      'Work directly with our founding engineers for ongoing support and updates as your business needs evolve.',
  },
];

export function About() {
  return (
    <section
      id="about"
      className="px-[5%] py-24 sm:py-28 lg:py-36 border-b border-[#252830]"
      style={{ background: '#15171C' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Header Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <Reveal>
              <Eyebrow accentColor="#B9A078">WHY DUOKARMA</Eyebrow>
              <h2
                className="mb-5 font-normal text-[#F3F2EE]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(30px, 3.6vw, 46px)',
                  lineHeight: 1.12,
                  letterSpacing: '-0.02em',
                }}
              >
                Our engineering approach.
              </h2>
              <p
                className="m-0 text-[15px] leading-[1.7] text-[#A2AAB7]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                DuoKarma is a software engineering and AI agency in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar. We partner directly from initial blueprint through long-term evolution.
              </p>
              <div className="mt-8 w-14 h-[2px] bg-[#B9A078]/70" />
            </Reveal>
          </div>

          {/* Right Ruled Architectural Pillar List (No Boxed Cards) */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2">
              {APPROACH_PILLARS.map((pillar, i) => (
                <Reveal key={pillar.title} delay={i * 0.05}>
                  <div className="py-7 border-t border-[#282B34] flex flex-col">
                    <h3
                      className="mb-2.5 text-[21px] font-normal text-[#F3F2EE] leading-[1.25]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {pillar.title}
                    </h3>
                    <p
                      className="m-0 text-[15px] leading-[1.7] text-[#C5CCD6]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {pillar.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
