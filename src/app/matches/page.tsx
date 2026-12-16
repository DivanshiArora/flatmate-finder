'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Coffee,
  Compass,
  Heart,
  IndianRupee,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { TopNav } from '@/components/TopNav';
import { mockProfiles } from '@/data/mockProfiles';
import { calculateCompatibility } from '@/lib/compatibility';
import {
  getChatStorageKey,
  getInitials,
  getMatchBadgeClasses,
  getMatchesSnapshot,
  getMyProfileSnapshot,
  getServerSnapshot,
  notifyStorageChange,
  parseChatMessages,
  parseMatches,
  parseProfile,
  subscribeToStorage,
  type ChatMessage,
} from '@/lib/storage';
import type { UserProfile } from '@/types/flatmate';

function formatMessageTime(timestamp: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(timestamp);
}

interface MatchCardProps {
  profile: UserProfile;
  compatibilityScore: number | null;
  isSelected: boolean;
  onSelect: (profileId: string) => void;
}

function MatchCard({ profile, compatibilityScore, isSelected, onSelect }: MatchCardProps) {
  const getChatSnapshot = useCallback(
    () => window.localStorage.getItem(getChatStorageKey(profile.id)),
    [profile.id],
  );
  const rawChat = useSyncExternalStore(subscribeToStorage, getChatSnapshot, getServerSnapshot);
  const messages = useMemo(() => parseChatMessages(rawChat), [rawChat]);
  const lastMessage = messages[messages.length - 1] ?? null;

  return (
    <button
      type="button"
      onClick={() => onSelect(profile.id)}
      className={`w-full rounded-2xl border p-4 text-left shadow-xs transition active:scale-[0.99] ${
        isSelected
          ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/30'
          : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-sm font-bold text-white"
        >
          {getInitials(profile.name)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold tracking-tight">
                {profile.name}, {profile.age}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                  {profile.location}
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <IndianRupee className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                  {profile.budget.toLocaleString('en-IN')}/mo
                </span>
              </div>
            </div>

            {compatibilityScore !== null && (
              <span
                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getMatchBadgeClasses(
                  compatibilityScore,
                )}`}
              >
                {compatibilityScore}%
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-zinc-50 px-3 py-2 dark:bg-zinc-950">
            <p className="truncate text-xs text-zinc-600 dark:text-zinc-300">
              {lastMessage ? (
                <>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-100">You: </span>
                  {lastMessage.text}
                </>
              ) : (
                <span className="text-zinc-500 dark:text-zinc-400">
                  Tap to start chatting & suggest a meetup
                </span>
              )}
            </p>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chat</span>
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

interface ChatDrawerProps {
  match: UserProfile;
  compatibilityScore: number | null;
  onClose: () => void;
}

function ChatDrawer({ match, compatibilityScore, onClose }: ChatDrawerProps) {
  const getChatSnapshot = useCallback(
    () => window.localStorage.getItem(getChatStorageKey(match.id)),
    [match.id],
  );
  const rawChat = useSyncExternalStore(subscribeToStorage, getChatSnapshot, getServerSnapshot);
  const messages = useMemo(() => parseChatMessages(rawChat), [rawChat]);

  const [draft, setDraft] = useState('');
  const [storageError, setStorageError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSuggestMeetup = () => {
    const firstName = match.name.trim().split(/\s+/)[0] || match.name;
    const area = match.location.split(',')[0]?.trim() || match.location;
    setDraft(
      `Hey ${firstName}! Our flatmate preferences look like a great fit — would you be up for grabbing coffee or checking out a flat in ${area} this weekend?`,
    );
    setStorageError(null);
    inputRef.current?.focus();
  };

  const sendMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;

    const newMessage: ChatMessage = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `msg-${Date.now()}`,
      sender: 'me',
      text: trimmed,
      timestamp: Date.now(),
    };

    try {
      const nextMessages = [...messages, newMessage];
      window.localStorage.setItem(getChatStorageKey(match.id), JSON.stringify(nextMessages));
      notifyStorageChange();
      setDraft('');
      setStorageError(null);
      requestAnimationFrame(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      });
    } catch {
      setStorageError('Could not save your message in browser storage.');
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-end bg-black/40 backdrop-blur-[2px] sm:items-stretch"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`Chat with ${match.name}`}
        onClick={(event) => event.stopPropagation()}
        className="flex h-[88vh] w-full flex-col rounded-t-3xl border-t border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 sm:h-full sm:max-w-md sm:rounded-none sm:border-t-0 sm:border-l"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-800 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white"
            >
              {getInitials(match.name)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-bold">{match.name}</h2>
                {compatibilityScore !== null && (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${getMatchBadgeClasses(
                      compatibilityScore,
                    )}`}
                  >
                    {compatibilityScore}% Match
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                {match.location} · ₹{match.budget.toLocaleString('en-IN')}/mo
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-zinc-50/70 p-4 dark:bg-zinc-950/60 sm:p-5">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-3.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-100">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
              <span>You matched with {match.name}</span>
            </div>
            <p className="leading-relaxed">{match.bio}</p>
          </div>

          {messages.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                No messages yet. Say hello or tap &ldquo;Suggest Meetup&rdquo; below to break the
                ice.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.map((message) => (
                <div key={message.id} className="flex flex-col items-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-600 px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-xs">
                    {message.text}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-zinc-400">
                    {formatMessageTime(message.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div className="border-t border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleSuggestMeetup}
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 active:scale-[0.98] dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
            >
              <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Suggest Meetup</span>
            </button>
            <span className="text-[11px] text-zinc-400">Saved locally</span>
          </div>

          {storageError && (
            <p className="mb-2 text-xs text-red-600 dark:text-red-400">{storageError}</p>
          )}

          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <label htmlFor="chat-message-input" className="sr-only">
              Message {match.name}
            </label>
            <textarea
              id="chat-message-input"
              ref={inputRef}
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={`Message ${match.name.split(' ')[0]}...`}
              className="min-h-11 flex-1 resize-none rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:bg-zinc-950"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Send message"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default function MatchesPage() {
  const rawProfile = useSyncExternalStore(
    subscribeToStorage,
    getMyProfileSnapshot,
    getServerSnapshot,
  );
  const rawMatches = useSyncExternalStore(
    subscribeToStorage,
    getMatchesSnapshot,
    getServerSnapshot,
  );

  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  const isHydrated = rawMatches !== undefined;
  const myProfile = useMemo(() => parseProfile(rawProfile), [rawProfile]);
  const matchedIds = useMemo(() => parseMatches(rawMatches), [rawMatches]);

  const matchedProfiles = useMemo(() => {
    const profileMap = new Map(mockProfiles.map((profile) => [profile.id, profile]));
    return [...matchedIds]
      .reverse()
      .map((id) => profileMap.get(id))
      .filter((profile): profile is UserProfile => profile !== undefined)
      .map((profile) => ({
        profile,
        compatibilityScore: myProfile ? calculateCompatibility(myProfile, profile).score : null,
      }));
  }, [matchedIds, myProfile]);

  const activeMatch = useMemo(
    () => matchedProfiles.find(({ profile }) => profile.id === selectedMatchId) ?? null,
    [matchedProfiles, selectedMatchId],
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <TopNav matchCount={matchedProfiles.length} />

      <main className="mx-auto w-full max-w-lg px-4 py-6 sm:py-8">
        <header className="mb-5 flex items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Your Matches</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Tap any flatmate to message them or suggest a coffee meetup.
            </p>
          </div>
          {isHydrated && matchedProfiles.length > 0 && (
            <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              {matchedProfiles.length} {matchedProfiles.length === 1 ? 'match' : 'matches'}
            </span>
          )}
        </header>

        {!isHydrated ? (
          <div className="space-y-3">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-36 rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-3 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : matchedProfiles.length === 0 ? (
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Heart className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold tracking-tight">No matches yet</h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Explore flatmate profiles in Discover and tap Connect on anyone you&apos;d like to
              room with.
            </p>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href={myProfile ? '/discover' : '/'}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                {myProfile ? (
                  <>
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    <span>Discover Flatmates</span>
                  </>
                ) : (
                  <>
                    <span>Create Your Profile</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Link>
            </div>
          </section>
        ) : (
          <div className="space-y-3">
            {matchedProfiles.map(({ profile, compatibilityScore }) => (
              <MatchCard
                key={profile.id}
                profile={profile}
                compatibilityScore={compatibilityScore}
                isSelected={profile.id === selectedMatchId}
                onSelect={setSelectedMatchId}
              />
            ))}
          </div>
        )}
      </main>

      {activeMatch && (
        <ChatDrawer
          key={activeMatch.profile.id}
          match={activeMatch.profile}
          compatibilityScore={activeMatch.compatibilityScore}
          onClose={() => setSelectedMatchId(null)}
        />
      )}
    </div>
  );
}
