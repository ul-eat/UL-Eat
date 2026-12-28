import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";

import { useColors } from "@/hooks/use-colors";

export type SpinnerProps = {
    size?: number;
};

/**
 * @example
 * <Spinner />
 * <Spinner size={28} />
 */
export function Spinner({ size = 40 }: SpinnerProps) {
    const colors = useColors();
    const rotation = useSharedValue(0);

    useEffect(() => {
        rotation.set(withRepeat(withTiming(360, { duration: 850, easing: Easing.linear }), -1));
    }, [rotation]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotation.get()}deg` }],
    }));

    return (
        <Animated.View
            accessibilityRole="progressbar"
            accessibilityLabel="A carregar"
            style={[
                styles.ring,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    borderWidth: Math.max(3, size / 10),
                    borderColor: colors.fillStrong,
                    borderTopColor: colors.accent,
                },
                animatedStyle,
            ]}
        />
    );
}

const styles = StyleSheet.create({
    ring: {
        borderStyle: "solid",
    },
});
