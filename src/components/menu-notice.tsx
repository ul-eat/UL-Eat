import { CloudOff } from "lucide-react-native";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { Text } from "@/components/ui/text";
import { MONTHS } from "@/constants/calendar";
import { useColors } from "@/hooks/use-colors";

export type MenuNoticeProps = {
    since: Date;
    style?: StyleProp<ViewStyle>;
};

/**
 * Tells that the menu shown is a saved one.
 *
 * @example
 * {outdatedSince && <MenuNotice since={outdatedSince} />}
 */
export function MenuNotice({ since, style }: MenuNoticeProps) {
    const colors = useColors();
    const time = [since.getHours(), since.getMinutes()]
        .map((part) => String(part).padStart(2, "0"))
        .join(":");

    return (
        <View style={[styles.notice, style]}>
            <CloudOff size={16} color={colors.textSubtle} />
            <Text variant="caption" style={[styles.label, { color: colors.textSubtle }]}>
                Sem atualização. Ementa guardada a {since.getDate()} de {MONTHS[since.getMonth()]}{" "}
                às {time}.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    notice: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    label: {
        flex: 1,
    },
});
