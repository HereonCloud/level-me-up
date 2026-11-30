import { create } from "zustand";

interface ProfileState {
  name: string;
  goals: string;
  wants: string;
  nonNegotiables: string;
  setName: (name: string) => void;
  setGoals: (goals: string) => void;
  setWants: (wants: string) => void;
  setNonNegotiables: (nonNegotiables: string) => void;
}

export const useProfileStore = create<ProfileState>((set) => ({
  name: "",
  goals: "",
  wants: "",
  nonNegotiables: "",
  setName: (name) => set({ name }),
  setGoals: (goals) => set({ goals }),
  setWants: (wants) => set({ wants }),
  setNonNegotiables: (nonNegotiables) => set({ nonNegotiables }),
}));
