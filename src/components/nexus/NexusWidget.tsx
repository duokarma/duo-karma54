import { useCallback, useEffect, useState } from 'react';
import { NexusAvatar } from './NexusAvatar';
import { NexusGreeting } from './NexusGreeting';
import { NexusChatPanel } from './NexusChatPanel';
import {
  NEXUS_INITIAL_GREETING,
  type NexusMessage,
  type NexusWidgetProps,
} from './types';

const GREETING_STORAGE_KEY = 'dk_nexus_greeting_dismissed';

export function NexusWidget({
  onSendMessage,
  avatarSrc = '/nexus-avatar.jpg',
}: NexusWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<NexusMessage[]>(() => [
    {
      id: 'nexus-welcome',
      role: 'assistant',
      content: NEXUS_INITIAL_GREETING,
      timestamp: new Date().toISOString(),
    },
  ]);

  // Show dismissible greeting once on first visit after initial page settle
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(GREETING_STORAGE_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage access restrictions
    }

    const timer = window.setTimeout(() => {
      setShowGreeting(true);
    }, 1600);

    return () => window.clearTimeout(timer);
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
                content:
                  'Visual interface ready. Backend AI integration (OpenAI Responses API & File Search) will be connected in the next phase.',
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
      <NexusChatPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        messages={messages}
        isTyping={isTyping}
        onSend={handleSend}
        avatarSrc={avatarSrc}
      />

      {/* Persistent Bottom-Right Concierge Dock */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[90] flex flex-col items-end gap-3 pointer-events-none">
        <div className="pointer-events-auto">
          <NexusGreeting
            visible={showGreeting && !isOpen}
            onDismiss={dismissGreeting}
            onOpenChat={handleOpen}
          />
        </div>

        <div className="pointer-events-auto">
          <NexusAvatar
            isOpen={isOpen}
            onToggle={handleToggle}
            avatarSrc={avatarSrc}
          />
        </div>
      </div>
    </>
  );
}
