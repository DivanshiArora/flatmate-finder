'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Cigarette,
  CigaretteOff,
  Home as HomeIcon,
  IndianRupee,
  MapPin,
  Moon,
  PawPrint,
  Sparkles,
  Sun,
  Utensils,
  Wine,
} from 'lucide-react';
import type {
  AlcoholPreference,
  CleanlinessLevel,
  DietPreference,
  PetPreference,
  SleepSchedule,
  UserProfile,
} from '@/types/flatmate';

const GENDER_OPTIONS = ['Female', 'Male', 'Non-binary', 'Prefer not to say'] as const;

const POPULAR_LOCATIONS = [
  'Indiranagar, Bengaluru',
  'Koramangala, Bengaluru',
  'Hauz Khas, Delhi',
  'Saket, Delhi',
  'Bandra West, Mumbai',
  'Powai, Mumbai',
] as const;

const BUDGET_PRESETS = [15000, 20000, 25000, 30000] as const;

const CLEANLINESS_OPTIONS: { value: CleanlinessLevel; hint: string }[] = [
  { value: 'Neat Freak', hint: 'Spotless daily' },
  { value: 'Chill', hint: 'Tidy enough' },
  { value: 'Messy', hint: 'Lived-in vibe' },
];

const PET_OPTIONS: { value: PetPreference; label: string }[] = [
  { value: 'Love', label: 'Love pets' },
  { value: 'Okay', label: 'Okay with pets' },
  { value: 'No', label: 'No pets' },
];

const ALCOHOL_OPTIONS: AlcoholPreference[] = ['No', 'Socially', 'Yes'];

const DIET_OPTIONS: DietPreference[] = ['Veg', 'Non-Veg', 'Eggetarian'];

interface FormErrors {
  name?: string;
  age?: string;
  location?: string;
  budget?: string;
  bio?: string;
  storage?: string;
}

export default function Home() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<string>('Female');
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState('22000');
  const [sleepSchedule, setSleepSchedule] = useState<SleepSchedule>('Early Bird');
  const [cleanliness, setCleanliness] = useState<CleanlinessLevel>('Chill');
  const [smoking, setSmoking] = useState<boolean>(false);
  const [pets, setPets] = useState<PetPreference>('Okay');
  const [alcohol, setAlcohol] = useState<AlcoholPreference>('Socially');
  const [diet, setDiet] = useState<DietPreference>('Veg');
  const [bio, setBio] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }

    const parsedAge = Number(age);
    if (!age.trim() || Number.isNaN(parsedAge) || parsedAge < 18 || parsedAge > 99) {
      nextErrors.age = 'Enter a valid age between 18 and 99.';
    }

    if (!location.trim()) {
      nextErrors.location = 'Enter your preferred area and city.';
    }

    const parsedBudget = Number(budget);
    if (!budget.trim() || Number.isNaN(parsedBudget) || parsedBudget < 1000) {
      nextErrors.budget = 'Enter a monthly budget of at least ₹1,000.';
    }

    if (bio.trim().length < 10) {
      nextErrors.bio = 'Write at least a short intro (10+ characters).';
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const profile: UserProfile = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `user-${Date.now()}`,
      name: name.trim(),
      age: Number(age),
      gender,
      budget: Number(budget),
      location: location.trim(),
      sleepSchedule,
      cleanliness,
      smoking,
      pets,
      alcohol,
      diet,
      bio: bio.trim(),
    };

    try {
      localStorage.setItem('myProfile', JSON.stringify(profile));
      router.push('/discover');
    } catch {
      setIsSubmitting(false);
      setErrors({
        storage: 'Could not save your profile in this browser. Please check storage permissions.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] px-4 py-6 text-slate-900 sm:py-10">
      <main className="mx-auto w-full max-w-lg">
        <header className="mb-6 space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F6C8C0] bg-[#FFF1EE] px-3 py-1 text-xs font-semibold text-[#C84331]">
            <HomeIcon className="h-3.5 w-3.5 text-[#E85D4A]" aria-hidden="true" />
            <span>Flatmate Finder</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Create your flatmate profile
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Share your lifestyle and budget to match with compatible flatmates in your city.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 rounded-3xl border border-[#ECE8E0] bg-white p-5 shadow-[0_10px_30px_-14px_rgba(30,36,43,0.12)] sm:p-7"
        >
          {/* Basic Details */}
          <section className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Basics
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Priya Verma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#E85D4A] focus:bg-white focus:ring-2 focus:ring-[#E85D4A]/20"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="age" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Age
                </label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  inputMode="numeric"
                  min={18}
                  max={99}
                  placeholder="25"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#E85D4A] focus:bg-white focus:ring-2 focus:ring-[#E85D4A]/20"
                />
                {errors.age && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.age}</p>
                )}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-800">Gender</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {GENDER_OPTIONS.map((option) => {
                  const active = gender === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setGender(option)}
                      className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-[#E85D4A] bg-[#FFF1EE] text-[#C84331]'
                          : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-600 hover:border-slate-300 hover:text-slate-900'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Location & Budget */}
          <section className="space-y-4 border-t border-[#F1EDE5] pt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Location & Budget
            </h2>

            <div>
              <label htmlFor="location" className="mb-1.5 block text-sm font-medium text-slate-800">
                Preferred locality & city
              </label>
              <div className="relative">
                <MapPin
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#E85D4A]"
                  aria-hidden="true"
                />
                <input
                  id="location"
                  name="location"
                  type="text"
                  placeholder="e.g. Indiranagar, Bengaluru"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#E85D4A] focus:bg-white focus:ring-2 focus:ring-[#E85D4A]/20"
                />
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {POPULAR_LOCATIONS.map((spot) => (
                  <button
                    key={spot}
                    type="button"
                    onClick={() => setLocation(spot)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      location === spot
                        ? 'border-[#E85D4A] bg-[#FFF1EE] font-semibold text-[#C84331]'
                        : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {spot}
                  </button>
                ))}
              </div>
              {errors.location && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.location}</p>
              )}
            </div>

            <div>
              <label htmlFor="budget" className="mb-1.5 block text-sm font-medium text-slate-800">
                Monthly rent budget
              </label>
              <div className="relative">
                <IndianRupee
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#E85D4A]"
                  aria-hidden="true"
                />
                <input
                  id="budget"
                  name="budget"
                  type="number"
                  inputMode="numeric"
                  min={1000}
                  step={500}
                  placeholder="22000"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] pr-16 pl-9 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#E85D4A] focus:bg-white focus:ring-2 focus:ring-[#E85D4A]/20"
                />
                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-medium text-slate-400">
                  / month
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setBudget(String(amount))}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      Number(budget) === amount
                        ? 'border-[#E85D4A] bg-[#FFF1EE] font-semibold text-[#C84331]'
                        : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    ₹{amount.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
              {errors.budget && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.budget}</p>
              )}
            </div>
          </section>

          {/* Lifestyle Preferences */}
          <section className="space-y-4 border-t border-[#F1EDE5] pt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Lifestyle
            </h2>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-800">Sleep schedule</span>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { value: 'Early Bird', sub: 'Up early, lights out by 11', Icon: Sun },
                    { value: 'Night Owl', sub: 'Active late, chill mornings', Icon: Moon },
                  ] as const
                ).map(({ value, sub, Icon }) => {
                  const active = sleepSchedule === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSleepSchedule(value)}
                      className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-[#E85D4A] bg-[#FFF1EE] text-[#A83324]'
                          : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-[#E85D4A]' : 'text-slate-500'}`}
                          aria-hidden="true"
                        />
                        {value}
                      </span>
                      <span className="text-xs opacity-75">{sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <Sparkles className="h-4 w-4 text-[#E85D4A]" aria-hidden="true" />
                Cleanliness
              </span>
              <div className="grid grid-cols-3 gap-2">
                {CLEANLINESS_OPTIONS.map(({ value, hint }) => {
                  const active = cleanliness === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCleanliness(value)}
                      className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition ${
                        active
                          ? 'border-[#E85D4A] bg-[#FFF1EE] text-[#C84331]'
                          : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-xs font-semibold sm:text-sm">{value}</span>
                      <span className="text-[11px] opacity-75">{hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="mb-1.5 block text-sm font-medium text-slate-800">Smoking</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={!smoking}
                    onClick={() => setSmoking(false)}
                    className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                      !smoking
                        ? 'border-[#E85D4A] bg-[#FFF1EE] text-[#C84331]'
                        : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <CigaretteOff className="h-4 w-4" aria-hidden="true" />
                    No
                  </button>
                  <button
                    type="button"
                    aria-pressed={smoking}
                    onClick={() => setSmoking(true)}
                    className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                      smoking
                        ? 'border-[#E85D4A] bg-[#FFF1EE] text-[#C84331]'
                        : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <Cigarette className="h-4 w-4" aria-hidden="true" />
                    Yes
                  </button>
                </div>
              </div>

              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800">
                  <PawPrint className="h-4 w-4 text-[#E85D4A]" aria-hidden="true" />
                  Pets
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {PET_OPTIONS.map(({ value, label }) => {
                    const active = pets === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPets(value)}
                        title={label}
                        className={`min-h-11 rounded-xl border px-2 text-xs font-semibold transition ${
                          active
                            ? 'border-[#E85D4A] bg-[#FFF1EE] text-[#C84331]'
                            : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800">
                  <Wine className="h-4 w-4 text-[#E85D4A]" aria-hidden="true" />
                  Alcohol
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {ALCOHOL_OPTIONS.map((option) => {
                    const active = alcohol === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAlcohol(option)}
                        className={`min-h-11 rounded-xl border px-2 text-xs font-semibold transition ${
                          active
                            ? 'border-[#E85D4A] bg-[#FFF1EE] text-[#C84331]'
                            : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800">
                  <Utensils className="h-4 w-4 text-[#E85D4A]" aria-hidden="true" />
                  Diet
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {DIET_OPTIONS.map((option) => {
                    const active = diet === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDiet(option)}
                        className={`min-h-11 rounded-xl border px-2 text-xs font-semibold transition ${
                          active
                            ? 'border-[#E85D4A] bg-[#FFF1EE] text-[#C84331]'
                            : 'border-[#E8E3DA] bg-[#FAF9F6] text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Bio */}
          <section className="space-y-2 border-t border-[#F1EDE5] pt-5">
            <div className="flex items-center justify-between">
              <label htmlFor="bio" className="text-sm font-medium text-slate-800">
                Short bio
              </label>
              <span className="text-xs text-slate-400">{bio.length}/240</span>
            </div>
            <textarea
              id="bio"
              name="bio"
              rows={3}
              maxLength={240}
              placeholder="Tell potential flatmates about your work routine, hobbies, food habits, or what kind of home vibe you're looking for..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full resize-none rounded-xl border border-[#E2DDD4] bg-[#FAF9F6] p-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#E85D4A] focus:bg-white focus:ring-2 focus:ring-[#E85D4A]/20"
            />
            {errors.bio && (
              <p className="text-xs font-medium text-red-600">{errors.bio}</p>
            )}
          </section>

          {errors.storage && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {errors.storage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#E85D4A] px-5 text-sm font-semibold text-white shadow-md shadow-[#E85D4A]/25 transition hover:bg-[#D44D3A] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{isSubmitting ? 'Saving profile...' : 'Save & Discover Flatmates'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </main>
    </div>
  );
}
