import type { ReactNode } from 'react';

const TOKEN_REGEX =
  /(\[[^\]\n]+\]\((?:https?:\/\/|mailto:|tel:)[^)\s]+\)|https?:\/\/[^\s<>()]+|\*\*[*\s\S]*?\*\*|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|\+91[\s-]?\d{5}[\s-]?\d{5})/g;

function sanitizeHref(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function splitTrailingPunctuation(url: string): { clean: string; trailing: string } {
  const match = url.match(/^(.*?)([.,;:!?)\]]+)$/);
  if (!match) return { clean: url, trailing: '' };
  return { clean: match[1], trailing: match[2] };
}

/**
 * Parses assistant/user message text into wrapped React nodes with clickable
 * Google Calendar links, WhatsApp links, mailto links, and bold spans.
 */
export function renderFormattedMessage(text: string, isUser: boolean): ReactNode[] {
  const linkClass = isUser
    ? 'underline decoration-white/50 underline-offset-2 text-white hover:text-white/85 break-all [overflow-wrap:anywhere]'
    : 'underline decoration-black/35 underline-offset-2 font-medium text-[#111827] hover:text-black break-all [overflow-wrap:anywhere]';

  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let keyCounter = 0;

  for (const match of text.matchAll(TOKEN_REGEX)) {
    const token = match[0];
    const start = match.index ?? 0;

    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start));
    }

    if (token.startsWith('[')) {
      const mdMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (mdMatch) {
        const label = mdMatch[1];
        const safeHref = sanitizeHref(mdMatch[2]);
        if (safeHref) {
          const isExternal = safeHref.startsWith('http');
          parts.push(
            <a
              key={`tok-${keyCounter++}`}
              href={safeHref}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              className={linkClass}
            >
              {label}
            </a>
          );
        } else {
          parts.push(label);
        }
      } else {
        parts.push(token);
      }
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      const { clean, trailing } = splitTrailingPunctuation(token);
      const safeHref = sanitizeHref(clean);
      if (safeHref) {
        parts.push(
          <a
            key={`tok-${keyCounter++}`}
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {clean}
          </a>
        );
        if (trailing) parts.push(trailing);
      } else {
        parts.push(token);
      }
    } else if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      parts.push(
        <strong key={`tok-${keyCounter++}`} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.includes('@')) {
      parts.push(
        <a
          key={`tok-${keyCounter++}`}
          href={`mailto:${token}`}
          className={linkClass}
        >
          {token}
        </a>
      );
    } else if (token.startsWith('+91')) {
      const digits = token.replace(/[^\d]/g, '');
      parts.push(
        <a
          key={`tok-${keyCounter++}`}
          href={`https://wa.me/${digits}`}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {token}
        </a>
      );
    } else {
      parts.push(token);
    }

    lastIndex = start + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}
