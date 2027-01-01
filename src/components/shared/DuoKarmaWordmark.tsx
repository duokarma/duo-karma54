import type { CSSProperties } from 'react';

/**
 * Seasonal toggle for the Christmas edition of the DuoKarma wordmark.
 * Set to `false` after the holiday season to restore the original typography.
 */
export const IS_CHRISTMAS_SEASON = false;

interface DuoKarmaWordmarkProps {
  variant?: 'header' | 'silk';
  className?: string;
  style?: CSSProperties;
}

export function DuoKarmaWordmark({
  variant = 'header',
  className = '',
  style,
}: DuoKarmaWordmarkProps) {
  if (!IS_CHRISTMAS_SEASON) {
    return (
      <span
        className={`${variant === 'silk' ? 'dk-silk-gold-text ' : ''}${className}`}
        style={style}
      >
        {variant === 'silk' ? 'DUOKARMA' : 'DuoKarma'}
      </span>
    );
  }

  if (variant === 'silk') {
    return (
      <span
        className={`inline-flex items-baseline justify-center whitespace-nowrap ${className}`}
        style={style}
        aria-label="DUOKARMA"
      >
        <span className="dk-silk-gold-text">DU</span>
        <img
          src="/christmas-wreath.png"
          alt=""
          aria-hidden="true"
          width={96}
          height={96}
          draggable={false}
          className="inline-block w-[1.12em] h-[1.12em] object-contain align-baseline select-none mr-[0.26em] -ml-[0.06em] translate-y-[0.14em]"
          style={{ filter: 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.65))' }}
        />
        <span className="dk-silk-gold-text">KARMA</span>
        <span className="sr-only">DUOKARMA</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-baseline whitespace-nowrap ${className}`}
      style={style}
      aria-label="DuoKarma"
    >
      <span>Du</span>
      <img
        src="/christmas-wreath.png"
        alt=""
        aria-hidden="true"
        width={48}
        height={48}
        draggable={false}
        className="inline-block w-[0.92em] h-[0.92em] object-contain align-baseline select-none mx-[0.02em] translate-y-[0.12em]"
        style={{ filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.45))' }}
      />
      <span>Karma</span>
    </span>
  );
}
