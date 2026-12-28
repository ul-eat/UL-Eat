import { Clock } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { WEEKDAYS } from "@/constants/calendar";
import { useColors } from "@/hooks/use-colors";
import { nextSlot, openSlot, type WeekSchedule } from "@/utils/canteen-schedule";

function statusDetails(schedule: WeekSchedule, now: Date) {
    const current = openSlot(schedule, now);
    const next = nextSlot(schedule, now);
    const parts = [];
    if (current) {
        parts.push(`Fecha às ${current.close}`);
    }
    if (next) {
        const verb = current ? "Reabre" : "Abre";
        const when =
            next.offset === 0
                ? ""
                : next.offset === 1
                  ? " amanhã"
                  : ` ${WEEKDAYS[next.weekday].toLowerCase()}`;
        parts.push(`${verb}${when} às ${next.slot.open}`);
    }
    return { open: !!current, text: parts.join(" · ") };
}

export type CanteenHoursProps = {
    schedule: WeekSchedule;
};

export function CanteenHours({ schedule }: CanteenHoursProps) {
    const colors = useColors();
    const now = new Date();
    const status = statusDetails(schedule, now);
    const statusColor = status.open ? colors.success : colors.danger;

    return (
        <View>
            <View style={styles.status}>
                <Clock size={20} color={statusColor} />
                <Text style={[styles.statusText, { color: colors.text }]}>
                    <Text weight="bold" style={{ color: statusColor }}>
                        {status.open ? "Aberta" : "Fechada"}
                    </Text>
                    {status.text ? ` · ${status.text}` : ""}
                </Text>
            </View>

            {schedule.map((_, index) => {
                const weekday = (now.getDay() + index) % 7;
                const slots = schedule[weekday];
                const today = index === 0;
                const weight = today ? "bold" : "medium";
                const color = today ? colors.text : colors.textMuted;
                return (
                    <View
                        key={weekday}
                        style={[
                            styles.row,
                            index > 0 && { borderTopWidth: 1, borderTopColor: colors.line },
                        ]}
                    >
                        <Text weight={weight} style={[styles.day, { color }]}>
                            {WEEKDAYS[weekday]}
                        </Text>
                        <View style={styles.slots}>
                            {slots.map((slot) => (
                                <View key={slot.name} style={styles.slot}>
                                    <Text style={[styles.slotName, { color: colors.textSubtle }]}>
                                        {slot.name}
                                    </Text>
                                    <Text weight={weight} style={[styles.time, { color }]}>
                                        {slot.open} – {slot.close}
                                    </Text>
                                </View>
                            ))}
                            {slots.length === 0 && (
                                <Text weight="semibold" style={{ color: colors.danger }}>
                                    Fechada
                                </Text>
                            )}
                        </View>
                    </View>
                );
            })}

            <Text variant="caption" style={[styles.note, { color: colors.textSubtle }]}>
                Os horários podem variar em feriados.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    status: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingTop: 2,
        paddingBottom: 10,
    },
    statusText: {
        flex: 1,
    },
    row: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        paddingVertical: 12,
    },
    day: {
        width: 130,
    },
    slots: {
        flex: 1,
        alignItems: "flex-end",
        gap: 4,
    },
    slot: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 8,
    },
    slotName: {
        fontSize: 12,
        lineHeight: 16,
    },
    time: {
        fontVariant: ["tabular-nums"],
    },
    note: {
        marginTop: 10,
    },
});
