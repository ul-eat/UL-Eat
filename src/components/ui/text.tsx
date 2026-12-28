import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from "react-native";

import { Fonts } from "@/constants/fonts";

export type TextVariant = keyof typeof variants;
export type TextWeight = keyof typeof Fonts;

export type TextProps = RNTextProps & {
    variant?: TextVariant;
    weight?: TextWeight;
};

/**
 * @example
 * <Text variant="title">Cantina Velha</Text>
 * <Text variant="caption">Cidade Universitária · 350 m</Text>
 * <Text weight="semibold">Abertas agora</Text>
 */
export function Text({ variant = "body", weight, style, ...props }: TextProps) {
    return (
        <RNText
            style={[variants[variant], weight && { fontFamily: Fonts[weight] }, style]}
            {...props}
        />
    );
}

const variants = StyleSheet.create({
    display: {
        fontFamily: Fonts.extrabold,
        fontSize: 46,
        lineHeight: 48,
        letterSpacing: -1.6,
    },
    title: {
        fontFamily: Fonts.extrabold,
        fontSize: 26,
        lineHeight: 31,
        letterSpacing: -0.6,
    },
    heading: {
        fontFamily: Fonts.bold,
        fontSize: 18,
        lineHeight: 24,
    },
    lead: {
        fontFamily: Fonts.regular,
        fontSize: 17,
        lineHeight: 25,
    },
    body: {
        fontFamily: Fonts.regular,
        fontSize: 15,
        lineHeight: 20,
    },
    caption: {
        fontFamily: Fonts.regular,
        fontSize: 13,
        lineHeight: 18,
    },
    overline: {
        fontFamily: Fonts.semibold,
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: 0.4,
        textTransform: "uppercase",
    },
});
