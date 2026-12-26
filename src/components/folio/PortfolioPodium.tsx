import React from 'react';

/**
 * Illuminated circular champagne-bronze 3D metallic pedestal and concentric
 * reflective studio ground beneath the layered Selected Work card stack.
 */
export const PortfolioPodium: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto w-[330px] sm:w-[460px] md:w-[540px] lg:w-[590px] h-[72px] sm:h-[92px]"
    >
      {/* Wide Ground Horizon Concentric Reflections */}
      <div
        className="absolute left-1/2 -translate-x-1/2 top-[2px] w-[142%] h-[94px] rounded-[50%] border border-[#D8B478]/20"
        style={{
          maskImage: 'linear-gradient(90deg, transparent 4%, black 26%, black 74%, transparent 96%)',
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 4%, black 26%, black 74%, transparent 96%)',
        }}
      />
      <div
        className="absolute left-1/2 -translate-x-1/2 -top-[8px] w-[178%] h-[118px] rounded-[50%] border border-[#C6A26A]/12"
        style={{
          maskImage: 'linear-gradient(90deg, transparent 6%, black 28%, black 72%, transparent 94%)',
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 6%, black 28%, black 72%, transparent 94%)',
        }}
      />

      {/* Ambient Ground Radial Golden & Purple Light Wash */}
      <div
        className="absolute left-1/2 -translate-x-1/2 -top-[18px] w-[132%] h-[112px] rounded-[50%]"
        style={{
          background:
            'radial-gradient(ellipse 58% 58% at 50% 42%, rgba(226, 186, 122, 0.34) 0%, rgba(168, 128, 72, 0.16) 44%, rgba(102, 66, 162, 0.10) 70%, transparent 90%)',
          filter: 'blur(10px)',
        }}
      />

      {/* Vertical Reflective Glint Pillar on Floor Beneath Plinth */}
      <div
        className="absolute left-1/2 -translate-x-1/2 top-[28px] w-[72%] h-[78px]"
        style={{
          background:
            'radial-gradient(ellipse 52% 82% at 50% 0%, rgba(238, 200, 140, 0.36) 0%, rgba(198, 156, 94, 0.13) 48%, transparent 84%)',
        }}
      />

      {/* 3D Extruded Metallic Cylindrical Base Wall */}
      <div
        className="relative mx-auto w-full h-[50px] sm:h-[62px]"
        style={{
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Cylindrical Bronze Skirt */}
        <div
          className="absolute inset-x-0 top-[14px] h-[32px] sm:h-[38px] rounded-b-[50%]"
          style={{
            background:
              'linear-gradient(90deg, #17120D 0%, #5B4327 14%, #AE8855 29%, #302418 46%, #BC965D 64%, #E0BD84 76%, #563F24 90%, #15100C 100%)',
            boxShadow:
              '0 16px 36px rgba(0, 0, 0, 0.94), inset 0 -5px 12px rgba(0, 0, 0, 0.86), inset 0 2px 8px rgba(255, 232, 192, 0.36)',
            borderBottom: '1.5px solid rgba(218, 178, 114, 0.56)',
          }}
        />

        {/* Top Chamfered Specular Lip & Elliptical Deck Surface */}
        <div
          className="absolute inset-x-0 top-0 h-[34px] sm:h-[40px] rounded-[50%] p-[1.5px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(164,126,72,0.45) 0%, #FFE8C2 22%, #C99F60 44%, #FFF3DC 56%, #E2BA7B 78%, rgba(154,118,68,0.45) 100%)',
            boxShadow:
              '0 0 26px rgba(235, 194, 128, 0.38), 0 -4px 18px rgba(226, 186, 122, 0.24)',
          }}
        >
          <div
            className="h-full w-full rounded-[50%]"
            style={{
              background:
                'radial-gradient(ellipse 68% 65% at 50% 42%, rgba(232, 194, 134, 0.36) 0%, rgba(74, 55, 34, 0.88) 54%, #17120D 100%)',
              boxShadow: 'inset 0 2px 8px rgba(255, 236, 200, 0.22)',
            }}
          />
        </div>

        {/* Crisp Horizontal Contact Shadow Line Right Under Front Cover Card */}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-[13px] sm:top-[15px] w-[72%] h-[9px] rounded-[50%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.92) 30%, rgba(0, 0, 0, 0.45) 75%, transparent 100%)',
          }}
        />
      </div>
    </div>
  );
};
