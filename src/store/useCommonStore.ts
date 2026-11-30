import { create } from "zustand";

interface CommonState {
  hasNetwork: boolean;
  hasError: boolean;
  errorMessage: string;
  setHasNetwork: (hasNetwork: boolean) => void;
  setHasError: (hasError: boolean, errorMessage?: string) => void;
  clearError: () => void;
}

export const useCommonStore = create<CommonState>((set) => ({
  hasNetwork: true,
  hasError: false,
  errorMessage: "",
  setHasNetwork: (hasNetwork) => set({ hasNetwork }),
  setHasError: (hasError, errorMessage) =>
    set((state) => ({
      hasError,
      errorMessage: hasError
        ? (errorMessage ?? state.errorMessage)
        : state.errorMessage,
    })),
  clearError: () => set({ hasError: false, errorMessage: "" }),
}));
