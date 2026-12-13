export type NexusRole = 'assistant' | 'user' | 'system';
export type NexusAvatarState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface NexusMessage {
  id: string;
  role: NexusRole;
  content: string;
  timestamp: string;
}

export interface NexusSuggestedPrompt {
  id: string;
  label: string;
  labelAr?: string;
}

export const NEXUS_DEFAULT_PROMPTS: NexusSuggestedPrompt[] = [
  { id: 'services', label: 'Explore DuoKarma services', labelAr: 'استكشاف خدمات DuoKarma' },
  { id: 'project', label: 'I want to build a project', labelAr: 'أريد بناء مشروع' },
  {
    id: 'existing',
    label: 'Get help with an existing project',
    labelAr: 'المساعدة في مشروع حالي',
  },
];

export const NEXUS_INITIAL_GREETING =
  "Hi! I'm Nexus, your DuoKarma assistant. How can I help you today?";

export function hasArabicScript(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
}

export interface NexusWidgetProps {
  /**
   * Optional transport hook for OpenAI Responses API + File Search integration.
   * When omitted, the widget runs in visual-preview mode without fabricating AI replies.
   */
  onSendMessage?: (
    message: string,
    history: NexusMessage[]
  ) => Promise<string | void>;
  avatarSrc?: string;
}
