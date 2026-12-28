import { Eye, EyeOff, Lock, Mail } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
    Linking,
    Pressable,
    StyleSheet,
    View,
    type StyleProp,
    type TextInputInstance,
    type ViewStyle,
} from "react-native";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { TextField } from "@/components/ui/text-field";
import { useColors } from "@/hooks/use-colors";
import { isRejectedLogin, login } from "@/services/auth";
import { ENDPOINTS } from "@/services/config";
import {
    isStudentEmail,
    normalizeStudentEmail,
    STUDENT_EMAIL_DOMAIN,
    STUDENT_EMAIL_ERROR,
} from "@/utils/student-email";

export type LoginFormProps = {
    submitLabel?: string;
    loadingLabel?: string;
    /** Called only after the server accepts the credentials. */
    onSuccess: (credentials: { username: string; password: string }) => void;
    style?: StyleProp<ViewStyle>;
};

/**
 * Asks for ULisboa credentials and verifies them. Unmounting cancels a pending verification.
 *
 * @example
 * <LoginForm onSuccess={signIn} />
 */
export function LoginForm({
    submitLabel = "Entrar",
    loadingLabel = "A entrar…",
    onSuccess,
    style,
}: LoginFormProps) {
    const colors = useColors();
    const passwordRef = useRef<TextInputInstance>(null);
    const verification = useRef<AbortController | null>(null);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

    useEffect(() => () => verification.current?.abort(), []);

    const submit = async () => {
        if (!canSubmit) {
            return;
        }
        if (!isStudentEmail(email)) {
            setError(STUDENT_EMAIL_ERROR);
            return;
        }
        const username = normalizeStudentEmail(email);
        const controller = new AbortController();
        verification.current = controller;
        setLoading(true);
        setError(null);
        try {
            await login({ name: username, password }, controller.signal);
        } catch (loginError) {
            if (controller.signal.aborted) {
                return;
            }
            console.warn("Login failed:", loginError);
            setError(
                isRejectedLogin(loginError)
                    ? "Email ou palavra-passe incorretos."
                    : "Não foi possível entrar. Verifica a ligação e tenta outra vez.",
            );
            setLoading(false);
            return;
        }
        if (!controller.signal.aborted) {
            onSuccess({ username, password });
        }
    };

    const forgotPassword = () => Linking.openURL(ENDPOINTS.account.recoverPassword);

    return (
        <View style={[styles.form, style]}>
            <TextField
                label="Email"
                icon={Mail}
                placeholder={`nome${STUDENT_EMAIL_DOMAIN}`}
                value={email}
                onChangeText={(text) => {
                    setEmail(text);
                    setError(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => passwordRef.current?.focus()}
                editable={!loading}
                invalid={!!error}
            />

            <TextField
                ref={passwordRef}
                label="Palavra-passe"
                icon={Lock}
                placeholder="A tua palavra-passe"
                value={password}
                onChangeText={(text) => {
                    setPassword(text);
                    setError(null);
                }}
                secureTextEntry={!passwordVisible}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={submit}
                editable={!loading}
                invalid={!!error}
                trailing={
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                            passwordVisible ? "Esconder palavra-passe" : "Mostrar palavra-passe"
                        }
                        hitSlop={12}
                        onPress={() => setPasswordVisible((visible) => !visible)}
                    >
                        {passwordVisible ? (
                            <EyeOff size={20} color={colors.textMuted} />
                        ) : (
                            <Eye size={20} color={colors.textMuted} />
                        )}
                    </Pressable>
                }
                style={styles.passwordField}
            />

            {error && (
                <Text
                    accessibilityLiveRegion="polite"
                    style={[styles.error, { color: colors.danger }]}
                >
                    {error}
                </Text>
            )}

            <Pressable
                accessibilityRole="link"
                onPress={forgotPassword}
                hitSlop={8}
                style={styles.forgot}
            >
                <Text weight="semibold" style={[styles.forgotLabel, { color: colors.accentText }]}>
                    Esqueceste-te da palavra-passe?
                </Text>
            </Pressable>

            <View style={styles.footer}>
                <Button
                    label={loading ? loadingLabel : submitLabel}
                    variant={canSubmit || loading ? "accent" : "secondary"}
                    disabled={!canSubmit}
                    onPress={submit}
                />
                <Text style={[styles.note, { color: colors.textSubtle }]}>
                    Os teus dados servem apenas para te autenticar com a tua conta ULisboa.
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    form: {
        flexGrow: 1,
    },
    passwordField: {
        marginTop: 20,
    },
    error: {
        marginTop: 12,
        fontSize: 14,
        lineHeight: 20,
    },
    forgot: {
        alignSelf: "flex-end",
        marginTop: 16,
    },
    forgotLabel: {
        fontSize: 14,
        lineHeight: 20,
    },
    footer: {
        marginTop: "auto",
        paddingTop: 32,
        gap: 16,
    },
    note: {
        fontSize: 12,
        lineHeight: 18,
        textAlign: "center",
    },
});
