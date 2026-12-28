import * as Network from "expo-network";
import { StatusBar } from "expo-status-bar";
import { RotateCw, X } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import Animated, {
    Easing,
    FadeIn,
    FadeOut,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
    ZoomIn,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { QrError } from "@/components/qr-error";
import { QrPlaceholder } from "@/components/qr-placeholder";
import { QrCode } from "@/components/ui/qr-code";
import { Text } from "@/components/ui/text";
import { FixedColors } from "@/constants/theme";
import { getQrCode } from "@/services/qr";
import { useUserStore } from "@/stores/user-store";
import { goBack } from "@/utils/navigation";

const colors = FixedColors.qr;

const ERROR_MESSAGES = {
    offline: "Sem ligação à Internet.",
    failed: "Não foi possível carregar o código QR.",
};

type QrErrorKind = keyof typeof ERROR_MESSAGES;

/** Asks the phone, because a failed request can also mean that SAS is down. */
const isOffline = async () => {
    const state = await Network.getNetworkStateAsync().catch(() => null);
    return state?.isInternetReachable === false;
};

const showOfflineAlert = (onRetry: () => void) =>
    Alert.alert(
        "Sem ligação à Internet",
        "Para gerar o código QR, liga os dados móveis ou o Wi-Fi.",
        [
            { text: "OK", style: "cancel" },
            { text: "Tentar novamente", onPress: onRetry },
        ],
    );

export default function StudentQrScreen() {
    const insets = useSafeAreaInsets();
    const rotation = useSharedValue(0);
    const [qrBase64, setQrBase64] = useState<string | null>(null);
    const [error, setError] = useState<QrErrorKind | null>(null);
    const [requestKey, setRequestKey] = useState(0);
    const username = useUserStore((state) => state.username);
    const password = useUserStore((state) => state.password);

    const loading = !qrBase64 && !error;

    const regenerate = useCallback(() => {
        setQrBase64(null);
        setError(null);
        setRequestKey((key) => key + 1);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        getQrCode({ name: username, password }, { renew: requestKey > 0, signal })
            .then((data) => {
                if (!signal.aborted) setQrBase64(data);
            })
            .catch(async (err) => {
                if (signal.aborted) return;
                console.warn("QR generation failed:", err);
                const offline = await isOffline();
                if (signal.aborted) return;
                setError(offline ? "offline" : "failed");
                if (offline) showOfflineAlert(regenerate);
            });

        return () => controller.abort();
    }, [requestKey, username, password, regenerate]);

    useEffect(() => {
        if (loading) {
            rotation.set(
                withRepeat(
                    withTiming(rotation.get() + 360, {
                        duration: 800,
                        easing: Easing.linear,
                    }),
                    -1,
                ),
            );
        } else {
            rotation.set(
                withTiming(Math.ceil(rotation.get() / 360) * 360, {
                    duration: 400,
                    easing: Easing.out(Easing.cubic),
                }),
            );
        }
    }, [loading, rotation]);

    const regenerateIconStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotation.get()}deg` }],
    }));

    return (
        <View
            style={[
                styles.container,
                { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 32 },
            ]}
        >
            <StatusBar style="light" />

            <View style={styles.topBar}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Fechar"
                    onPress={() => goBack("/")}
                    style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
                >
                    <X size={20} color={colors.text} />
                </Pressable>
                <Text weight="semibold" style={styles.topTitle}>
                    QR de estudante
                </Text>
                <View style={styles.topSpacer} />
            </View>

            <Text style={styles.eyebrow}>Estudante</Text>
            <Text variant="title" style={styles.university}>
                Universidade de Lisboa
            </Text>

            {qrBase64 ? (
                <Animated.View
                    key="qr"
                    entering={ZoomIn.duration(350).easing(Easing.out(Easing.back(1.4)))}
                    style={styles.qr}
                >
                    <QrCode base64={qrBase64} accessibilityLabel="Código QR de estudante" />
                </Animated.View>
            ) : error ? (
                <Animated.View key="error" entering={FadeIn.duration(150)} style={styles.qr}>
                    <QrError offline={error === "offline"} message={ERROR_MESSAGES[error]} />
                </Animated.View>
            ) : (
                <Animated.View key="placeholder" exiting={FadeOut.duration(150)} style={styles.qr}>
                    <QrPlaceholder />
                </Animated.View>
            )}

            <Text style={styles.instructions}>
                Mostra este código na caixa para confirmares que és estudante e teres direito ao
                preço de estudante.
            </Text>

            <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: loading, busy: loading }}
                disabled={loading}
                onPress={regenerate}
                style={({ pressed }) => [
                    styles.regenerateButton,
                    (pressed || loading) && styles.pressed,
                ]}
            >
                <Animated.View style={regenerateIconStyle}>
                    <RotateCw size={18} color={colors.text} />
                </Animated.View>
                <Text weight="semibold" style={styles.regenerateLabel}>
                    Gerar novo código
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        paddingHorizontal: 24,
        backgroundColor: colors.background,
    },
    topBar: {
        alignSelf: "stretch",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    closeButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surface,
    },
    pressed: {
        opacity: 0.7,
    },
    topTitle: {
        color: colors.text,
    },
    topSpacer: {
        width: 44,
    },
    eyebrow: {
        marginTop: 30,
        color: colors.textMuted,
    },
    university: {
        marginTop: 6,
        fontSize: 34,
        lineHeight: 40,
        letterSpacing: -1,
        textAlign: "center",
        color: colors.text,
    },
    qr: {
        marginTop: 26,
    },
    instructions: {
        marginTop: 16,
        maxWidth: 290,
        lineHeight: 22,
        textAlign: "center",
        color: colors.textMuted,
    },
    regenerateButton: {
        marginTop: "auto",
        alignSelf: "stretch",
        height: 54,
        borderRadius: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: colors.surface,
    },
    regenerateLabel: {
        fontSize: 16,
        lineHeight: 20,
        color: colors.text,
    },
});
