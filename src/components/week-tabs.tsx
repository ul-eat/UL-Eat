import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

import { Text } from "@/components/ui/text";
import { WEEKDAYS_SHORT } from "@/constants/calendar";
import { useColors } from "@/hooks/use-colors";
import { fromDateId } from "@/utils/dates";

const TABS_PADDING = 4;
const TABS_GAP = 6;

export type WeekTabsProps = {
    week: string[];
    selectedId: string;
    onSelect: (dateId: string) => void;
};

/**
 * @example
 * <WeekTabs week={weekDateIds(new Date())} selectedId={dateId} onSelect={setDateId} />
 */
export function WeekTabs({ week, selectedId, onSelect }: WeekTabsProps) {
    const colors = useColors();
    const [tabWidth, setTabWidth] = useState(0);
    const offset = useSharedValue(0);
    const positioned = useRef(false);
    const selectedIndex = week.indexOf(selectedId);

    useEffect(() => {
        if (tabWidth === 0) {
            return;
        }
        const target = selectedIndex * (tabWidth + TABS_GAP);
        if (positioned.current) {
            offset.set(withTiming(target, { duration: 280, easing: Easing.out(Easing.cubic) }));
        } else {
            offset.set(target);
            positioned.current = true;
        }
    }, [selectedIndex, tabWidth, offset]);

    const indicatorStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: offset.get() }],
    }));

    return (
        <View
            accessibilityRole="tablist"
            onLayout={(event) =>
                setTabWidth(
                    (event.nativeEvent.layout.width -
                        TABS_PADDING * 2 -
                        TABS_GAP * (week.length - 1)) /
                        week.length,
                )
            }
            style={[styles.tabs, { backgroundColor: colors.fillStrong }]}
        >
            {tabWidth > 0 && (
                <Animated.View
                    style={[
                        styles.indicator,
                        { width: tabWidth, backgroundColor: colors.accent },
                        indicatorStyle,
                    ]}
                />
            )}
            {week.map((dateId) => {
                const date = fromDateId(dateId);
                const active = dateId === selectedId;
                const color = active ? colors.onAccent : colors.text;
                return (
                    <Pressable
                        key={dateId}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        onPress={() => onSelect(dateId)}
                        style={styles.tab}
                    >
                        <Text weight="semibold" style={[styles.tabDay, { color }]}>
                            {WEEKDAYS_SHORT[date.getDay()]}
                        </Text>
                        <Text weight="bold" style={[styles.tabNumber, { color }]}>
                            {date.getDate()}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    tabs: {
        flexDirection: "row",
        gap: TABS_GAP,
        marginTop: 22,
        padding: TABS_PADDING,
        borderRadius: 16,
    },
    indicator: {
        position: "absolute",
        top: TABS_PADDING,
        left: TABS_PADDING,
        height: 58,
        borderRadius: 12,
        boxShadow: "0 4px 12px rgba(46, 91, 255, 0.3)",
    },
    tab: {
        flex: 1,
        height: 58,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    tabDay: {
        fontSize: 12,
        lineHeight: 16,
    },
    tabNumber: {
        marginTop: 2,
        fontSize: 17,
        lineHeight: 22,
    },
});
