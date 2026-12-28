export function toDateId(date: Date) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
}

export function fromDateId(dateId: string) {
    const [year, month, day] = dateId.split("-").map(Number);
    return new Date(year, month - 1, day);
}

/** Monday to Saturday of the anchor's week: the canteens never open on Sundays. */
export function weekDateIds(anchor: Date) {
    const monday = anchor.getDate() - ((anchor.getDay() + 6) % 7);
    return Array.from({ length: 6 }, (_, index) =>
        toDateId(new Date(anchor.getFullYear(), anchor.getMonth(), monday + index)),
    );
}

export function minutesOfDay(date: Date) {
    return date.getHours() * 60 + date.getMinutes();
}

export function toMinutes(time: string) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}
