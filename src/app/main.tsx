import { type BottomSheetMethods } from "@expo/ui/community/bottom-sheet";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Menu, QrCode } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CanteenSheet } from "@/components/canteen-sheet";
import { CanteenMap } from "@/components/map/canteen-map";
import { SettingsPanel } from "@/components/settings-panel";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { useColors } from "@/hooks/use-colors";
import { useMenuStore } from "@/stores/menu-store";
import { useUserStore } from "@/stores/user-store";

export default function MainScreen() {
    const insets = useSafeAreaInsets();
    const colors = useColors();
    const guest = useUserStore((state) => state.guest);
    const canteenSheetRef = useRef<BottomSheetMethods>(null);
    const [selectedCanteenId, setSelectedCanteenId] = useState<string | null>(null);
    const [sheetOpen, setSheetOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    // The sheet has to close before another screen opens; this brings it back on the way back.
    const reopenSheet = useRef(false);

    const refreshMenus = useMenuStore((state) => state.refresh);

    // Saves the week's menus as soon as the app opens, so they are there without a connection.
    useEffect(() => {
        refreshMenus();
    }, [refreshMenus]);

    useFocusEffect(
        useCallback(() => {
            if (reopenSheet.current) {
                reopenSheet.current = false;
                canteenSheetRef.current?.present();
            }
        }, []),
    );

    const showCanteen = (canteenId: string) => {
        setSelectedCanteenId(canteenId);
        canteenSheetRef.current?.present();
    };

    const showQr = () => {
        reopenSheet.current = sheetOpen;
        canteenSheetRef.current?.dismiss();
        router.push("/qr");
    };

    const showWeek = () => {
        if (!selectedCanteenId) {
            return;
        }
        reopenSheet.current = true;
        canteenSheetRef.current?.dismiss();
        router.push({ pathname: "/week", params: { canteenId: selectedCanteenId } });
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style="auto" />

            <View
                // Without its own native view, hiding it would re-parent the map, which then reloads.
                collapsable={false}
                accessibilityElementsHidden={settingsOpen}
                importantForAccessibility={settingsOpen ? "no-hide-descendants" : "auto"}
                style={styles.container}
            >
                <CanteenMap
                    selectedId={sheetOpen ? selectedCanteenId : null}
                    onSelectCanteen={showCanteen}
                    style={StyleSheet.absoluteFill}
                />

                <IconButton
                    icon={Menu}
                    label="Definições"
                    floating
                    onPress={() => setSettingsOpen(true)}
                    style={[styles.settings, { top: insets.top + 12, right: insets.right + 16 }]}
                />

                {!guest && (
                    <Button
                        label="Mostrar QR de estudante"
                        variant="accent"
                        icon={QrCode}
                        onPress={showQr}
                        style={[styles.qr, { bottom: insets.bottom + 24 }]}
                    />
                )}
            </View>

            <CanteenSheet
                ref={canteenSheetRef}
                canteenId={selectedCanteenId}
                guest={guest}
                onShowQr={showQr}
                onShowWeek={showWeek}
                onOpenChange={setSheetOpen}
            />

            <SettingsPanel
                open={settingsOpen}
                onClose={() => setSettingsOpen(false)}
                onEnterAsStudent={() => router.push("/student/login")}
                onShowTerms={() => router.push("/terms")}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    settings: {
        position: "absolute",
    },
    qr: {
        position: "absolute",
        left: 24,
        right: 24,
    },
});
