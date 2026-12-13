import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { m as motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUp, Sparkles, X } from 'lucide-react';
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
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isRtl =
    forceRtl ||
    hasArabicScript(input) ||
    messages.some((m) => hasArabicScript(m.content));

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const t = window.setTimeout(() => textareaRef.current?.focus(), 180);
      return () => window.clearTimeout(t);
    }
  }, [isOpen, messages.length, isTyping]);

  // Auto-resize multiline composer
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  const submitMessage = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  const isEmptyState = messages.length === 0 && !isTyping;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          id="dk-nexus-panel"
          role="dialog"
          aria-label="Nexus — DuoKarma AI Assistant"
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
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-3 bottom-3 top-14 pb-[env(safe-area-inset-bottom)] sm:pb-0 sm:inset-auto sm:bottom-[104px] sm:right-6 z-[115] sm:w-[400px] sm:h-[min(600px,calc(100dvh-132px))] flex flex-col rounded-[26px] bg-white border border-[#E6E8EE] shadow-[0_24px_60px_-16px_rgba(15,23,42,0.18),0_4px_16px_-4px_rgba(15,23,42,0.06)] overflow-hidden"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {/* Minimal Clean Header */}
          <header className="px-4 sm:px-5 py-3.5 bg-white flex items-center justify-between gap-3 shrink-0 border-b border-[#F1F3F6]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-9 h-9 rounded-full p-[1.5px] bg-gradient-to-tr from-[#BFDBFE] via-[#DDD6FE] to-[#FBCFE8] shrink-0">
                <img
                  src={avatarSrc}
                  alt="Nexus"
                  width={36}
                  height={36}
                  draggable={false}
                  className="w-full h-full rounded-full object-cover object-top select-none ring-1 ring-white"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#10B981] ring-2 ring-white"
                />
              </div>

              <div className="min-w-0">
                <h2 className="m-0 text-[15px] font-semibold text-[#111827] leading-tight truncate">
                  Nexus
                </h2>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  <span className="text-[11px] text-[#6B7280] truncate">
                    {isRtl ? 'متصلة الآن' : 'Online'}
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
                style={{ touchAction: 'manipulation' }}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-[#E5E7EB] text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
              >
                {isRtl ? 'EN' : 'عربي'}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close chat"
                style={{ touchAction: 'manipulation' }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          {/* Conversation Area */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-5 bg-[#FAFBFD]">
            {isEmptyState ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-2">
                {/* Softly Glowing AI Orb */}
                <div className="relative mb-6 flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="absolute w-24 h-24 rounded-full opacity-55 blur-xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(165,180,252,0.55) 0%, rgba(251,207,232,0.45) 50%, rgba(167,243,208,0.3) 100%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="relative w-16 h-16 rounded-full shadow-[inset_0_2px_12px_rgba(255,255,255,0.9),0_8px_24px_-6px_rgba(99,102,241,0.22)]"
                    style={{
                      background:
                        'radial-gradient(circle at 32% 30%, #FFFFFF 0%, #FFE4E6 28%, #DBEAFE 58%, #DDD6FE 86%, #BAE6FD 100%)',
                    }}
                  />
                </div>

                <h3 className="m-0 text-[20px] sm:text-[21px] font-semibold tracking-[-0.02em] text-[#111827]">
                  {isRtl ? 'اسأل Nexus أي شيء.' : 'Ask Nexus anything.'}
                </h3>
                <p className="mt-2 mb-0 text-[13.5px] leading-[1.55] text-[#6B7280] max-w-[280px]">
                  {isRtl
                    ? 'شريكك الذكي لبناء منتجات رقمية وأنظمة أعمال متكاملة.'
                    : 'Your AI partner for building better digital products.'}
                </p>

                {/* Clean Rounded White Suggested Prompt Chips */}
                <div className="mt-7 w-full flex flex-col gap-2">
                  {NEXUS_DEFAULT_PROMPTS.map((prompt) => {
                    const text = isRtl && prompt.labelAr ? prompt.labelAr : prompt.label;
                    return (
                      <button
                        key={prompt.id}
                        type="button"
                        onClick={() => onSend(text)}
                        style={{ touchAction: 'manipulation' }}
                        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#F3F5F9] border border-[#E6E9F0] hover:border-[#CBD5E1] shadow-[0_2px_8px_-4px_rgba(15,23,42,0.06)] text-start text-[13px] font-medium text-[#1F2937] transition-all cursor-pointer"
                      >
                        <span>{text}</span>
                        <Sparkles size={13} className="text-[#6366F1]/70 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => {
                  if (msg.role === 'system') {
                    return (
                      <div
                        key={msg.id}
                        className="mx-auto max-w-[92%] rounded-xl px-3.5 py-2.5 bg-[#F1F5F9] border border-[#E2E8F0] text-[12px] leading-[1.55] text-[#475569] text-center"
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
                      transition={{ duration: 0.2 }}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        dir="auto"
                        className={`max-w-[84%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-[1.6] whitespace-pre-wrap ${
                          isUser
                            ? 'bg-[#111827] text-white rounded-br-sm'
                            : 'bg-white border border-[#E6E9F0] text-[#111827] rounded-bl-sm shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08)]'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </motion.div>
                  );
                })}

                {isTyping && (
                  <div className="flex justify-start">
                    <div
                      aria-label="Nexus is typing"
                      className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-bl-sm bg-white border border-[#E6E9F0]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#64748B] animate-pulse" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#64748B] animate-pulse [animation-delay:150ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#64748B] animate-pulse [animation-delay:300ms]" />
                    </div>
                  </div>
                )}

                <div ref={scrollEndRef} />
              </div>
            )}
          </div>

          {/* Sticky Multiline Message Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 sm:p-3.5 bg-white border-t border-[#F1F3F6] shrink-0"
          >
            <div className="flex items-end gap-2 rounded-[22px] bg-[#F4F6F9] border border-[#E5E8EF] focus-within:bg-white focus-within:border-[#CBD5E1] px-3.5 py-2 transition-colors">
              <textarea
                ref={textareaRef}
                rows={1}
                dir="auto"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isRtl ? 'رسالة إلى Nexus...' : 'Message'}
                aria-label="Message Nexus"
                className="flex-1 min-w-0 resize-none bg-transparent text-[13.5px] leading-[1.45] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none py-1 max-h-[120px]"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                style={{ touchAction: 'manipulation' }}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[#111827] hover:bg-[#1F2937] disabled:opacity-25 disabled:hover:bg-[#111827] text-white transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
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
