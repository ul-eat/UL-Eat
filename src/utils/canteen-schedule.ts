import type { Canteen } from "@/services/canteens";
import { fromDateId, minutesOfDay, toDateId, toMinutes } from "@/utils/dates";

export type Slot = {
    name: string;
    open: string;
    close: string;
};

export type WeekSchedule = Slot[][];

function mealSlot(name: string, hours: Canteen["hours"], weekday: number): Slot | null {
    const period =
        name === "Almoço"
            ? weekday === 6
                ? (hours.saturday ?? hours.lunch)
                : hours.lunch
            : name === "Jantar"
              ? hours.dinner
              : null;
    return period ? { name, ...period } : null;
}

function defaultSlots(hours: Canteen["hours"], weekday: number) {
    const names = weekday === 0 ? [] : weekday === 6 ? ["Almoço"] : ["Almoço", "Jantar"];
    if (weekday === 6 && !hours.saturday) {
        return [];
    }
    return names
        .map((name) => mealSlot(name, hours, weekday))
        .filter((slot): slot is Slot => slot !== null);
}

export function weekSchedule(canteen: Canteen): WeekSchedule {
    return Array.from({ length: 7 }, (_, weekday) => {
        if (weekday === 0) {
            return [];
        }
        if (canteen.days.length === 0) {
            return defaultSlots(canteen.hours, weekday);
        }
        const day = canteen.days.find((item) => fromDateId(item.dateId).getDay() === weekday);
        if (!day) {
            return [];
        }
        const meals = day.meals.filter((meal) => meal.dishes.length > 0);
        if (meals.length === 0) {
            return day.notes ? defaultSlots(canteen.hours, weekday) : [];
        }
        return meals
            .map((meal) => mealSlot(meal.type, canteen.hours, weekday))
            .filter((slot): slot is Slot => slot !== null);
    });
}

export function openSlot(schedule: WeekSchedule, now: Date) {
    const minutes = minutesOfDay(now);
    return (
        schedule[now.getDay()].find(
            (slot) => minutes >= toMinutes(slot.open) && minutes < toMinutes(slot.close),
        ) ?? null
    );
}

export function nextSlot(schedule: WeekSchedule, now: Date) {
    const minutes = minutesOfDay(now);
    for (let offset = 0; offset < 7; offset++) {
        const weekday = (now.getDay() + offset) % 7;
        const slot = schedule[weekday].find((item) => offset > 0 || toMinutes(item.open) > minutes);
        if (slot) {
            return { slot, offset, weekday };
        }
    }
    return null;
}

export function currentMeal(canteen: Canteen, now: Date) {
    const today = canteen.days.find((day) => day.dateId === toDateId(now));
    const meals = today?.meals.filter((meal) => meal.dishes.length > 0) ?? [];
    const type = minutesOfDay(now) < toMinutes(canteen.hours.lunch.close) ? "Almoço" : "Jantar";
    return {
        meal: meals.find((meal) => meal.type === type) ?? meals[meals.length - 1],
        notes: today?.notes,
    };
}
