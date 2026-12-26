import React from 'react';

interface PortfolioBackdropProps {
  parallaxX?: number;
  parallaxY?: number;
}

/**
 * Multi-layered dark obsidian, champagne-gold, and subtle violet atmosphere
 * featuring the faint oversized DUOKARMA watermark, CAD hairlines, corner obsidian
 * rock silhouettes, and sculptural 3D brushed-metallic ribbons.
 */
export const PortfolioBackdrop: React.FC<PortfolioBackdropProps> = ({
  parallaxX = 0,
  parallaxY = 0,
}) => {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* 1. Deep Obsidian Base & Directional Studio Illumination */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 54% at 24% 34%, rgba(197, 164, 109, 0.05) 0%, transparent 65%), radial-gradient(ellipse 46% 42% at 62% 46%, rgba(118, 76, 186, 0.24) 0%, rgba(74, 42, 128, 0.10) 48%, transparent 74%), radial-gradient(ellipse 88% 36% at 50% 94%, rgba(92, 56, 148, 0.18) 0%, rgba(16, 12, 24, 0.42) 55%, transparent 82%), #050507',
        }}
      />

      {/* 2. Subtle Architectural CAD Grid */}
      <div
        className="absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.024) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.022) 1px, transparent 1px)',
          backgroundSize: '132px 132px',
          maskImage:
            'radial-gradient(ellipse 90% 85% at 50% 48%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.2) 85%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 85% at 50% 48%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.2) 85%, transparent 100%)',
        }}
      />

      {/* 3. Subtle Fine CAD Orbital Ring & Sparse Dust Sparks */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <circle
          cx="1180"
          cy="140"
          r="590"
          fill="none"
          stroke="rgba(224, 198, 152, 0.075)"
          strokeWidth="1"
        />
        <circle
          cx="1180"
          cy="140"
          r="420"
          fill="none"
          stroke="rgba(160, 126, 214, 0.05)"
          strokeWidth="0.9"
        />
        <circle cx="242" cy="148" r="1.1" fill="rgba(245, 224, 184, 0.35)" />
        <circle cx="758" cy="176" r="1" fill="rgba(245, 224, 184, 0.28)" />
        <circle cx="628" cy="396" r="1.2" fill="rgba(210, 178, 245, 0.32)" />
        <circle cx="946" cy="492" r="1.1" fill="rgba(245, 224, 184, 0.28)" />
        <circle cx="486" cy="242" r="0.9" fill="rgba(255, 255, 255, 0.22)" />
        <circle cx="1186" cy="564" r="1" fill="rgba(210, 178, 245, 0.26)" />
      </svg>

      {/* 4. Oversized Faint DUOKARMA Editorial Watermark */}
      <div
        className="hidden md:flex absolute right-[-0.5%] top-[23%] lg:top-[23.5%] z-[2] items-center justify-end"
        style={{
          transform: `translate3d(${(parallaxX * -4).toFixed(1)}px, ${(parallaxY * -3).toFixed(1)}px, 0)`,
          transition: 'transform 160ms ease-out',
        }}
      >
        <span
          className="uppercase font-medium tracking-[0.018em] leading-[0.86] whitespace-nowrap"
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: 'clamp(76px, 9.8vw, 146px)',
            background:
              'linear-gradient(180deg, rgba(244, 236, 224, 0.13) 0%, rgba(214, 200, 182, 0.085) 55%, rgba(162, 148, 136, 0.04) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            maskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.98) 32%, rgba(0,0,0,0.82) 82%, rgba(0,0,0,0.4) 100%)',
            WebkitMaskImage:
              'linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.98) 32%, rgba(0,0,0,0.82) 82%, rgba(0,0,0,0.4) 100%)',
          }}
        >
          DUOKARMA
        </span>
      </div>

      {/* 5. Sculptural 3D Metallic Ribbon Assembly */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 z-[4] h-full w-full"
        style={{
          transform: `translate3d(${(parallaxX * 7).toFixed(1)}px, ${(parallaxY * 5).toFixed(1)}px, 0)`,
          transition: 'transform 180ms ease-out',
        }}
      >
        <defs>
          {/* Ultra-fine satin anodized metal micro-grain */}
          <filter id="dk-ribbon-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.95"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.78  0 0 0 0 0.65  0 0 0 0 0.45  0 0 0 0.055 0"
              in="noise"
              result="goldGrain"
            />
            <feComposite in="goldGrain" in2="SourceAlpha" operator="in" result="clippedGrain" />
            <feBlend in="SourceGraphic" in2="clippedGrain" mode="screen" />
          </filter>

          {/* Soft glow filters */}
          <filter id="dk-gold-rim-glow" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="4.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="dk-purple-aura-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="30" />
          </filter>

          {/* Upper Sweeping Arch Dark Satin Metal Gradient */}
          <linearGradient id="dk-ribbon-arch-body" x1="42%" y1="66%" x2="96%" y2="12%">
            <stop offset="0%" stopColor="#070609" />
            <stop offset="30%" stopColor="#120F15" />
            <stop offset="56%" stopColor="#1D1720" />
            <stop offset="80%" stopColor="#2A2128" />
            <stop offset="93%" stopColor="#1E181D" />
            <stop offset="100%" stopColor="#0D0B0E" />
          </linearGradient>

          {/* Subtle Violet Crest Iridescence inside Upper Arch */}
          <linearGradient id="dk-ribbon-arch-sheen" x1="72%" y1="28%" x2="98%" y2="14%">
            <stop offset="0%" stopColor="rgba(130, 92, 198, 0.0)" />
            <stop offset="54%" stopColor="rgba(148, 108, 214, 0.24)" />
            <stop offset="84%" stopColor="rgba(218, 182, 128, 0.18)" />
            <stop offset="100%" stopColor="rgba(20, 16, 22, 0.0)" />
          </linearGradient>

          {/* Lower Sweeping Diagonal Metallic Blade */}
          <linearGradient id="dk-ribbon-blade-body" x1="38%" y1="74%" x2="98%" y2="26%">
            <stop offset="0%" stopColor="#060508" />
            <stop offset="28%" stopColor="#100D0D" />
            <stop offset="52%" stopColor="#211A14" />
            <stop offset="72%" stopColor="#131011" />
            <stop offset="88%" stopColor="#2B211A" />
            <stop offset="100%" stopColor="#0E0B0A" />
          </linearGradient>

          {/* Luminous Champagne Rim Gradient */}
          <linearGradient id="dk-ribbon-gold-rim" x1="34%" y1="74%" x2="98%" y2="14%">
            <stop offset="0%" stopColor="rgba(198, 158, 96, 0.06)" />
            <stop offset="32%" stopColor="#C9A062" />
            <stop offset="56%" stopColor="#FFF0D4" />
            <stop offset="78%" stopColor="#E7C48B" />
            <stop offset="94%" stopColor="#B88E52" />
            <stop offset="100%" stopColor="rgba(160, 120, 66, 0.45)" />
          </linearGradient>

          <linearGradient id="dk-ribbon-blade-rim" x1="42%" y1="68%" x2="100%" y2="22%">
            <stop offset="0%" stopColor="rgba(216, 180, 122, 0.0)" />
            <stop offset="30%" stopColor="#C49A5E" />
            <stop offset="62%" stopColor="#FFF0D6" />
            <stop offset="86%" stopColor="#DAB377" />
            <stop offset="100%" stopColor="#9C7540" />
          </linearGradient>
        </defs>

        {/* Soft Purple Studio Horizon Aura tucked above Upper Ribbon Arch */}
        <ellipse
          cx="930"
          cy="445"
          rx="300"
          ry="130"
          fill="rgba(132, 84, 210, 0.28)"
          filter="url(#dk-purple-aura-blur)"
        />

        {/* Upper Ribbon Arch (sleeker silhouette leaving DUOKARMA prominently visible) */}
        <g filter="url(#dk-ribbon-grain)">
          <path
            d="M 595 570 C 710 365, 965 145, 1365 106 C 1418 101, 1458 108, 1468 122 L 1468 192 C 1422 178, 1352 172, 1285 180 C 995 215, 775 408, 668 585 Z"
            fill="url(#dk-ribbon-arch-body)"
          />
          <path
            d="M 595 570 C 710 365, 965 145, 1365 106 C 1418 101, 1458 108, 1468 122 L 1468 172 C 1396 158, 1308 158, 1236 168 C 962 208, 760 392, 650 576 Z"
            fill="url(#dk-ribbon-arch-sheen)"
          />
        </g>

        {/* Luminous Champagne Specular Top Rim along Upper Arch */}
        <path
          d="M 632 512 C 745 322, 988 142, 1366 106 C 1415 101, 1454 108, 1468 119"
          fill="none"
          stroke="rgba(246, 214, 158, 0.44)"
          strokeWidth="5.5"
          filter="url(#dk-gold-rim-glow)"
        />
        <path
          d="M 632 512 C 745 322, 988 142, 1366 106 C 1415 101, 1454 108, 1468 119"
          fill="none"
          stroke="url(#dk-ribbon-gold-rim)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Soft cast shadow underneath the Lower Foreground Ribbon Blade */}
        <path
          d="M 655 645 C 855 446, 1130 296, 1468 242 L 1468 386 C 1195 430, 965 556, 818 698 Z"
          fill="rgba(4, 3, 6, 0.78)"
        />

        {/* Lower Sweeping Diagonal Metallic Blade */}
        <g filter="url(#dk-ribbon-grain)">
          <path
            d="M 655 632 C 842 442, 1110 288, 1468 228 L 1468 342 C 1192 390, 965 512, 815 674 Z"
            fill="url(#dk-ribbon-blade-body)"
          />
          {/* Subtle inner beveled crease catching bronze sheen */}
          <path
            d="M 690 632 C 878 450, 1132 308, 1468 250 L 1468 282 C 1164 336, 932 468, 765 644 Z"
            fill="rgba(222, 186, 130, 0.055)"
          />
        </g>

        {/* Crisp Glowing Top Bevel Specular Line on Lower Ribbon Blade */}
        <path
          d="M 662 624 C 846 438, 1112 287, 1468 228"
          fill="none"
          stroke="rgba(244, 210, 152, 0.40)"
          strokeWidth="5"
          filter="url(#dk-gold-rim-glow)"
        />
        <path
          d="M 662 624 C 846 438, 1112 287, 1468 228"
          fill="none"
          stroke="url(#dk-ribbon-blade-rim)"
          strokeWidth="2.0"
          strokeLinecap="round"
        />

        {/* Lower beveled dark-gold hairline lip along bottom edge of lower blade */}
        <path
          d="M 815 674 C 965 512, 1192 390, 1468 342"
          fill="none"
          stroke="rgba(168, 132, 82, 0.22)"
          strokeWidth="1.1"
        />
      </svg>

      {/* 6. Reflective Horizon Floor Depth Band */}
      <div
        className="absolute inset-x-0 bottom-0 z-[5] h-[220px] sm:h-[260px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,5,7,0) 0%, rgba(12, 9, 17, 0.72) 52%, rgba(4, 4, 6, 0.96) 100%)',
        }}
      />

      {/* 7. Bottom-Left & Bottom-Right Faceted Obsidian Rock Silhouettes with Violet Rim Light */}
      <svg
        viewBox="0 0 360 150"
        preserveAspectRatio="none"
        className="hidden sm:block absolute bottom-0 left-0 z-[7] h-[88px] md:h-[110px] lg:h-[124px] w-[200px] md:w-[270px] lg:w-[330px]"
      >
        <defs>
          <linearGradient id="dk-rock-left-fill" x1="0%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#1E1629" />
            <stop offset="42%" stopColor="#0C0A0F" />
            <stop offset="100%" stopColor="#040406" />
          </linearGradient>
          <linearGradient id="dk-rock-left-rim" x1="0%" y1="0%" x2="100%" y2="60%">
            <stop offset="0%" stopColor="rgba(168, 128, 224, 0.62)" />
            <stop offset="65%" stopColor="rgba(128, 96, 178, 0.25)" />
            <stop offset="100%" stopColor="rgba(198, 164, 109, 0.08)" />
          </linearGradient>
        </defs>
        <path
          d="M 0 150 L 0 28 L 28 38 L 62 24 L 94 52 L 138 64 L 182 88 L 228 106 L 286 132 L 348 150 Z"
          fill="url(#dk-rock-left-fill)"
        />
        <path
          d="M 0 28 L 28 38 L 62 24 L 94 52 L 138 64 L 182 88 L 228 106"
          fill="none"
          stroke="url(#dk-rock-left-rim)"
          strokeWidth="1.5"
        />
        <path
          d="M 28 38 L 48 92 L 0 112 Z M 62 24 L 98 84 L 54 96 Z M 94 52 L 154 114 L 106 118 Z"
          fill="rgba(148, 112, 206, 0.09)"
        />
      </svg>

      <svg
        viewBox="0 0 360 150"
        preserveAspectRatio="none"
        className="hidden sm:block absolute bottom-0 right-0 z-[7] h-[84px] md:h-[106px] lg:h-[120px] w-[190px] md:w-[250px] lg:w-[310px]"
      >
        <defs>
          <linearGradient id="dk-rock-right-fill" x1="100%" y1="0%" x2="20%" y2="100%">
            <stop offset="0%" stopColor="#1D1628" />
            <stop offset="48%" stopColor="#0B0A0E" />
            <stop offset="100%" stopColor="#040406" />
          </linearGradient>
          <linearGradient id="dk-rock-right-rim" x1="100%" y1="0%" x2="0%" y2="60%">
            <stop offset="0%" stopColor="rgba(176, 136, 232, 0.62)" />
            <stop offset="65%" stopColor="rgba(130, 96, 182, 0.25)" />
            <stop offset="100%" stopColor="rgba(198, 164, 109, 0.08)" />
          </linearGradient>
        </defs>
        <path
          d="M 360 150 L 360 22 L 326 36 L 288 30 L 252 58 L 210 74 L 166 96 L 116 118 L 48 140 L 10 150 Z"
          fill="url(#dk-rock-right-fill)"
        />
        <path
          d="M 360 22 L 326 36 L 288 30 L 252 58 L 210 74 L 166 96 L 116 118"
          fill="none"
          stroke="url(#dk-rock-right-rim)"
          strokeWidth="1.5"
        />
        <path
          d="M 326 36 L 298 92 L 352 108 Z M 288 30 L 256 88 L 296 98 Z M 252 58 L 194 114 L 244 118 Z"
          fill="rgba(148, 112, 206, 0.09)"
        />
      </svg>
    </div>
  );
};
