import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { sendNexusMessage } from '@/lib/nexus-chat';
import { NexusAvatar } from './NexusAvatar';
import { NexusGreeting } from './NexusGreeting';
import { NexusChatPanel } from './NexusChatPanel';
import {
  type NexusMessage,
  type NexusWidgetProps,
} from './types';

const GREETING_STORAGE_KEY = 'dk_nexus_greeting_dismissed';

export function NexusWidget({
  onSendMessage = sendNexusMessage,
  avatarSrc,
}: NexusWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [folioObstructing, setFolioObstructing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<NexusMessage[]>([]);
  const prefersReducedMotion = useReducedMotion();

  // Keep greeting bubble collapsed whenever Engineering Folio is in view or open
  useEffect(() => {
    const onFolioState = (e: Event) => {
      const detail = (e as CustomEvent<{ inView?: boolean; isOpen?: boolean }>).detail;
      setFolioObstructing(Boolean(detail?.inView || detail?.isOpen));
    };
    window.addEventListener('duokarma:folio-state', onFolioState);
    return () => window.removeEventListener('duokarma:folio-state', onFolioState);
  }, []);

  // Show dismissible greeting once on desktop only — never obstruct mobile screens with an auto popup
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const desktopMq = window.matchMedia('(min-width: 768px)');
    if (!desktopMq.matches) {
      setShowGreeting(false);
      return;
    }

    try {
      if (window.sessionStorage.getItem(GREETING_STORAGE_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage access restrictions
    }

    const timer = window.setTimeout(() => {
      if (desktopMq.matches) setShowGreeting(true);
    }, 1600);

    const onChange = (e: MediaQueryListEvent) => {
      if (!e.matches) setShowGreeting(false);
    };
    desktopMq.addEventListener('change', onChange);

    return () => {
      window.clearTimeout(timer);
      desktopMq.removeEventListener('change', onChange);
    };
  }, []);

  // Close panel on Escape key without interfering with other modals
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const dismissGreeting = useCallback(() => {
    setShowGreeting(false);
    try {
      window.sessionStorage.setItem(GREETING_STORAGE_KEY, '1');
    } catch {
      // Ignore
    }
  }, []);

  const handleOpen = useCallback(() => {
    dismissGreeting();
    setIsOpen(true);
  }, [dismissGreeting]);

  const handleToggle = useCallback(() => {
    dismissGreeting();
    setIsOpen((prev) => !prev);
  }, [dismissGreeting]);

  const handleSend = useCallback(
    async (text: string) => {
      const userMessage: NexusMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
      };

      const nextHistory = [...messages, userMessage];
      setMessages(nextHistory);

      if (!onSendMessage) {
        // Visual interface preview only: do not fabricate AI responses
        setIsTyping(true);
        window.setTimeout(() => {
          setIsTyping(false);
          setMessages((prev) => {
            const alreadyNoted = prev.some((m) => m.id === 'nexus-preview-note');
            if (alreadyNoted) return prev;
            return [
              ...prev,
              {
                id: 'nexus-preview-note',
                role: 'system',
                content: 'Currently service not available',
                timestamp: new Date().toISOString(),
              },
            ];
          });
        }, 480);
        return;
      }

      setIsTyping(true);
      try {
        const reply = await onSendMessage(text, nextHistory);
        if (reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: `assistant-${Date.now()}`,
              role: 'assistant',
              content: reply,
              timestamp: new Date().toISOString(),
            },
          ]);
        }
      } finally {
        setIsTyping(false);
      }
    },
    [messages, onSendMessage]
  );

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[108] bg-[#0B0D11]/35 backdrop-blur-md"
          />
        )}
      </AnimatePresence>

      <NexusChatPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        messages={messages}
        isTyping={isTyping}
        onSend={handleSend}
        avatarSrc={avatarSrc}
      />

      {/* Persistent Bottom-Right Concierge Dock */}
      <div className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] right-3 sm:bottom-6 sm:right-6 z-[110] flex flex-col items-end gap-3 pointer-events-none">
        <div className="pointer-events-auto">
          <NexusGreeting
            visible={showGreeting && !isOpen && !folioObstructing}
            onDismiss={dismissGreeting}
            onOpenChat={handleOpen}
          />
        </div>

        <div className="pointer-events-auto">
          <NexusAvatar
            isOpen={isOpen}
            onToggle={handleToggle}
            avatarSrc={avatarSrc}
            compact={folioObstructing}
          />
        </div>
      </div>
    </>
  );
}
