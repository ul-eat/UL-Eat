import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

import { Text } from "@/components/ui/text";
import { useColors } from "@/hooks/use-colors";

const PADDING = 4;
const GAP = 4;

export type SegmentedTabsProps = {
    tabs: string[];
    selectedIndex: number;
    onSelect: (index: number) => void;
};

/**
 * @example
 * const [tab, setTab] = useState(0);
 * <SegmentedTabs tabs={["Ementa", "Horário"]} selectedIndex={tab} onSelect={setTab} />
 */
export function SegmentedTabs({ tabs, selectedIndex, onSelect }: SegmentedTabsProps) {
    const colors = useColors();
    const [tabWidth, setTabWidth] = useState(0);
    const offset = useSharedValue(0);
    const positioned = useRef(false);

    useEffect(() => {
        if (tabWidth === 0) {
            return;
        }
        const target = selectedIndex * (tabWidth + GAP);
        if (positioned.current) {
            offset.set(withTiming(target, { duration: 260, easing: Easing.out(Easing.cubic) }));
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
                    (event.nativeEvent.layout.width - PADDING * 2 - GAP * (tabs.length - 1)) /
                        tabs.length,
                )
            }
            style={[styles.container, { backgroundColor: colors.fillStrong }]}
        >
            {tabWidth > 0 && (
                <Animated.View
                    style={[
                        styles.indicator,
                        { width: tabWidth, backgroundColor: colors.segment },
                        indicatorStyle,
                    ]}
                />
            )}
            {tabs.map((label, index) => {
                const active = index === selectedIndex;
                return (
                    <Pressable
                        key={label}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        onPress={() => onSelect(index)}
                        style={styles.tab}
                    >
                        <Text
                            weight="semibold"
                            style={[
                                styles.label,
                                { color: active ? colors.text : colors.textMuted },
                            ]}
                        >
                            {label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        gap: GAP,
        padding: PADDING,
        borderRadius: 14,
    },
    indicator: {
        position: "absolute",
        top: PADDING,
        left: PADDING,
        height: 40,
        borderRadius: 10,
        boxShadow: "0 2px 8px rgba(11, 11, 15, 0.08)",
    },
    tab: {
        flex: 1,
        height: 40,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    label: {
        fontSize: 14,
    },
});
