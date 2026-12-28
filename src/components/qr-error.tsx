import { QrCode as QrCodeIcon, WifiOff } from "lucide-react-native";
import {
    StyleSheet,
    useWindowDimensions,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import { Text } from "@/components/ui/text";
import { FixedColors } from "@/constants/theme";

const colors = FixedColors.qr;

export type QrErrorProps = {
    message: string;
    offline?: boolean;
    widthRatio?: number;
    style?: StyleProp<ViewStyle>;
};

/**
 * Takes the QR code's place, at the same size, so the screen keeps its layout.
 *
 * @example
 * <QrError offline message="Sem ligação à Internet." />
 */
export function QrError({ message, offline, widthRatio = 0.85, style }: QrErrorProps) {
    const { width } = useWindowDimensions();
    const size = Math.round(width * widthRatio);
    const Icon = offline ? WifiOff : QrCodeIcon;

    return (
        <View
            accessible
            accessibilityRole="alert"
            accessibilityLabel={message}
            style={[styles.card, { width: size, height: size }, style]}
        >
            <Icon size={48} color={colors.textSubtle} strokeWidth={1.5} />
            <Text style={styles.message}>{message}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        alignSelf: "center",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        paddingHorizontal: 32,
        borderRadius: 28,
        backgroundColor: colors.surface,
    },
    message: {
        lineHeight: 22,
        textAlign: "center",
        color: colors.textMuted,
    },
});
