import { StatusBar } from "expo-status-bar";
import { ChevronLeft } from "lucide-react-native";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/components/ui/icon-button";
import { Text } from "@/components/ui/text";
import { Terms, TERMS_UPDATED } from "@/constants/terms";
import { useColors } from "@/hooks/use-colors";
import { goBack } from "@/utils/navigation";

export default function TermsScreen() {
    const insets = useSafeAreaInsets();
    const colors = useColors();

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style="auto" />
            <ScrollView
                contentContainerStyle={[
                    styles.content,
                    { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 32 },
                ]}
            >
                <IconButton icon={ChevronLeft} label="Voltar" onPress={() => goBack("/")} />

                <Text
                    variant="title"
                    accessibilityRole="header"
                    style={[styles.title, { color: colors.text }]}
                >
                    Termos e condições
                </Text>
                <Text variant="caption" style={[styles.updated, { color: colors.textSubtle }]}>
                    Última atualização: {TERMS_UPDATED}
                </Text>

                {Terms.map(({ title, text, links }) => (
                    <View key={title} style={styles.section}>
                        <Text
                            variant="heading"
                            accessibilityRole="header"
                            style={{ color: colors.text }}
                        >
                            {title}
                        </Text>
                        <Text style={[styles.text, { color: colors.textMuted }]}>{text}</Text>
                        {links?.map(({ label, url }) => (
                            <Text
                                key={url}
                                weight="semibold"
                                accessibilityRole="link"
                                onPress={() => Linking.openURL(url)}
                                style={[styles.link, { color: colors.accentText }]}
                            >
                                {label}
                            </Text>
                        ))}
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        paddingHorizontal: 24,
    },
    title: {
        marginTop: 32,
        fontSize: 34,
        lineHeight: 37,
        letterSpacing: -1,
    },
    updated: {
        marginTop: 8,
    },
    section: {
        marginTop: 28,
        gap: 8,
    },
    text: {
        lineHeight: 23,
    },
    link: {
        alignSelf: "flex-start",
        paddingVertical: 4,
    },
});
