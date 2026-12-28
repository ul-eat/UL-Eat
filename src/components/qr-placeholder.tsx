import { QrCode as QrCodeIcon } from "lucide-react-native";
import { useEffect } from "react";
import {
    StyleSheet,
    useWindowDimensions,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import Animated, {
    Easing,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { FixedColors } from "@/constants/theme";

const colors = FixedColors.qr;

const SHIMMER_DURATION = 1300;

export type QrPlaceholderProps = {
    widthRatio?: number;
    style?: StyleProp<ViewStyle>;
};

/**
 * @example
 * <QrPlaceholder style={{ marginTop: 26 }} />
 */
export function QrPlaceholder({ widthRatio = 0.85, style }: QrPlaceholderProps) {
    const { width } = useWindowDimensions();
    const size = Math.round(width * widthRatio);
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.set(
            withRepeat(
                withTiming(1, { duration: SHIMMER_DURATION, easing: Easing.inOut(Easing.ease) }),
                -1,
                false,
            ),
        );
    }, [progress]);

    const shimmerStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: interpolate(progress.get(), [0, 1], [-size, size]) }],
    }));

    return (
        <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="A gerar código QR"
            style={[styles.card, { width: size, height: size }, style]}
        >
            <QrCodeIcon size={48} color={colors.textSubtle} strokeWidth={1.5} />

            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, shimmerStyle]}>
                <Svg width="100%" height="100%">
                    <Defs>
                        <LinearGradient id="qrShimmer" x1="0" y1="0" x2="1" y2="0">
                            <Stop offset="0" stopColor={colors.text} stopOpacity={0} />
                            <Stop offset="0.5" stopColor={colors.text} stopOpacity={0.08} />
                            <Stop offset="1" stopColor={colors.text} stopOpacity={0} />
                        </LinearGradient>
                    </Defs>
                    <Rect width="100%" height="100%" fill="url(#qrShimmer)" />
                </Svg>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        alignSelf: "center",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 28,
        overflow: "hidden",
        backgroundColor: colors.surface,
    },
});
