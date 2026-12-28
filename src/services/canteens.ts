import { parse, HTMLElement } from "node-html-parser";

import { Canteens, type CanteenInfo, type PaymentMethod } from "@/constants/canteens";
import { withDeadline } from "@/utils/deadline";

import { ENDPOINTS } from "./config";
import { request } from "./http";

export type Dish = {
    name: string;
};

export type Meal = {
    type: string;
    dishes: Dish[];
};

export type DailyMenu = {
    dateId: string;
    dateText: string;
    meals: Meal[];
    notes?: string;
};

export type Canteen = Pick<CanteenInfo, "id" | "location" | "prices" | "hours"> & {
    paymentMethods: PaymentMethod[];
    days: DailyMenu[];
};

export type CanteenMenu = Pick<Canteen, "id" | "days">;

/** The SAS page sometimes puts two spaces between words, as in "à Portuguesa  com Batata". */
const cleanText = (text: string) => text.replace(/\s+/g, " ").trim();

const parseMenus = (html: string): CanteenMenu[] => {
    const root = parse(html);
    const canteenMap = new Map<string, CanteenMenu>();

    const dayBlocks = root.querySelectorAll(".multi-collapse");

    for (const day of dayBlocks) {
        const dateId = day.id.replace("multiCollapse_", "");
        const canteenMenus = day.querySelectorAll(".menus");

        for (const menuBlock of canteenMenus) {
            const title1 = menuBlock.querySelector(".title_1");
            if (!title1) continue;

            const canteenName = cleanText(title1.childNodes[0].text);
            const dateText =
                cleanText(menuBlock.querySelector("small.text-muted")?.text ?? "") || dateId;

            if (!canteenMap.has(canteenName)) {
                canteenMap.set(canteenName, { id: canteenName, days: [] });
            }
            const canteen = canteenMap.get(canteenName)!;

            const dailyMenu: DailyMenu = { dateId, dateText, meals: [] };

            const fallbackText = cleanText(menuBlock.querySelector("p:not([class])")?.text ?? "");

            if (fallbackText) {
                dailyMenu.notes = fallbackText;
                canteen.days.push(dailyMenu);
                continue;
            }

            let currentMeal: Meal | null = null;

            for (const node of menuBlock.childNodes) {
                if (node.nodeType === 1) {
                    const el = node as HTMLElement;

                    if (el.classList.contains("title_2")) {
                        currentMeal = { type: cleanText(el.text), dishes: [] };
                        dailyMenu.meals.push(currentMeal);
                    } else if (el.classList.contains("nome_prato")) {
                        if (currentMeal) {
                            currentMeal.dishes.push({ name: cleanText(el.text) });
                        }
                    }
                }
            }

            canteen.days.push(dailyMenu);
        }
    }

    return Array.from(canteenMap.values());
};

const MENU_TIMEOUT = 15000;

/** The page holds the menus of every canteen for the week. */
export async function fetchMenus() {
    const page = await withDeadline((signal) => request(ENDPOINTS.menu.page, { signal }), {
        timeout: MENU_TIMEOUT,
    });
    const menus = parseMenus(page.html);
    if (menus.length === 0) {
        throw new Error(`No menus on the page (status ${page.status})`);
    }
    return menus;
}

export function findCanteen(id: string, menus: CanteenMenu[]): Canteen | null {
    const info = Canteens.find((item) => item.id === id);
    if (!info) {
        return null;
    }
    return {
        id: info.id,
        location: info.location,
        prices: info.prices,
        hours: info.hours,
        paymentMethods: info.paymentMethods ?? ["qr", "card"],
        days: menus.find((menu) => menu.id === id)?.days ?? [],
    };
}
