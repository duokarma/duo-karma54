import { useEffect, useRef, useState, type FormEvent } from 'react';
import { m as motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUp, X } from 'lucide-react';
import {
  NEXUS_DEFAULT_PROMPTS,
  hasArabicScript,
  type NexusMessage,
} from './types';

interface NexusChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: NexusMessage[];
  isTyping: boolean;
  onSend: (text: string) => void;
  avatarSrc?: string;
}

export function NexusChatPanel({
  isOpen,
  onClose,
  messages,
  isTyping,
  onSend,
  avatarSrc = '/nexus-avatar.jpg',
}: NexusChatPanelProps) {
  const [input, setInput] = useState('');
  const [forceRtl, setForceRtl] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isRtl =
    forceRtl ||
    hasArabicScript(input) ||
    messages.some((m) => hasArabicScript(m.content));

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const t = window.setTimeout(() => inputRef.current?.focus(), 180);
      return () => window.clearTimeout(t);
    }
  }, [isOpen, messages.length, isTyping]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInput('');
  };

  const showSuggestions = messages.length <= 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          id="dk-nexus-panel"
          role="dialog"
          aria-label="Nexus — DuoKarma Assistant"
          dir={isRtl ? 'rtl' : 'ltr'}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 16, scale: 0.97 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 12, scale: 0.97 }
          }
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-3 bottom-[84px] top-16 sm:inset-auto sm:bottom-[92px] sm:right-6 z-[95] sm:w-[400px] sm:h-[min(580px,calc(100dvh-120px))] flex flex-col rounded-[22px] bg-[#FAF7F0] border border-[#D8CEBC] shadow-[0_28px_64px_-20px_rgba(24,23,21,0.36)] overflow-hidden"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {/* Clean Editorial Header */}
          <header className="px-4 sm:px-5 py-3.5 bg-[#181715] text-[#FAF7F0] flex items-center justify-between gap-3 shrink-0 border-b border-[#2C2822]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-10 h-10 rounded-full p-[1.5px] bg-[#8C6F47] shrink-0">
                <img
                  src={avatarSrc}
                  alt="Nexus"
                  width={40}
                  height={40}
                  draggable={false}
                  className="w-full h-full rounded-full object-cover object-top select-none"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#2E8B57] ring-2 ring-[#181715]"
                />
              </div>

              <div className="min-w-0">
                <h2
                  className="m-0 text-[16px] font-normal text-[#FAF7F0] leading-tight truncate"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Nexus
                </h2>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38A169]" />
                  <span
                    className="text-[10px] uppercase tracking-[0.14em] text-[#CBB591] truncate"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {isRtl ? 'متصلة الآن · DuoKarma' : 'Online · DuoKarma Concierge'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setForceRtl((prev) => !prev)}
                aria-label="Toggle RTL layout"
                title={isRtl ? 'Switch to LTR' : 'Switch to Arabic RTL'}
                style={{ fontFamily: "'IBM Plex Mono', monospace", touchAction: 'manipulation' }}
                className="px-2 py-1 rounded-full text-[10px] tracking-wider uppercase border border-white/15 text-[#D4BE98] hover:bg-white/10 transition-colors cursor-pointer"
              >
                {isRtl ? 'LTR' : 'عربي'}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close chat"
                style={{ touchAction: 'manipulation' }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#CFC8BA] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          {/* Conversation Area */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-4 space-y-3.5 bg-[#FAF7F0]">
            {messages.map((msg) => {
              if (msg.role === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="mx-auto max-w-[92%] rounded-xl px-3.5 py-2.5 bg-[#EFE9DC]/80 border border-[#D8CEBC] text-[12px] leading-[1.55] text-[#575044] text-center"
                  >
                    {msg.content}
                  </div>
                );
              }

              const isUser = msg.role === 'user';
              return (
                <motion.div
                  key={msg.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    dir="auto"
                    className={`max-w-[84%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-[1.6] ${
                      isUser
                        ? 'bg-[#181715] text-[#FAF7F0] rounded-br-sm'
                        : 'bg-white border border-[#E4DDD0] text-[#1E1B16] rounded-bl-sm shadow-[0_2px_10px_-6px_rgba(24,23,21,0.12)]'
                    }`}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              );
            })}

            {/* Subtle Typing Animation */}
            {isTyping && (
              <div className="flex justify-start">
                <div
                  aria-label="Nexus is typing"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-bl-sm bg-white border border-[#E4DDD0]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8C6F47] animate-pulse" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8C6F47] animate-pulse [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8C6F47] animate-pulse [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {/* Suggested Prompts */}
            {showSuggestions && (
              <div className="pt-2">
                <p
                  className="mb-2 text-[10px] uppercase tracking-[0.16em] text-[#7A5E39]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {isRtl ? 'اقتراحات سريعة' : 'Suggested'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {NEXUS_DEFAULT_PROMPTS.map((prompt) => {
                    const text = isRtl && prompt.labelAr ? prompt.labelAr : prompt.label;
                    return (
                      <button
                        key={prompt.id}
                        type="button"
                        onClick={() => onSend(text)}
                        style={{ touchAction: 'manipulation' }}
                        className="px-3.5 py-2 rounded-full text-[12.5px] text-[#1E1B16] bg-white hover:bg-[#F3EDE0] border border-[#D8CEBC] hover:border-[#8C6F47] transition-colors cursor-pointer"
                      >
                        {text}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Message Input Footer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 sm:p-3.5 bg-[#F4EFE4] border-t border-[#E2D9C8] shrink-0"
          >
            <div className="flex items-center gap-2 rounded-full bg-white border border-[#D8CEBC] focus-within:border-[#8C6F47] px-3.5 py-1.5 transition-colors">
              <input
                ref={inputRef}
                type="text"
                dir="auto"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isRtl ? 'اكتب رسالتك...' : 'Ask Nexus anything...'}
                aria-label="Message Nexus"
                className="flex-1 min-w-0 bg-transparent text-[13.5px] text-[#181715] placeholder:text-[#8A8174] focus:outline-none py-1.5"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                style={{ touchAction: 'manipulation' }}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[#181715] hover:bg-[#8C6F47] disabled:opacity-30 disabled:hover:bg-[#181715] text-[#FAF7F0] transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                <ArrowUp size={15} />
              </button>
            </div>
          </form>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
