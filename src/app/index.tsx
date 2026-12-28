import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CanteenCarousel } from "@/components/canteen-carousel";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Colors, FixedColors } from "@/constants/theme";
import { ColorSchemeContext } from "@/hooks/use-colors";
import { useUserStore } from "@/stores/user-store";

const HORIZONTAL_PADDING = 24;
const APP_ICON = require("@/assets/images/icon.png");

export default function WelcomeScreen() {
    const insets = useSafeAreaInsets();

    const enterAsStudent = () => router.push("/student/login");
    const enterAsGuest = useUserStore((state) => state.enterAsGuest);

    // The screen sits on darkened photos, so it is dark whatever the system mode.
    return (
        <ColorSchemeContext value="dark">
            <View style={[styles.container, { backgroundColor: Colors.dark.background }]}>
                <StatusBar style="light" />

                <CanteenCarousel
                    style={StyleSheet.absoluteFill}
                    overlay={<View style={styles.scrim} />}
                />

                <View
                    style={[
                        styles.content,
                        {
                            paddingTop: insets.top + 24,
                            paddingBottom: insets.bottom + 32,
                        },
                    ]}
                >
                    {/* Lets swipes over the text reach the carousel. */}
                    <View style={styles.hero}>
                        <Image source={APP_ICON} accessible={false} style={styles.logo} />
                        <Text accessibilityRole="header" weight="extrabold" style={styles.wordmark}>
                            UL Eat
                        </Text>
                    </View>

                    <View style={styles.actions}>
                        <Button label="Entrar como estudante" onPress={enterAsStudent} />
                        <Button
                            label="Continuar como convidado"
                            variant="secondary"
                            onPress={enterAsGuest}
                            style={styles.glassButton}
                        />
                    </View>
                </View>
            </View>
        </ColorSchemeContext>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    // An even dark layer over the photos that deepens towards the bottom, behind the text.
    scrim: {
        ...StyleSheet.absoluteFill,
        backgroundImage: [
            {
                type: "linear-gradient",
                direction: "to bottom",
                colorStops: [
                    { color: FixedColors.photo.scrimTop, positions: ["0%"] },
                    { color: FixedColors.photo.scrimTop, positions: ["40%"] },
                    { color: FixedColors.photo.scrimBottom, positions: ["100%"] },
                ],
            },
        ],
    },
    content: {
        flex: 1,
        justifyContent: "flex-end",
        paddingHorizontal: HORIZONTAL_PADDING,
        pointerEvents: "box-none",
    },
    hero: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        pointerEvents: "none",
    },
    logo: {
        width: 56,
        height: 56,
        borderRadius: 14,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: FixedColors.photo.outline,
    },
    wordmark: {
        fontSize: 44,
        lineHeight: 48,
        letterSpacing: -1.4,
        color: FixedColors.photo.text,
    },
    actions: {
        marginTop: 32,
        gap: 10,
    },
    glassButton: {
        backgroundColor: FixedColors.photo.glass,
    },
});
