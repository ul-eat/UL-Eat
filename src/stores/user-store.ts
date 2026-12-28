import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

import { ensureSession, isRejectedLogin, logout } from "@/services/auth";
import { isStudentEmail } from "@/utils/student-email";

export type UserCredentials = {
    username: string;
    password: string;
};

type UserState = UserCredentials & {
    sessionChecked: boolean;
    guest: boolean;
    signIn: (user: UserCredentials) => void;
    signOut: () => void;
    enterAsGuest: () => void;
    verifySession: () => Promise<void>;
};

const emptyUser: UserCredentials = {
    username: "",
    password: "",
};

const secureStorage: StateStorage = {
    getItem: (name) => SecureStore.getItemAsync(name),
    setItem: (name, value) => SecureStore.setItemAsync(name, value),
    removeItem: (name) => SecureStore.deleteItemAsync(name),
};

export const useUserStore = create<UserState>()(
    persist(
        (set, get) => ({
            ...emptyUser,
            sessionChecked: false,
            guest: false,
            signIn: (user) => set({ ...user, guest: false }),
            signOut: () => {
                const hadAccount = get().username.length > 0;
                set({ ...emptyUser, guest: false });
                if (hadAccount) {
                    // Nothing waits for it: a new login cancels it.
                    logout().catch(() => console.warn("Could not end the portal session"));
                }
            },
            enterAsGuest: () => set({ guest: true }),
            verifySession: async () => {
                const user = get();
                if (isUserValid(user)) {
                    try {
                        await ensureSession({ name: user.username, password: user.password });
                    } catch (error) {
                        // Offline or server trouble keeps the user: the QR screen signs in again.
                        console.warn("Could not verify the stored session:", error);
                        if (isRejectedLogin(error)) {
                            get().signOut();
                        }
                    }
                } else if (user.username || user.password) {
                    // Left over from an account type that is no longer accepted.
                    get().signOut();
                }
                set({ sessionChecked: true });
            },
        }),
        {
            name: "user-store",
            storage: createJSONStorage(() => secureStorage),
            partialize: ({ username, password, guest }) => ({
                username,
                password,
                guest,
            }),
            onRehydrateStorage: () => () => {
                queueMicrotask(() => useUserStore.getState().verifySession());
            },
        },
    ),
);

export function isUserValid({ username, password }: UserCredentials) {
    return isStudentEmail(username) && password.length > 0;
}
