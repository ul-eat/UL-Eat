import type { LucideIcon } from "lucide-react-native";
import { useState, type ReactNode, type Ref } from "react";
import {
    StyleSheet,
    TextInput,
    View,
    type StyleProp,
    type TextInputInstance,
    type TextInputProps,
    type ViewStyle,
} from "react-native";

import { Text } from "@/components/ui/text";
import { Fonts } from "@/constants/fonts";
import { useColors } from "@/hooks/use-colors";

export type TextFieldProps = Omit<TextInputProps, "style"> & {
    label: string;
    icon?: LucideIcon;
    trailing?: ReactNode;
    invalid?: boolean;
    ref?: Ref<TextInputInstance>;
    style?: StyleProp<ViewStyle>;
};

/**
 * @example
 * <TextField label="Utilizador" icon={User} placeholder="ex.: fc12345" value={user} onChangeText={setUser} />
 * <TextField label="Palavra-passe" icon={Lock} secureTextEntry trailing={<EyeToggle />} />
 */
export function TextField({
    label,
    icon: Icon,
    trailing,
    invalid,
    style,
    onFocus,
    onBlur,
    ...props
}: TextFieldProps) {
    const colors = useColors();
    const [focused, setFocused] = useState(false);

    const borderColor = invalid ? colors.danger : focused ? colors.accent : colors.line;

    return (
        <View style={style}>
            <Text weight="semibold" style={[styles.label, { color: colors.text }]}>
                {label}
            </Text>
            <View style={[styles.field, { backgroundColor: colors.fill, borderColor }]}>
                {Icon && <Icon size={20} color={colors.textSubtle} />}
                <TextInput
                    placeholderTextColor={colors.textSubtle}
                    selectionColor={colors.accent}
                    onFocus={(event) => {
                        setFocused(true);
                        onFocus?.(event);
                    }}
                    onBlur={(event) => {
                        setFocused(false);
                        onBlur?.(event);
                    }}
                    style={[styles.input, { color: colors.text }]}
                    {...props}
                />
                {trailing}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    label: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 8,
    },
    field: {
        height: 56,
        borderRadius: 16,
        borderWidth: 1,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    input: {
        flex: 1,
        height: "100%",
        fontFamily: Fonts.regular,
        fontSize: 16,
        outlineWidth: 0,
    },
});
