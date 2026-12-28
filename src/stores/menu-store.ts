import { create } from "zustand";

import { fetchMenus, type CanteenMenu } from "@/services/canteens";
import { readSavedMenus, saveMenus } from "@/services/menu-storage";
import { toDateId } from "@/utils/dates";

type MenuState = {
    menus: CanteenMenu[];
    updatedAt: number | null;
    refreshing: boolean;
    /** Whether the last download failed. */
    failed: boolean;
    /** Downloads the menus, unless they were downloaded a short while ago. */
    refresh: () => Promise<void>;
};

const FRESH_FOR = 30 * 60 * 1000;

/** Menus last until the final day they cover, which is the end of the week. */
export function menusExpired(menus: CanteenMenu[], now: Date) {
    const today = toDateId(now);
    return !menus.some((menu) => menu.days.some((day) => day.dateId >= today));
}

export const useMenuStore = create<MenuState>()((set, get) => ({
    menus: [],
    updatedAt: null,
    ...readSavedMenus(),
    refreshing: false,
    failed: false,
    refresh: async () => {
        const { menus, updatedAt, refreshing } = get();
        const age = Date.now() - (updatedAt ?? 0);
        const fresh = age >= 0 && age < FRESH_FOR && !menusExpired(menus, new Date());
        if (refreshing || fresh) {
            return;
        }

        set({ refreshing: true });
        try {
            const downloaded = { menus: await fetchMenus(), updatedAt: Date.now() };
            set({ ...downloaded, refreshing: false, failed: false });
            saveMenus(downloaded);
        } catch (error) {
            console.warn("Could not update the menus:", error);
            set({ refreshing: false, failed: true });
        }
    },
}));
