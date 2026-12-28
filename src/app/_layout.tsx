import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Appearance } from "react-native";

import { FontAssets } from "@/constants/fonts";
import { useAppColorScheme, useColors } from "@/hooks/use-colors";
import { useSettingsStore } from "@/stores/settings-store";
import { isUserValid, useUserStore } from "@/stores/user-store";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts(FontAssets);
    const sessionChecked = useUserStore((state) => state.sessionChecked);
    const signedIn = useUserStore(isUserValid);
    const guest = useUserStore((state) => state.guest);
    const entered = signedIn || guest;
    const colors = useColors();
    const scheme = useAppColorScheme();
    const baseTheme = scheme === "dark" ? DarkTheme : DefaultTheme;
    const theme = useSettingsStore((state) => state.theme);

    const navigationTheme = {
        ...baseTheme,
        colors: {
            ...baseTheme.colors,
            primary: colors.accent,
            background: colors.background,
            card: colors.background,
            text: colors.text,
            border: colors.line,
        },
    };

    const ready = (fontsLoaded || !!fontError) && sessionChecked;

    // Native views, such as the canteen sheet, the keyboard and the status bar, follow it too.
    useEffect(() => {
        Appearance.setColorScheme(theme === "system" ? "unspecified" : theme);
    }, [theme]);

    useEffect(() => {
        if (ready) {
            SplashScreen.hideAsync();
        }
    }, [ready]);

    if (!ready) {
        return null;
    }

    return (
        <ThemeProvider value={navigationTheme}>
            <Stack
                screenOptions={{
                    headerShown: false,
                    animation: "ios_from_right",
                    // iOS takes the status bar from each screen and ignores <StatusBar>. Left
                    // unset, it follows the phone's theme instead of the app's.
                    statusBarStyle: scheme === "dark" ? "light" : "dark",
                }}
            >
                <Stack.Protected guard={!entered} redirectTo="/main">
                    {/* Always dark, over the photos. */}
                    <Stack.Screen name="index" options={{ statusBarStyle: "light" }} />
                </Stack.Protected>
                {/* Open to guests, who can sign in without leaving guest mode first. */}
                <Stack.Protected guard={!signedIn} redirectTo="/main">
                    <Stack.Screen name="student/login" />
                </Stack.Protected>
                <Stack.Protected guard={entered} redirectTo="/">
                    <Stack.Screen name="main" />
                    <Stack.Screen name="week" />
                </Stack.Protected>
                <Stack.Protected guard={signedIn} redirectTo="/main">
                    <Stack.Screen
                        name="qr"
                        options={{
                            presentation: "fullScreenModal",
                            animation: "slide_from_bottom",
                            statusBarStyle: "light",
                        }}
                    />
                </Stack.Protected>
                <Stack.Screen name="terms" />
            </Stack>
        </ThemeProvider>
    );
}
