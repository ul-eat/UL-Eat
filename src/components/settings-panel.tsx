import { FileText, LogIn, LogOut, X } from "lucide-react-native";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { SidePanel } from "@/components/ui/side-panel";
import { Text } from "@/components/ui/text";
import { useColors } from "@/hooks/use-colors";
import { type ThemePreference, useSettingsStore } from "@/stores/settings-store";
import { useUserStore } from "@/stores/user-store";

const THEMES: { value: ThemePreference; label: string }[] = [
    { value: "system", label: "Sistema" },
    { value: "light", label: "Claro" },
    { value: "dark", label: "Escuro" },
];

export type SettingsPanelProps = {
    open: boolean;
    onClose: () => void;
    onEnterAsStudent: () => void;
    onShowTerms: () => void;
};

/**
 * @example
 * <SettingsPanel
 *     open={open}
 *     onClose={() => setOpen(false)}
 *     onEnterAsStudent={() => router.push("/student/login")}
 *     onShowTerms={() => router.push("/terms")}
 * />
 */
export function SettingsPanel({
    open,
    onClose,
    onEnterAsStudent,
    onShowTerms,
}: SettingsPanelProps) {
    const insets = useSafeAreaInsets();
    const colors = useColors();
    const username = useUserStore((state) => state.username);
    const guest = useUserStore((state) => state.guest);
    const signOut = useUserStore((state) => state.signOut);
    const theme = useSettingsStore((state) => state.theme);
    const setTheme = useSettingsStore((state) => state.setTheme);

    return (
        <SidePanel open={open} onClose={onClose} label="Definições">
            <ScrollView
                contentContainerStyle={[
                    styles.content,
                    {
                        paddingTop: insets.top + 12,
                        paddingBottom: insets.bottom + 24,
                        paddingRight: insets.right + 20,
                    },
                ]}
            >
                <View style={styles.header}>
                    <Text
                        variant="heading"
                        accessibilityRole="header"
                        style={[styles.title, { color: colors.text }]}
                    >
                        Definições
                    </Text>
                    <IconButton icon={X} label="Fechar definições" onPress={onClose} />
                </View>

                <View style={[styles.account, { backgroundColor: colors.fill }]}>
                    <Text variant="caption" style={{ color: colors.textSubtle }}>
                        {guest ? "Sessão" : "Sessão iniciada como"}
                    </Text>
                    <Text weight="semibold" style={{ color: colors.text }}>
                        {guest ? "Convidado" : username}
                    </Text>
                </View>
                <View style={styles.actions}>
                    {guest && (
                        <Button
                            label="Entrar como estudante"
                            variant="accent"
                            icon={LogIn}
                            onPress={() => {
                                onClose();
                                onEnterAsStudent();
                            }}
                        />
                    )}
                    <Button
                        label="Termos e condições"
                        variant="secondary"
                        icon={FileText}
                        onPress={() => {
                            onClose();
                            onShowTerms();
                        }}
                    />
                </View>
                <View style={styles.theme}>
                    <Text variant="caption" style={{ color: colors.textSubtle }}>
                        Tema
                    </Text>
                    <SegmentedTabs
                        tabs={THEMES.map(({ label }) => label)}
                        selectedIndex={THEMES.findIndex(({ value }) => value === theme)}
                        onSelect={(index) => setTheme(THEMES[index].value)}
                    />
                </View>
                <View style={styles.signOut}>
                    <Button
                        label={guest ? "Sair" : "Terminar sessão"}
                        variant="secondary"
                        icon={LogOut}
                        onPress={signOut}
                    />
                </View>
            </ScrollView>
        </SidePanel>
    );
}

const styles = StyleSheet.create({
    content: {
        flexGrow: 1,
        paddingLeft: 20,
    },
    header: {
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    title: {
        flex: 1,
    },
    account: {
        marginTop: 20,
        padding: 16,
        borderRadius: 16,
        gap: 4,
    },
    actions: {
        marginTop: 20,
        gap: 10,
    },
    theme: {
        marginTop: 28,
        gap: 8,
    },
    signOut: {
        marginTop: "auto",
        paddingTop: 20,
    },
});
