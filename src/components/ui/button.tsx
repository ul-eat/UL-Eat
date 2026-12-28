import type { LucideIcon } from "lucide-react-native";
import {
    Pressable,
    type PressableProps,
    type StyleProp,
    StyleSheet,
    type ViewStyle,
} from "react-native";

import { Text, type TextWeight } from "@/components/ui/text";
import type { ColorName } from "@/constants/theme";
import { useColors } from "@/hooks/use-colors";

export type ButtonVariant = "primary" | "secondary" | "accent";

export type ButtonProps = Omit<PressableProps, "children" | "style"> & {
    label: string;
    variant?: ButtonVariant;
    icon?: LucideIcon;
    style?: StyleProp<ViewStyle>;
};

const variantStyles: Record<
    ButtonVariant,
    { background: ColorName; foreground: ColorName; weight: TextWeight }
> = {
    primary: { background: "inverse", foreground: "onInverse", weight: "bold" },
    secondary: { background: "fillStrong", foreground: "text", weight: "semibold" },
    accent: { background: "accent", foreground: "onAccent", weight: "bold" },
};

/**
 * @example
 * <Button label="Entrar como estudante" onPress={...} />
 * <Button label="Mostrar QR" variant="accent" icon={QrCode} onPress={...} />
 */
export function Button({
    label,
    variant = "primary",
    icon: Icon,
    disabled,
    style,
    ...props
}: ButtonProps) {
    const colors = useColors();
    const { background, foreground, weight } = variantStyles[variant];
    const foregroundColor = colors[foreground];

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !!disabled }}
            disabled={disabled}
            style={({ pressed }) => [
                styles.base,
                { backgroundColor: colors[background] },
                pressed && styles.pressed,
                disabled && styles.disabled,
                style,
            ]}
            {...props}
        >
            {Icon && <Icon size={ICON_SIZE} color={foregroundColor} />}
            <Text weight={weight} style={[styles.label, { color: foregroundColor }]}>
                {label}
            </Text>
        </Pressable>
    );
}

const ICON_SIZE = 18;

const styles = StyleSheet.create({
    base: {
        height: 54,
        borderRadius: 16,
        paddingHorizontal: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    pressed: {
        opacity: 0.85,
    },
    disabled: {
        opacity: 0.5,
    },
    label: {
        fontSize: 16,
        lineHeight: 20,
    },
});
