import { File, Paths } from "expo-file-system";
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

export type ThemePreference = "system" | "light" | "dark";

type SettingsState = {
    theme: ThemePreference;
    setTheme: (theme: ThemePreference) => void;
};

const settingsFile = (name: string) => new File(Paths.document, `${name}.json`);

/**
 * A plain file: settings are not secret, and reading them synchronously gives the first frame
 * the chosen theme.
 */
const fileStorage: StateStorage = {
    getItem: (name) => {
        const file = settingsFile(name);
        return file.exists ? file.textSync() : null;
    },
    setItem: (name, value) => {
        const file = settingsFile(name);
        if (!file.exists) file.create();
        file.writeSync(value);
    },
    removeItem: (name) => {
        const file = settingsFile(name);
        if (file.exists) file.delete();
    },
};

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            theme: "system",
            setTheme: (theme) => set({ theme }),
        }),
        {
            name: "settings-store",
            storage: createJSONStorage(() => fileStorage),
            partialize: ({ theme }) => ({ theme }),
        },
    ),
);
