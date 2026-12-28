import { createContext, use } from "react";
import { useColorScheme } from "react-native";

import { Colors, type ColorPalette } from "@/constants/theme";
import { useSettingsStore } from "@/stores/settings-store";

/**
 * Forces one palette on everything below it, whatever the system mode, e.g. a screen drawn over a
 * photo that is always dark.
 *
 * @example
 * <ColorSchemeContext value="dark">...</ColorSchemeContext>
 */
export const ColorSchemeContext = createContext<"light" | "dark" | null>(null);

/** Light or dark, from the theme chosen in the settings, or the system's when it follows it. */
export function useAppColorScheme(): "light" | "dark" {
    const theme = useSettingsStore((state) => state.theme);
    const system = useColorScheme();
    if (theme !== "system") {
        return theme;
    }
    return system === "dark" ? "dark" : "light";
}

/** Color tokens for the current light/dark mode. */
export function useColors(): ColorPalette {
    const forced = use(ColorSchemeContext);
    const scheme = useAppColorScheme();
    return (forced ?? scheme) === "dark" ? Colors.dark : Colors.light;
}
