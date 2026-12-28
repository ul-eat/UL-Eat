import { StatusBar } from "expo-status-bar";
import { ChevronLeft } from "lucide-react-native";
import { useEffect, useRef } from "react";
import {
    Keyboard,
    KeyboardAvoidingView,
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    type ScrollViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LoginForm } from "@/components/login-form";
import { IconButton } from "@/components/ui/icon-button";
import { Text } from "@/components/ui/text";
import { useColors } from "@/hooks/use-colors";
import { ENDPOINTS } from "@/services/config";
import { useUserStore } from "@/stores/user-store";
import { goBack } from "@/utils/navigation";
import { STUDENT_EMAIL_DOMAIN } from "@/utils/student-email";

export default function LoginScreen() {
    const insets = useSafeAreaInsets();
    const colors = useColors();
    const signIn = useUserStore((state) => state.signIn);
    const scrollRef = useRef<ScrollViewInstance>(null);

    // Keeps the "Entrar" button above the keyboard instead of under it.
    useEffect(() => {
        const subscription = Keyboard.addListener("keyboardDidShow", () =>
            scrollRef.current?.scrollToEnd(),
        );
        return () => subscription.remove();
    }, []);

    return (
        <KeyboardAvoidingView
            behavior="padding"
            style={[styles.flex, { backgroundColor: colors.background }]}
        >
            <StatusBar style="auto" />
            <ScrollView
                ref={scrollRef}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[
                    styles.content,
                    { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 32 },
                ]}
            >
                <IconButton icon={ChevronLeft} label="Voltar" onPress={() => goBack("/")} />

                <Text variant="title" style={[styles.title, { color: colors.text }]}>
                    Entra na tua conta
                </Text>
                <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                    Usa o email {STUDENT_EMAIL_DOMAIN} e a palavra-passe da tua conta ULisboa.
                </Text>

                <LoginForm onSuccess={signIn} style={styles.form} />

                <Pressable
                    accessibilityRole="link"
                    onPress={() => Linking.openURL(ENDPOINTS.account.createAccount)}
                    hitSlop={8}
                    style={styles.createAccount}
                >
                    <Text style={[styles.createAccountLabel, { color: colors.textMuted }]}>
                        Ainda não criaste a tua conta ULisboa?{" "}
                        <Text weight="semibold" style={{ color: colors.accentText }}>
                            Clica aqui
                        </Text>
                    </Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        paddingHorizontal: 24,
    },
    title: {
        marginTop: 32,
        fontSize: 34,
        lineHeight: 37,
        letterSpacing: -1,
    },
    subtitle: {
        marginTop: 12,
        fontSize: 16,
        lineHeight: 24,
    },
    createAccount: {
        alignSelf: "center",
        marginTop: 20,
    },
    createAccountLabel: {
        fontSize: 14,
        lineHeight: 20,
        textAlign: "center",
    },
    form: {
        marginTop: 32,
    },
});
