export type SleepSchedule = 'Early Bird' | 'Night Owl';

export type CleanlinessLevel = 'Neat Freak' | 'Chill' | 'Messy';

export type PetPreference = 'Love' | 'Okay' | 'No';

export type AlcoholPreference = 'No' | 'Socially' | 'Yes';

export type DietPreference = 'Veg' | 'Non-Veg' | 'Eggetarian';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: string;
  budget: number;
  location: string;
  sleepSchedule: SleepSchedule;
  cleanliness: CleanlinessLevel;
  smoking: boolean;
  pets: PetPreference;
  alcohol: AlcoholPreference;
  diet: DietPreference;
  bio: string;
}
