import type { AlcoholPreference, DietPreference, UserProfile } from '@/types/flatmate';

const VALID_ALCOHOL: ReadonlySet<string> = new Set<AlcoholPreference>(['No', 'Socially', 'Yes']);
const VALID_DIET: ReadonlySet<string> = new Set<DietPreference>(['Veg', 'Non-Veg', 'Eggetarian']);

export const STORAGE_EVENT = 'flatmate-storage';

export interface ChatMessage {
  id: string;
  sender: 'me';
  text: string;
  timestamp: number;
}

export function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

export function notifyStorageChange() {
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

export function getMyProfileSnapshot(): string | null {
  return window.localStorage.getItem('myProfile');
}

export function getMatchesSnapshot(): string | null {
  return window.localStorage.getItem('matches');
}

export function getChatStorageKey(matchId: string): string {
  return `chat_${matchId}`;
}

export function getServerSnapshot(): undefined {
  return undefined;
}

export function parseProfile(raw: string | null | undefined): UserProfile | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'name' in parsed &&
      'budget' in parsed &&
      'location' in parsed &&
      typeof (parsed as UserProfile).name === 'string' &&
      typeof (parsed as UserProfile).budget === 'number' &&
      typeof (parsed as UserProfile).location === 'string'
    ) {
      const candidate = parsed as Partial<UserProfile>;
      const alcohol: AlcoholPreference =
        typeof candidate.alcohol === 'string' && VALID_ALCOHOL.has(candidate.alcohol)
          ? (candidate.alcohol as AlcoholPreference)
          : 'No';
      const diet: DietPreference =
        typeof candidate.diet === 'string' && VALID_DIET.has(candidate.diet)
          ? (candidate.diet as DietPreference)
          : 'Veg';

      return {
        ...(candidate as UserProfile),
        alcohol,
        diet,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function parseMatches(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

export function parseChatMessages(raw: string | null | undefined): ChatMessage[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChatMessage =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ChatMessage).id === 'string' &&
        typeof (item as ChatMessage).text === 'string' &&
        typeof (item as ChatMessage).timestamp === 'number' &&
        (item as ChatMessage).sender === 'me',
    );
  } catch {
    return [];
  }
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function getMatchBadgeClasses(score: number): string {
  if (score >= 75) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300';
  }
  if (score >= 50) {
    return 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/80 dark:bg-indigo-950/60 dark:text-indigo-300';
  }
  return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/80 dark:bg-amber-950/60 dark:text-amber-300';
}
