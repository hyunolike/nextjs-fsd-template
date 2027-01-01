import { create } from "zustand";
import { tokenStorage } from "@/shared/lib";
export type SessionStatus =
  "checking" | "authenticated" | "unauthenticated" | "error";
interface SessionState {
  status: SessionStatus;
  failure: "bootstrap" | "logout" | null;
  attempt: number;
  signIn: (token: string) => void;
  beginAuth: () => void;
  signOut: () => void;
  retry: () => void;
}
export const useSessionStore = create<SessionState>((set) => ({
  status: "checking",
  failure: null,
  attempt: 0,
  signIn: (token) => {
    tokenStorage.set(token);
    set({ status: "authenticated", failure: null });
  },
  beginAuth: () => {
    tokenStorage.clear();
    set({ status: "checking", failure: null });
  },
  signOut: () => {
    tokenStorage.clear();
    set({ status: "unauthenticated", failure: null });
  },
  retry: () =>
    set((state) => ({
      status: "checking",
      failure: null,
      attempt: state.attempt + 1,
    })),
}));
