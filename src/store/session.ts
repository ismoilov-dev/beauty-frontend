import { create } from "zustand";
import type { UserOut } from "../api/types";

interface SessionState {
  token: string | null;
  user: UserOut | null;
  blocked: boolean;
  loggedOut: boolean;
  set(token: string, user: UserOut): void;
  setUser(user: UserOut): void;
  setBlocked(): void;
  setLoggedOut(): void;
}

// Token faqat xotirada (persist YO'Q).
export const useSession = create<SessionState>((set) => ({
  token: null, user: null, blocked: false, loggedOut: false,
  set: (token, user) => set({ token, user, loggedOut: false }),
  setUser: (user) => set({ user }),
  setBlocked: () => set({ blocked: true }),
  setLoggedOut: () => set({ loggedOut: true, token: null }),
}));
