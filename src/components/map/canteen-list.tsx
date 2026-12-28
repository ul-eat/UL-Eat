import { useEffect, useState } from "react";
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet } from "react-native";

import { Text } from "@/components/ui/text";
import { useColors } from "@/hooks/use-colors";

import { MapCanteens } from "./map-canteens";

export function useScreenReader() {
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        let active = true;
        AccessibilityInfo.isScreenReaderEnabled().then((value) => {
            if (active) {
                setEnabled(value);
            }
        });
        const subscription = AccessibilityInfo.addEventListener("screenReaderChanged", setEnabled);
        return () => {
            active = false;
            subscription.remove();
        };
    }, []);

    return enabled;
}

export type CanteenListProps = {
    top: number;
    onSelectCanteen: (canteenId: string) => void;
};

/**
 * Stands in for the map markers, which screen readers cannot reach.
 *
 * @example
 * {screenReader && <CanteenList top={insets.top + 68} onSelectCanteen={...} />}
 */
export function CanteenList({ top, onSelectCanteen }: CanteenListProps) {
    const colors = useColors();

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            accessibilityLabel="Cantinas"
            style={[styles.list, { top }]}
            contentContainerStyle={styles.content}
        >
            {MapCanteens.map((canteen) => (
                <Pressable
                    key={canteen.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Cantina: ${canteen.id}`}
                    onPress={() => onSelectCanteen(canteen.id)}
                    style={({ pressed }) => [
                        styles.item,
                        { backgroundColor: colors.surface },
                        pressed && styles.pressed,
                    ]}
                >
                    <Text weight="semibold" style={{ color: colors.text }}>
                        {canteen.label}
                    </Text>
                </Pressable>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    list: {
        position: "absolute",
        left: 0,
        right: 0,
    },
    content: {
        gap: 8,
        paddingHorizontal: 16,
    },
    item: {
        minHeight: 48,
        paddingHorizontal: 16,
        borderRadius: 16,
        justifyContent: "center",
    },
    pressed: {
        opacity: 0.7,
    },
});
