import { useId } from 'react';

interface StampedMonogramProps {
  variant?: 'foil' | 'ink';
  className?: string;
}

/**
 * Intertwined DuoKarma monogram rendered either as hot-pressed champagne foil
 * or deep archival letterpress ink.
 */
export function StampedMonogram({
  variant = 'foil',
  className = '',
}: StampedMonogramProps) {
  const gradId = useId();
  const isFoil = variant === 'foil';

  return (
    <svg viewBox="90 116 367 312" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          {isFoil ? (
            <>
              <stop offset="0%" stopColor="#7A5B2E" />
              <stop offset="28%" stopColor="#DFC68E" />
              <stop offset="52%" stopColor="#B89655" />
              <stop offset="76%" stopColor="#F1E4C3" />
              <stop offset="100%" stopColor="#6D5026" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#5C4426" />
              <stop offset="50%" stopColor="#85653B" />
              <stop offset="100%" stopColor="#3B2B17" />
            </>
          )}
        </linearGradient>
      </defs>
      <g
        fill={`url(#${gradId})`}
        style={
          isFoil
            ? { filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.92))' }
            : undefined
        }
      >
        <path d="M 94 120 L 210 120 A 152 152 0 0 1 355.74 228.83 L 322 271.02 A 112 112 0 0 0 210 160 L 134 160 L 134 172 L 168 172 L 220 234 L 192 258 L 134 189 L 134 349 L 266 193 L 294 217 L 164 372 L 134 372 L 134 384 L 210 384 A 112 112 0 0 0 283.48 356.53 L 313.66 383.17 A 152 152 0 0 1 210 424 L 94 424 Z" />
        <path d="M 453 120 L 396 120 A 152 152 0 0 0 307.73 148.25 L 334.18 178.6 A 112 112 0 0 1 396 160 L 414 160 L 414 166 Q 402 188 382 212 L 301 320 L 328 347 L 408 254 Q 453 200 453 152 Z" />
        <path d="M 258 280 L 230 304 C 275 378 332 422 398 424 L 453 424 L 453 392 Q 446 324 398 280 L 372 304 Q 404 346 414 384 L 394 384 C 344 382 298 342 258 280 Z" />
      </g>
    </svg>
  );
}
