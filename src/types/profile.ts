export type GeneratedProfile = {
  name: string;
  goals: string[];
  wants: string[];
  nonNegotiables: string[];
};

export type SavedProfile = GeneratedProfile & {
  id: number;
};

export type StoredProfile = Omit<
  SavedProfile,
  "goals" | "wants" | "nonNegotiables"
> & {
  goals: string;
  wants: string;
  nonNegotiables: string;
};

export type QuestProfileInput = {
  name: string;
  goals: string;
  wants: string;
  nonNegotiables: string;
};
