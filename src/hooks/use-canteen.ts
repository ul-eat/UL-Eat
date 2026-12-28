import { useEffect } from "react";

import { findCanteen } from "@/services/canteens";
import { menusExpired, useMenuStore } from "@/stores/menu-store";

export type MenuStatus = "ready" | "loading" | "failed";

/**
 * The canteen with its saved menu, which is updated in the background. Everything but the menu
 * is available offline from the start.
 */
export function useCanteen(canteenId: string) {
    const { menus, updatedAt, failed, refresh } = useMenuStore();

    useEffect(() => {
        refresh();
    }, [refresh, canteenId]);

    const available = !menusExpired(menus, new Date());
    const status: MenuStatus = available ? "ready" : failed ? "failed" : "loading";

    return {
        canteen: findCanteen(canteenId, available ? menus : []),
        status,
        /** When the menu shown was downloaded, if updating it failed. */
        outdatedSince: available && failed && updatedAt ? new Date(updatedAt) : null,
    };
}
