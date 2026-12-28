import type { LucideIcon } from "lucide-react-native";
import {
    Pressable,
    type PressableProps,
    type StyleProp,
    StyleSheet,
    type ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/use-colors";

export type IconButtonProps = Omit<PressableProps, "children" | "style"> & {
    icon: LucideIcon;
    /** Read by screen readers, since the button shows no text. */
    label: string;
    /** Raises the button above content such as the map. */
    floating?: boolean;
    style?: StyleProp<ViewStyle>;
};

/**
 * @example
 * <IconButton icon={ChevronLeft} label="Voltar" onPress={...} />
 * <IconButton icon={Settings} label="Definições" floating onPress={...} />
 */
export function IconButton({ icon: Icon, label, floating, style, ...props }: IconButtonProps) {
    const colors = useColors();

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            style={({ pressed }) => [
                styles.base,
                floating
                    ? {
                          backgroundColor: colors.surface,
                          boxShadow: `0px 4px 16px ${colors.shadow}`,
                      }
                    : { backgroundColor: colors.fillStrong },
                pressed && styles.pressed,
                style,
            ]}
            {...props}
        >
            <Icon size={20} color={colors.text} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
    },
    pressed: {
        opacity: 0.7,
    },
});
