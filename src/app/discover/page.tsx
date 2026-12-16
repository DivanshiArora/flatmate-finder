'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Cigarette,
  CigaretteOff,
  Heart,
  IndianRupee,
  MapPin,
  Moon,
  PawPrint,
  RotateCcw,
  Sparkles,
  Sun,
  UserCheck,
  Utensils,
  Wine,
  X,
} from 'lucide-react';
import { TopNav } from '@/components/TopNav';
import { mockProfiles } from '@/data/mockProfiles';
import { calculateCompatibility, COMPATIBILITY_MAX } from '@/lib/compatibility';
import {
  getInitials,
  getMatchBadgeClasses,
  getMatchesSnapshot,
  getMyProfileSnapshot,
  getServerSnapshot,
  notifyStorageChange,
  parseMatches,
  parseProfile,
  subscribeToStorage,
} from '@/lib/storage';

export default function DiscoverPage() {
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

  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [lastActionNote, setLastActionNote] = useState<string | null>(null);

  const isHydrated = rawProfile !== undefined;
  const myProfile = useMemo(() => parseProfile(rawProfile), [rawProfile]);
  const matchedIds = useMemo(() => parseMatches(rawMatches), [rawMatches]);

  const scoredProfiles = useMemo(() => {
    if (!myProfile) return [];
    return mockProfiles
      .filter((profile) => profile.id !== myProfile.id)
      .map((profile) => ({
        profile,
        compatibility: calculateCompatibility(myProfile, profile),
      }))
      .sort((a, b) => b.compatibility.score - a.compatibility.score);
  }, [myProfile]);

  const remainingCards = useMemo(() => {
    const matchedSet = new Set(matchedIds);
    const passedSet = new Set(passedIds);
    return scoredProfiles.filter(
      ({ profile }) => !matchedSet.has(profile.id) && !passedSet.has(profile.id),
    );
  }, [scoredProfiles, matchedIds, passedIds]);

  const currentCard = remainingCards[0] ?? null;

  const handlePass = (id: string, name: string) => {
    setPassedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setLastActionNote(`Passed on ${name}`);
  };

  const handleConnect = (id: string, name: string) => {
    const nextMatches = matchedIds.includes(id) ? matchedIds : [...matchedIds, id];
    try {
      window.localStorage.setItem('matches', JSON.stringify(nextMatches));
      notifyStorageChange();
      setLastActionNote(`Connected with ${name}!`);
    } catch {
      setLastActionNote('Could not save connection to browser storage.');
    }
  };

  const handleResetPassed = () => {
    setPassedIds([]);
    setLastActionNote(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <TopNav matchCount={matchedIds.length} />

      <main className="mx-auto w-full max-w-lg px-4 py-6 sm:py-8">
        {!isHydrated ? (
          <div className="animate-pulse space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-3 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>
            <div className="h-24 rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="h-12 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-12 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
        ) : !myProfile ? (
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
              <UserCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Create your profile first</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              We need your budget, city, and lifestyle preferences to calculate compatibility scores
              with potential flatmates.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              <span>Set Up Profile</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        ) : currentCard ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>
                Hi, <strong className="text-zinc-800 dark:text-zinc-200">{myProfile.name}</strong>
              </span>
              <span>
                {remainingCards.length} {remainingCards.length === 1 ? 'profile' : 'profiles'} left
              </span>
            </div>

            {lastActionNote && (
              <div
                role="status"
                className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-600 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                {lastActionNote}
              </div>
            )}

            <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              {/* Card Header */}
              <div className="border-b border-zinc-100 p-5 dark:border-zinc-800 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      aria-hidden="true"
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-xs"
                    >
                      {getInitials(currentCard.profile.name)}
                    </div>
                    <div>
                      <h1 className="text-xl font-bold tracking-tight">
                        {currentCard.profile.name}, {currentCard.profile.age}
                      </h1>
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {currentCard.profile.gender}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${getMatchBadgeClasses(
                      currentCard.compatibility.score,
                    )}`}
                  >
                    {currentCard.compatibility.score}% Match
                  </span>
                </div>

                {/* Location & Budget */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex items-center gap-2 rounded-xl bg-zinc-50 px-3 py-2.5 text-sm dark:bg-zinc-950">
                    <MapPin className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    <span className="truncate font-medium">{currentCard.profile.location}</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-zinc-50 px-3 py-2.5 text-sm dark:bg-zinc-950">
                    <IndianRupee
                      className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400"
                      aria-hidden="true"
                    />
                    <span className="font-medium">
                      ₹{currentCard.profile.budget.toLocaleString('en-IN')}
                      <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                        {' '}
                        / month
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="space-y-5 p-5 sm:p-6">
                <div>
                  <h2 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    About
                  </h2>
                  <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {currentCard.profile.bio}
                  </p>
                </div>

                <div>
                  <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Lifestyle
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-800">
                      {currentCard.profile.sleepSchedule === 'Early Bird' ? (
                        <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
                      ) : (
                        <Moon className="h-4 w-4 text-indigo-500" aria-hidden="true" />
                      )}
                      <span>{currentCard.profile.sleepSchedule}</span>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-800">
                      <Sparkles className="h-4 w-4 text-sky-500" aria-hidden="true" />
                      <span>{currentCard.profile.cleanliness}</span>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-800">
                      {currentCard.profile.smoking ? (
                        <Cigarette className="h-4 w-4 text-orange-500" aria-hidden="true" />
                      ) : (
                        <CigaretteOff className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      )}
                      <span>{currentCard.profile.smoking ? 'Smoker' : 'Non-smoker'}</span>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-800">
                      <PawPrint className="h-4 w-4 text-pink-500" aria-hidden="true" />
                      <span>
                        {currentCard.profile.pets === 'Love'
                          ? 'Loves pets'
                          : currentCard.profile.pets === 'Okay'
                            ? 'Okay with pets'
                            : 'No pets'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-800">
                      <Wine className="h-4 w-4 text-purple-500" aria-hidden="true" />
                      <span>
                        {currentCard.profile.alcohol === 'No'
                          ? 'No alcohol'
                          : currentCard.profile.alcohol === 'Socially'
                            ? 'Drinks socially'
                            : 'Drinks alcohol'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-800">
                      <Utensils className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                      <span>{currentCard.profile.diet}</span>
                    </div>
                  </div>
                </div>

                {/* Compatibility Breakdown */}
                <div>
                  <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Compatibility Breakdown
                  </h2>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
                      Budget {currentCard.compatibility.budget}/{COMPATIBILITY_MAX.budget}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
                      Location {currentCard.compatibility.location}/{COMPATIBILITY_MAX.location}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
                      Sleep {currentCard.compatibility.sleepSchedule}/{COMPATIBILITY_MAX.sleepSchedule}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
                      Cleanliness {currentCard.compatibility.cleanliness}/{COMPATIBILITY_MAX.cleanliness}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
                      Smoking {currentCard.compatibility.smoking}/{COMPATIBILITY_MAX.smoking}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
                      Pets {currentCard.compatibility.pets}/{COMPATIBILITY_MAX.pets}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
                      Alcohol {currentCard.compatibility.alcohol}/{COMPATIBILITY_MAX.alcohol}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-zinc-800">
                      Diet {currentCard.compatibility.diet}/{COMPATIBILITY_MAX.diet}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handlePass(currentCard.profile.id, currentCard.profile.name)}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>Pass</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleConnect(currentCard.profile.id, currentCard.profile.name)}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.98]"
                  >
                    <Heart className="h-4 w-4" aria-hidden="true" />
                    <span>Connect</span>
                  </button>
                </div>
              </div>
            </article>
          </div>
        ) : (
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Heart className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">You&apos;ve seen all profiles</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {matchedIds.length > 0
                ? `You've connected with ${matchedIds.length} potential ${
                    matchedIds.length === 1 ? 'flatmate' : 'flatmates'
                  }.`
                : 'No connections yet — you can review skipped profiles or update your preferences.'}
            </p>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/matches"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                <span>View Matches ({matchedIds.length})</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              {passedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetPassed}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Review Skipped ({passedIds.length})</span>
                </button>
              )}
            </div>

            <div className="mt-4">
              <Link
                href="/"
                className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Edit my profile
              </Link>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
