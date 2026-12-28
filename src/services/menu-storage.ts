import { File, Paths } from "expo-file-system";

import type { CanteenMenu } from "./canteens";

export type SavedMenus = {
    menus: CanteenMenu[];
    /** When they were downloaded, in milliseconds. */
    updatedAt: number;
};

const NAME = "menus.json";

const menusFile = () => new File(Paths.document, NAME);

const storage = {
    read: () => {
        const file = menusFile();
        return file.exists ? file.textSync() : null;
    },
    write: (text: string) => {
        const file = menusFile();
        if (!file.exists) file.create();
        file.writeSync(text);
    },
};

/** The menus from the last download, or null when there are none or they cannot be read. */
export function readSavedMenus(): SavedMenus | null {
    try {
        const saved = JSON.parse(storage.read() ?? "null") as SavedMenus | null;
        return Array.isArray(saved?.menus) && typeof saved.updatedAt === "number" ? saved : null;
    } catch (error) {
        console.warn("Could not read the saved menus:", error);
        return null;
    }
}

export function saveMenus(saved: SavedMenus) {
    try {
        storage.write(JSON.stringify(saved));
    } catch (error) {
        console.warn("Could not save the menus:", error);
    }
}
