import { useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ChevronLeft, Info, UtensilsCrossed } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MenuNotice } from "@/components/menu-notice";
import { IconButton } from "@/components/ui/icon-button";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { WeekTabs } from "@/components/week-tabs";
import { MONTHS, WEEKDAYS } from "@/constants/calendar";
import { useCanteen } from "@/hooks/use-canteen";
import { useColors } from "@/hooks/use-colors";
import { weekSchedule, type WeekSchedule } from "@/utils/canteen-schedule";
import { fromDateId, toDateId, weekDateIds } from "@/utils/dates";
import { goBack } from "@/utils/navigation";

function mealHours(type: string, schedule: WeekSchedule, weekday: number) {
    const slot = schedule[weekday].find((item) => item.name === type);
    return slot ? `${slot.open} – ${slot.close}` : null;
}

function weekRange(week: string[]) {
    const first = fromDateId(week[0]);
    const last = fromDateId(week[week.length - 1]);
    const end = `${last.getDate()} de ${MONTHS[last.getMonth()]}`;
    return first.getMonth() === last.getMonth()
        ? `${first.getDate()} – ${end}`
        : `${first.getDate()} de ${MONTHS[first.getMonth()]} – ${end}`;
}

export default function WeekScreen() {
    const insets = useSafeAreaInsets();
    const colors = useColors();
    const { canteenId } = useLocalSearchParams<{ canteenId: string }>();
    const { canteen, status, outdatedSince } = useCanteen(canteenId);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const todayId = toDateId(new Date());
    const week = weekDateIds(canteen?.days[0] ? fromDateId(canteen.days[0].dateId) : new Date());
    const schedule = canteen ? weekSchedule(canteen) : [];
    const selectedDateId =
        selectedId && week.includes(selectedId)
            ? selectedId
            : week.includes(todayId)
              ? todayId
              : week[0];
    const selected = canteen?.days.find((day) => day.dateId === selectedDateId);
    const meals = selected?.meals.filter((meal) => meal.dishes.length > 0) ?? [];

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: colors.background,
                    paddingTop: insets.top + 20,
                    paddingBottom: insets.bottom + 28,
                },
            ]}
        >
            <StatusBar style="auto" />

            <View style={styles.top}>
                <IconButton icon={ChevronLeft} label="Voltar" onPress={() => goBack("/main")} />
                <Text style={[styles.canteenName, { color: colors.textMuted }]}>{canteenId}</Text>
            </View>

            <Text weight="extrabold" style={[styles.title, { color: colors.text }]}>
                Ementa da semana
            </Text>

            {!canteen || status !== "ready" ? (
                <View style={styles.center}>
                    {canteen && status === "loading" ? (
                        <Spinner />
                    ) : (
                        <Text style={{ color: colors.textMuted }}>
                            Não foi possível carregar a ementa. Verifica a ligação.
                        </Text>
                    )}
                </View>
            ) : (
                <>
                    <Text style={[styles.range, { color: colors.textMuted }]}>
                        {weekRange(week)}
                    </Text>

                    {outdatedSince && <MenuNotice since={outdatedSince} style={styles.notice} />}

                    <WeekTabs week={week} selectedId={selectedDateId} onSelect={setSelectedId} />

                    <View style={styles.dayRow}>
                        <Text variant="heading" style={{ color: colors.text }}>
                            {WEEKDAYS[fromDateId(selectedDateId).getDay()]}
                        </Text>
                        {selectedDateId === todayId && (
                            <View style={[styles.today, { backgroundColor: colors.accentSoft }]}>
                                <Text
                                    weight="bold"
                                    style={[styles.todayLabel, { color: colors.accentText }]}
                                >
                                    Hoje
                                </Text>
                            </View>
                        )}
                    </View>

                    <ScrollView
                        style={styles.list}
                        contentContainerStyle={[
                            styles.listContent,
                            meals.length === 0 && styles.listEmpty,
                        ]}
                        showsVerticalScrollIndicator={false}
                    >
                        {meals.length === 0 && (
                            <View style={styles.empty}>
                                <View style={[styles.emptyIcon, { backgroundColor: colors.fill }]}>
                                    <UtensilsCrossed size={26} color={colors.textMuted} />
                                </View>
                                <Text variant="heading" style={{ color: colors.text }}>
                                    {selectedDateId === todayId
                                        ? "Hoje não há ementa"
                                        : "Sem ementa neste dia"}
                                </Text>
                                <Text style={[styles.emptyLabel, { color: colors.textMuted }]}>
                                    {selected?.notes ??
                                        "A cantina não publicou ementa para este dia. Espreita os outros dias da semana."}
                                </Text>
                            </View>
                        )}
                        {meals.map((meal) => {
                            const hours = mealHours(
                                meal.type,
                                schedule,
                                fromDateId(selectedDateId).getDay(),
                            );
                            return (
                                <View
                                    key={meal.type}
                                    style={[styles.meal, { backgroundColor: colors.fill }]}
                                >
                                    <View style={styles.mealHead}>
                                        <Text
                                            weight="bold"
                                            style={[styles.mealTitle, { color: colors.text }]}
                                        >
                                            {meal.type}
                                        </Text>
                                        {hours && (
                                            <Text
                                                weight="semibold"
                                                style={[
                                                    styles.mealHours,
                                                    { color: colors.textMuted },
                                                ]}
                                            >
                                                {hours}
                                            </Text>
                                        )}
                                    </View>
                                    {meal.dishes.map((dish, index) => (
                                        <Text
                                            key={index}
                                            style={[
                                                styles.dish,
                                                { color: colors.text },
                                                index > 0 && {
                                                    borderTopWidth: 1,
                                                    borderTopColor: colors.lineStrong,
                                                },
                                            ]}
                                        >
                                            {dish.name}
                                        </Text>
                                    ))}
                                </View>
                            );
                        })}
                    </ScrollView>
                </>
            )}

            <View style={[styles.note, { backgroundColor: colors.fill }]}>
                <Info size={18} color={colors.textMuted} />
                <Text style={[styles.noteLabel, { color: colors.textMuted }]}>
                    A ementa pode sofrer alterações.
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
    },
    top: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    notice: {
        marginTop: 8,
    },
    canteenName: {
        flex: 1,
        fontSize: 14,
    },
    title: {
        marginTop: 20,
        fontSize: 30,
        lineHeight: 36,
        letterSpacing: -0.8,
    },
    range: {
        marginTop: 4,
    },
    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    dayRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 26,
        marginTop: 22,
    },
    today: {
        height: 26,
        paddingHorizontal: 10,
        borderRadius: 13,
        justifyContent: "center",
    },
    todayLabel: {
        fontSize: 12,
        lineHeight: 16,
    },
    list: {
        flex: 1,
        marginTop: 8,
    },
    listContent: {
        paddingBottom: 16,
    },
    listEmpty: {
        flexGrow: 1,
        justifyContent: "center",
    },
    empty: {
        alignItems: "center",
        paddingHorizontal: 24,
    },
    emptyIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 14,
    },
    emptyLabel: {
        marginTop: 6,
        textAlign: "center",
    },
    meal: {
        marginTop: 12,
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 6,
        borderRadius: 20,
    },
    mealHead: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 4,
    },
    mealTitle: {
        flex: 1,
        fontSize: 17,
        lineHeight: 22,
    },
    mealHours: {
        fontSize: 13,
        lineHeight: 18,
    },
    dish: {
        paddingVertical: 12,
        fontSize: 16,
        lineHeight: 22,
    },
    note: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        padding: 14,
        borderRadius: 16,
    },
    noteLabel: {
        flex: 1,
        fontSize: 13,
        lineHeight: 19,
    },
});
