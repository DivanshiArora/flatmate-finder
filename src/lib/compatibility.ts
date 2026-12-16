import type {
  AlcoholPreference,
  CleanlinessLevel,
  DietPreference,
  PetPreference,
  UserProfile,
} from '@/types/flatmate';

export const COMPATIBILITY_MAX = {
  budget: 20,
  location: 20,
  sleepSchedule: 12,
  cleanliness: 12,
  smoking: 10,
  pets: 8,
  alcohol: 9,
  diet: 9,
} as const;

const CLEANLINESS_RANK: Record<CleanlinessLevel, number> = {
  'Neat Freak': 0,
  Chill: 1,
  Messy: 2,
};

const ALCOHOL_RANK: Record<AlcoholPreference, number> = {
  No: 0,
  Socially: 1,
  Yes: 2,
};

const DIET_RANK: Record<DietPreference, number> = {
  Veg: 0,
  Eggetarian: 1,
  'Non-Veg': 2,
};

const CITY_ALIASES: Record<string, string> = {
  bangalore: 'bengaluru',
  bengaluru: 'bengaluru',
  blr: 'bengaluru',
  delhi: 'delhi',
  'new delhi': 'delhi',
  ncr: 'delhi',
  mumbai: 'mumbai',
  bombay: 'mumbai',
};

function normalizeLocationParts(location: string): { full: string; city: string; tokens: string[] } {
  const full = location.trim().toLowerCase();
  const parts = full
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  const rawCity = parts[parts.length - 1] ?? '';
  const city = CITY_ALIASES[rawCity] ?? rawCity;
  const tokens = full
    .split(/[\s,]+/)
    .map((token) => CITY_ALIASES[token] ?? token)
    .filter((token) => token.length > 1);

  return { full, city, tokens };
}

function scoreBudget(myBudget: number, candidateBudget: number): number {
  const maxBudget = Math.max(myBudget, candidateBudget, 1);
  const diffRatio = Math.abs(myBudget - candidateBudget) / maxBudget;

  // Within 5% difference gets full marks; decays linearly to 0 at 50%+ difference.
  if (diffRatio <= 0.05) return COMPATIBILITY_MAX.budget;
  return Math.round(COMPATIBILITY_MAX.budget * Math.max(0, 1 - (diffRatio - 0.05) / 0.45));
}

function scoreLocation(myLocation: string, candidateLocation: string): number {
  const mine = normalizeLocationParts(myLocation);
  const theirs = normalizeLocationParts(candidateLocation);

  if (!mine.full || !theirs.full) return 0;
  if (mine.full === theirs.full) return COMPATIBILITY_MAX.location;
  if (mine.city && mine.city === theirs.city) return 14;

  const myTokenSet = new Set(mine.tokens);
  const hasOverlap = theirs.tokens.some((token) => myTokenSet.has(token));
  return hasOverlap ? 10 : 0;
}

function scorePets(mine: PetPreference, theirs: PetPreference): number {
  if (mine === theirs) return COMPATIBILITY_MAX.pets;
  if ((mine === 'Love' && theirs === 'Okay') || (mine === 'Okay' && theirs === 'Love')) return 5;
  if ((mine === 'Okay' && theirs === 'No') || (mine === 'No' && theirs === 'Okay')) return 2;
  return 0;
}

function scoreByRankDistance<T extends string>(
  mine: T,
  theirs: T,
  rankMap: Record<T, number>,
  maxPoints: number,
  adjacentPoints: number,
): number {
  const diff = Math.abs(rankMap[mine] - rankMap[theirs]);
  if (diff === 0) return maxPoints;
  if (diff === 1) return adjacentPoints;
  return 0;
}

export interface CompatibilityBreakdown {
  score: number;
  budget: number;
  location: number;
  sleepSchedule: number;
  cleanliness: number;
  smoking: number;
  pets: number;
  alcohol: number;
  diet: number;
}

/**
 * Calculates a 0-100 compatibility percentage between two flatmate profiles
 * across budget overlap (20), location (20), sleepSchedule (12),
 * cleanliness (12), smoking (10), pets (8), alcohol (9), and diet (9).
 */
export function calculateCompatibility(
  myProfile: UserProfile,
  candidate: UserProfile,
): CompatibilityBreakdown {
  const budget = scoreBudget(myProfile.budget, candidate.budget);
  const location = scoreLocation(myProfile.location, candidate.location);
  const sleepSchedule =
    myProfile.sleepSchedule === candidate.sleepSchedule ? COMPATIBILITY_MAX.sleepSchedule : 0;
  const cleanliness = scoreByRankDistance(
    myProfile.cleanliness,
    candidate.cleanliness,
    CLEANLINESS_RANK,
    COMPATIBILITY_MAX.cleanliness,
    6,
  );
  const smoking = myProfile.smoking === candidate.smoking ? COMPATIBILITY_MAX.smoking : 0;
  const pets = scorePets(myProfile.pets, candidate.pets);
  const alcohol = scoreByRankDistance(
    myProfile.alcohol,
    candidate.alcohol,
    ALCOHOL_RANK,
    COMPATIBILITY_MAX.alcohol,
    5,
  );
  const diet = scoreByRankDistance(
    myProfile.diet,
    candidate.diet,
    DIET_RANK,
    COMPATIBILITY_MAX.diet,
    5,
  );

  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(budget + location + sleepSchedule + cleanliness + smoking + pets + alcohol + diet),
    ),
  );

  return {
    score,
    budget,
    location,
    sleepSchedule,
    cleanliness,
    smoking,
    pets,
    alcohol,
    diet,
  };
}
