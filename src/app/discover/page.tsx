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
  SlidersHorizontal,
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
import type { DietPreference } from '@/types/flatmate';

type DietFilter = 'All' | DietPreference;
type SmokingFilter = 'All' | 'No Smoking Only';
type AlcoholFilter = 'All' | 'No Alcohol Only';

const BUDGET_FILTER_OPTIONS = [18000, 20000, 22000, 25000, 30000, 35000] as const;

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
  const [dietFilter, setDietFilter] = useState<DietFilter>('All');
  const [smokingFilter, setSmokingFilter] = useState<SmokingFilter>('All');
  const [alcoholFilter, setAlcoholFilter] = useState<AlcoholFilter>('All');
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<string>('All');

  const isHydrated = rawProfile !== undefined;
  const myProfile = useMemo(() => parseProfile(rawProfile), [rawProfile]);
  const matchedIds = useMemo(() => parseMatches(rawMatches), [rawMatches]);

  const hasActiveFilters =
    dietFilter !== 'All' ||
    smokingFilter !== 'All' ||
    alcoholFilter !== 'All' ||
    maxBudgetFilter !== 'All';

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
    const maxBudget = maxBudgetFilter === 'All' ? null : Number(maxBudgetFilter);

    return scoredProfiles.filter(({ profile }) => {
      if (matchedSet.has(profile.id) || passedSet.has(profile.id)) return false;
      if (dietFilter !== 'All' && profile.diet !== dietFilter) return false;
      if (smokingFilter === 'No Smoking Only' && profile.smoking) return false;
      if (alcoholFilter === 'No Alcohol Only' && profile.alcohol !== 'No') return false;
      if (maxBudget !== null && profile.budget > maxBudget) return false;
      return true;
    });
  }, [
    scoredProfiles,
    matchedIds,
    passedIds,
    dietFilter,
    smokingFilter,
    alcoholFilter,
    maxBudgetFilter,
  ]);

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

  const handleResetFilters = () => {
    setDietFilter('All');
    setSmokingFilter('All');
    setAlcoholFilter('All');
    setMaxBudgetFilter('All');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      <TopNav matchCount={matchedIds.length} />

      <main className="mx-auto w-full max-w-lg px-4 py-6 sm:py-8">
        {!isHydrated ? (
          <div className="animate-pulse space-y-4 rounded-3xl border border-[#ECE8E0] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="h-14 w-14 rounded-2xl bg-[#EFECE4]" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 rounded bg-[#EFECE4]" />
                <div className="h-3 w-28 rounded bg-[#EFECE4]" />
              </div>
            </div>
            <div className="h-24 rounded-2xl bg-[#F7F5F0]" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="h-12 rounded-2xl bg-[#EFECE4]" />
              <div className="h-12 rounded-2xl bg-[#EFECE4]" />
            </div>
          </div>
        ) : !myProfile ? (
          <section className="rounded-3xl border border-[#ECE8E0] bg-white p-6 text-center shadow-[0_10px_30px_-14px_rgba(30,36,43,0.12)] sm:p-8">
            <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF1EE] text-[#E85D4A]">
              <UserCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Create your profile first
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              We need your budget, city, and lifestyle preferences to calculate compatibility scores
              with potential flatmates.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#E85D4A] px-5 text-sm font-semibold text-white shadow-sm shadow-[#E85D4A]/25 transition hover:bg-[#D44D3A]"
            >
              <span>Set Up Profile</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>
                Hi, <strong className="font-semibold text-slate-900">{myProfile.name}</strong>
              </span>
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs ring-1 ring-[#ECE8E0]">
                {remainingCards.length}{' '}
                {remainingCards.length === 1 ? 'matching profile' : 'matching profiles'} remain
              </span>
            </div>

            {/* Compact Filter Bar */}
            <section
              aria-label="Filter flatmates"
              className="rounded-2xl border border-[#ECE8E0] bg-white p-3.5 shadow-[0_6px_20px_-12px_rgba(30,36,43,0.1)]"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#E85D4A]" aria-hidden="true" />
                  <span>Filter profiles</span>
                </div>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  disabled={!hasActiveFilters}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#E85D4A] transition hover:bg-[#FFF1EE] disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="filter-diet"
                    className="mb-1 block text-[11px] font-medium text-slate-500"
                  >
                    Diet
                  </label>
                  <select
                    id="filter-diet"
                    value={dietFilter}
                    onChange={(event) => setDietFilter(event.target.value as DietFilter)}
                    className="h-9 w-full rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] px-2.5 text-xs font-medium text-slate-800 outline-none transition focus:border-[#E85D4A] focus:bg-white focus:ring-2 focus:ring-[#E85D4A]/20"
                  >
                    <option value="All">All</option>
                    <option value="Veg">Veg</option>
                    <option value="Non-Veg">Non-Veg</option>
                    <option value="Eggetarian">Eggetarian</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-budget"
                    className="mb-1 block text-[11px] font-medium text-slate-500"
                  >
                    Max Budget
                  </label>
                  <select
                    id="filter-budget"
                    value={maxBudgetFilter}
                    onChange={(event) => setMaxBudgetFilter(event.target.value)}
                    className="h-9 w-full rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] px-2.5 text-xs font-medium text-slate-800 outline-none transition focus:border-[#E85D4A] focus:bg-white focus:ring-2 focus:ring-[#E85D4A]/20"
                  >
                    <option value="All">All</option>
                    {BUDGET_FILTER_OPTIONS.map((amount) => (
                      <option key={amount} value={String(amount)}>
                        Up to ₹{amount.toLocaleString('en-IN')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-smoking"
                    className="mb-1 block text-[11px] font-medium text-slate-500"
                  >
                    Smoking
                  </label>
                  <select
                    id="filter-smoking"
                    value={smokingFilter}
                    onChange={(event) => setSmokingFilter(event.target.value as SmokingFilter)}
                    className="h-9 w-full rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] px-2.5 text-xs font-medium text-slate-800 outline-none transition focus:border-[#E85D4A] focus:bg-white focus:ring-2 focus:ring-[#E85D4A]/20"
                  >
                    <option value="All">All</option>
                    <option value="No Smoking Only">No Smoking Only</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-alcohol"
                    className="mb-1 block text-[11px] font-medium text-slate-500"
                  >
                    Alcohol
                  </label>
                  <select
                    id="filter-alcohol"
                    value={alcoholFilter}
                    onChange={(event) => setAlcoholFilter(event.target.value as AlcoholFilter)}
                    className="h-9 w-full rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] px-2.5 text-xs font-medium text-slate-800 outline-none transition focus:border-[#E85D4A] focus:bg-white focus:ring-2 focus:ring-[#E85D4A]/20"
                  >
                    <option value="All">All</option>
                    <option value="No Alcohol Only">No Alcohol Only</option>
                  </select>
                </div>
              </div>
            </section>

            {lastActionNote && (
              <div
                role="status"
                className="rounded-2xl border border-[#ECE8E0] bg-white px-4 py-2.5 text-xs font-medium text-slate-700 shadow-2xs"
              >
                {lastActionNote}
              </div>
            )}

            {currentCard ? (
              <article className="overflow-hidden rounded-3xl border border-[#ECE8E0] bg-white shadow-[0_12px_34px_-16px_rgba(30,36,43,0.14)]">
                {/* Profile Header */}
                <div className="border-b border-[#F1EDE5] p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        aria-hidden="true"
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E85D4A] to-[#D44D3A] text-lg font-bold text-white shadow-sm shadow-[#E85D4A]/25"
                      >
                        {getInitials(currentCard.profile.name)}
                      </div>
                      <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">
                          {currentCard.profile.name}, {currentCard.profile.age}
                        </h1>
                        <p className="text-xs font-medium text-slate-500">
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

                  {/* Location & Budget Chips */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E3DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-slate-800">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E85D4A]" aria-hidden="true" />
                      <span>{currentCard.profile.location}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E8E3DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-slate-800">
                      <IndianRupee
                        className="h-3.5 w-3.5 shrink-0 text-[#E85D4A]"
                        aria-hidden="true"
                      />
                      <span>
                        ₹{currentCard.profile.budget.toLocaleString('en-IN')}
                        <span className="font-normal text-slate-500"> / mo</span>
                      </span>
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="space-y-5 p-5 sm:p-6">
                  <div>
                    <h2 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      About
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {currentCard.profile.bio}
                    </p>
                  </div>

                  <div>
                    <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Lifestyle & Preferences
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E3DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-slate-700">
                        {currentCard.profile.sleepSchedule === 'Early Bird' ? (
                          <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                        ) : (
                          <Moon className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                        )}
                        <span>{currentCard.profile.sleepSchedule}</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E3DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-slate-700">
                        <Sparkles className="h-3.5 w-3.5 text-[#E85D4A]" aria-hidden="true" />
                        <span>{currentCard.profile.cleanliness}</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E3DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-slate-700">
                        {currentCard.profile.smoking ? (
                          <Cigarette className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                        ) : (
                          <CigaretteOff
                            className="h-3.5 w-3.5 text-emerald-600"
                            aria-hidden="true"
                          />
                        )}
                        <span>{currentCard.profile.smoking ? 'Smoker' : 'Non-smoker'}</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E3DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-slate-700">
                        <Wine className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                        <span>
                          {currentCard.profile.alcohol === 'No'
                            ? 'No alcohol'
                            : currentCard.profile.alcohol === 'Socially'
                              ? 'Drinks socially'
                              : 'Drinks alcohol'}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E3DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-slate-700">
                        <Utensils className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>{currentCard.profile.diet}</span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E3DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-slate-700">
                        <PawPrint className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                        <span>
                          {currentCard.profile.pets === 'Love'
                            ? 'Loves pets'
                            : currentCard.profile.pets === 'Okay'
                              ? 'Okay with pets'
                              : 'No pets'}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Compatibility Breakdown */}
                  <div>
                    <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Compatibility Breakdown
                    </h2>
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600">
                      <span className="rounded-full bg-[#F5F2EC] px-2.5 py-1">
                        Budget {currentCard.compatibility.budget}/{COMPATIBILITY_MAX.budget}
                      </span>
                      <span className="rounded-full bg-[#F5F2EC] px-2.5 py-1">
                        Location {currentCard.compatibility.location}/{COMPATIBILITY_MAX.location}
                      </span>
                      <span className="rounded-full bg-[#F5F2EC] px-2.5 py-1">
                        Sleep {currentCard.compatibility.sleepSchedule}/
                        {COMPATIBILITY_MAX.sleepSchedule}
                      </span>
                      <span className="rounded-full bg-[#F5F2EC] px-2.5 py-1">
                        Cleanliness {currentCard.compatibility.cleanliness}/
                        {COMPATIBILITY_MAX.cleanliness}
                      </span>
                      <span className="rounded-full bg-[#F5F2EC] px-2.5 py-1">
                        Smoking {currentCard.compatibility.smoking}/{COMPATIBILITY_MAX.smoking}
                      </span>
                      <span className="rounded-full bg-[#F5F2EC] px-2.5 py-1">
                        Pets {currentCard.compatibility.pets}/{COMPATIBILITY_MAX.pets}
                      </span>
                      <span className="rounded-full bg-[#F5F2EC] px-2.5 py-1">
                        Alcohol {currentCard.compatibility.alcohol}/{COMPATIBILITY_MAX.alcohol}
                      </span>
                      <span className="rounded-full bg-[#F5F2EC] px-2.5 py-1">
                        Diet {currentCard.compatibility.diet}/{COMPATIBILITY_MAX.diet}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handlePass(currentCard.profile.id, currentCard.profile.name)}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-[#E2DDD4] bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-[#FAF9F6] active:scale-[0.98]"
                    >
                      <X className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <span>Pass</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleConnect(currentCard.profile.id, currentCard.profile.name)
                      }
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#E85D4A] px-4 text-sm font-semibold text-white shadow-sm shadow-[#E85D4A]/25 transition hover:bg-[#D44D3A] active:scale-[0.98]"
                    >
                      <Heart className="h-4 w-4" aria-hidden="true" />
                      <span>Connect</span>
                    </button>
                  </div>
                </div>
              </article>
            ) : (
              <section className="rounded-3xl border border-[#ECE8E0] bg-white p-6 text-center shadow-[0_10px_30px_-14px_rgba(30,36,43,0.12)] sm:p-8">
                <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF1EE] text-[#E85D4A]">
                  <Heart className="h-6 w-6" aria-hidden="true" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  {hasActiveFilters ? 'No matching profiles' : "You've seen all profiles"}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {hasActiveFilters
                    ? 'Try loosening or resetting your filters to see more flatmates.'
                    : matchedIds.length > 0
                      ? `You've connected with ${matchedIds.length} potential ${
                          matchedIds.length === 1 ? 'flatmate' : 'flatmates'
                        }.`
                      : 'No connections yet — you can review skipped profiles or update your preferences.'}
                </p>

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#E85D4A] px-5 text-sm font-semibold text-white shadow-sm shadow-[#E85D4A]/25 transition hover:bg-[#D44D3A]"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Reset Filters</span>
                    </button>
                  ) : (
                    <Link
                      href="/matches"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#E85D4A] px-5 text-sm font-semibold text-white shadow-sm shadow-[#E85D4A]/25 transition hover:bg-[#D44D3A]"
                    >
                      <span>View Matches ({matchedIds.length})</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}

                  {passedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleResetPassed}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-[#E2DDD4] bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-[#FAF9F6]"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Review Skipped ({passedIds.length})</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-center gap-4">
                  <Link
                    href="/matches"
                    className="text-xs font-semibold text-[#E85D4A] hover:underline"
                  >
                    View matches ({matchedIds.length})
                  </Link>
                  <Link
                    href="/"
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                  >
                    Edit my profile
                  </Link>
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
