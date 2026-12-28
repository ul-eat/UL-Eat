import { Image } from "expo-image";
import {
    StyleSheet,
    useWindowDimensions,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import { FixedColors } from "@/constants/theme";

export type QrCodeProps = {
    base64: string;
    mimeType?: string;
    widthRatio?: number;
    accessibilityLabel?: string;
    style?: StyleProp<ViewStyle>;
};

const PADDING = 5;

function toDataUri(base64: string, mimeType: string) {
    return base64.startsWith("data:") ? base64 : `data:${mimeType};base64,${base64}`;
}

/**
 * @example
 * <QrCode base64={qrPngBase64} accessibilityLabel="Código QR de estudante" />
 */
export function QrCode({
    base64,
    mimeType = "image/png",
    widthRatio = 0.85,
    accessibilityLabel = "Código QR",
    style,
}: QrCodeProps) {
    const { width } = useWindowDimensions();
    const imageSize = Math.round(width * widthRatio) - PADDING * 2;

    return (
        <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={accessibilityLabel}
            style={[styles.card, style]}
        >
            <Image
                source={{ uri: toDataUri(base64.trim(), mimeType) }}
                style={{ width: imageSize, height: imageSize }}
                contentFit="contain"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        alignSelf: "center",
        padding: PADDING,
        borderRadius: 28,
        overflow: "hidden",
        backgroundColor: FixedColors.qr.codeBackground,
    },
});
