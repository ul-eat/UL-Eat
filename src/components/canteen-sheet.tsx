import {
    BottomSheetModal,
    BottomSheetView,
    type BottomSheetMethods,
} from "@expo/ui/community/bottom-sheet";
import { Navigation } from "lucide-react-native";
import { useState, type Ref } from "react";
import {
    Linking,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    useWindowDimensions,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CanteenHours } from "@/components/canteen-hours";
import { MenuNotice } from "@/components/menu-notice";
import { Button } from "@/components/ui/button";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { useCanteen } from "@/hooks/use-canteen";
import { useColors } from "@/hooks/use-colors";
import type { Canteen } from "@/services/canteens";
import { openSlot, todayMenu, weekSchedule } from "@/utils/canteen-schedule";

const TABS = ["Ementa", "Horário"];
const PANEL_HEIGHT = 340;

function euro(value: number) {
    return `${value.toFixed(2).replace(".", ",")} €`;
}

function directionsUrl({ latitude, longitude }: Canteen["location"]) {
    return Platform.OS === "ios"
        ? `https://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=w`
        : `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=walking`;
}

export type CanteenSheetProps = {
    /** `null` until a canteen is chosen: the sheet has to be mounted before it can be presented. */
    canteenId: string | null;
    guest?: boolean;
    onShowQr: () => void;
    onShowWeek: () => void;
    onOpenChange?: (open: boolean) => void;
    ref?: Ref<BottomSheetMethods>;
};

/**
 * @example
 * const sheetRef = useRef<BottomSheetMethods>(null);
 * <Button label="Cantina Social" onPress={() => sheetRef.current?.present()} />
 * <CanteenSheet
 *     ref={sheetRef}
 *     canteenId="Técnico - Alameda"
 *     onShowQr={() => router.push("/qr")}
 *     onShowWeek={() => router.push("/week")}
 * />
 */
export function CanteenSheet({
    canteenId,
    guest,
    onShowQr,
    onShowWeek,
    onOpenChange,
    ref,
}: CanteenSheetProps) {
    const colors = useColors();
    const [closeCount, setCloseCount] = useState(0);

    const trackOpen = (index: number) => {
        // Goes back to the first tab once closed: doing it on opening rebuilds the sheet in view.
        if (index < 0) {
            setCloseCount((count) => count + 1);
        }
        onOpenChange?.(index >= 0);
    };

    return (
        <BottomSheetModal
            ref={ref}
            onChange={trackOpen}
            handleComponent={null}
            enablePanDownToClose
            backgroundStyle={{ backgroundColor: colors.background }}
        >
            <View style={[styles.grabber, { backgroundColor: colors.grabber }]} />
            {canteenId && (
                <CanteenDetails
                    key={`${canteenId}-${closeCount}`}
                    canteenId={canteenId}
                    guest={guest}
                    onShowQr={onShowQr}
                    onShowWeek={onShowWeek}
                />
            )}
        </BottomSheetModal>
    );
}

function CanteenDetails({
    canteenId,
    guest,
    onShowQr,
    onShowWeek,
}: Omit<CanteenSheetProps, "ref" | "onOpenChange" | "canteenId"> & { canteenId: string }) {
    const insets = useSafeAreaInsets();
    const colors = useColors();
    const { canteen, status, outdatedSince } = useCanteen(canteenId);
    const [tab, setTab] = useState(0);
    const [menuHeight, setMenuHeight] = useState(0);
    const { height } = useWindowDimensions();

    if (!canteen) {
        return (
            <View style={styles.center}>
                <Text style={{ color: colors.textMuted }}>
                    Não foi possível carregar a cantina.
                </Text>
            </View>
        );
    }

    const panelHeight = Math.min(PANEL_HEIGHT, height - insets.top - insets.bottom - 330);
    const now = new Date();
    const schedule = weekSchedule(canteen);
    const period = openSlot(schedule, now);
    const { meals, notes } = todayMenu(canteen, now);
    const showPay = !guest && canteen.paymentMethods.includes("qr");
    const openDirections = () => Linking.openURL(directionsUrl(canteen.location));

    return (
        <BottomSheetView style={styles.body}>
            <View style={styles.head}>
                <View style={styles.headText}>
                    <Text variant="title" style={{ color: colors.text }}>
                        {canteen.id}
                    </Text>
                    <Text
                        weight={period ? "semibold" : "regular"}
                        style={[
                            styles.status,
                            { color: period ? colors.success : colors.textMuted },
                        ]}
                    >
                        {period ? `Aberta até ${period.close}` : "Fechada de momento"}
                    </Text>
                </View>
                <View style={styles.price}>
                    <Text weight="extrabold" style={[styles.priceValue, { color: colors.text }]}>
                        {euro(guest ? canteen.prices.regular : canteen.prices.student)}
                    </Text>
                    <Text style={[styles.priceLabel, { color: colors.textSubtle }]}>refeição</Text>
                </View>
            </View>

            <View style={styles.tabs}>
                <SegmentedTabs tabs={TABS} selectedIndex={tab} onSelect={setTab} />
            </View>

            {/* Both tabs stay mounted at the same height, so switching neither rebuilds nor resizes. */}
            <View style={[styles.panel, { height: panelHeight }]}>
                <ScrollView
                    // Swipes on a scrollable area do nothing while the sheet is still opening.
                    scrollEnabled={menuHeight > panelHeight}
                    onContentSizeChange={(_, contentHeight) => setMenuHeight(contentHeight)}
                    nestedScrollEnabled
                    showsVerticalScrollIndicator={false}
                    style={tab !== 0 && styles.hidden}
                >
                    <View style={styles.menuHead}>
                        <Text
                            weight="semibold"
                            style={[styles.menuLabel, { color: colors.textSubtle }]}
                        >
                            Ementa de hoje
                        </Text>
                        <Pressable accessibilityRole="link" hitSlop={10} onPress={onShowWeek}>
                            <Text
                                weight="semibold"
                                style={[styles.weekLink, { color: colors.accentText }]}
                            >
                                Ver semana
                            </Text>
                        </Pressable>
                    </View>
                    {status === "loading" && (
                        <View style={styles.loading}>
                            <Spinner />
                        </View>
                    )}
                    {status !== "loading" && meals.length === 0 && (
                        <Text style={[styles.row, { color: colors.textMuted }]}>
                            {status === "failed"
                                ? "Não foi possível carregar a ementa. Verifica a ligação."
                                : (notes ?? "Sem ementa para hoje.")}
                        </Text>
                    )}
                    {meals.map((meal) => (
                        <View key={meal.type} style={styles.meal}>
                            <Text weight="bold" style={[styles.mealTitle, { color: colors.text }]}>
                                {meal.type}
                            </Text>
                            {meal.dishes.map((dish, index) => (
                                <Text
                                    key={index}
                                    style={[
                                        styles.row,
                                        { color: colors.text },
                                        index > 0 && {
                                            borderTopWidth: 1,
                                            borderTopColor: colors.line,
                                        },
                                    ]}
                                >
                                    {dish.name}
                                </Text>
                            ))}
                        </View>
                    ))}
                    {outdatedSince && (
                        <MenuNotice since={outdatedSince} style={styles.notice} />
                    )}
                </ScrollView>
                <ScrollView
                    nestedScrollEnabled
                    showsVerticalScrollIndicator={false}
                    style={tab !== 1 && styles.hidden}
                >
                    <CanteenHours schedule={schedule} />
                </ScrollView>
            </View>

            <View style={styles.actions}>
                {showPay ? (
                    <>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Direções"
                            onPress={openDirections}
                            style={({ pressed }) => [
                                styles.directions,
                                { backgroundColor: colors.fillStrong },
                                pressed && styles.pressed,
                            ]}
                        >
                            <Navigation size={20} color={colors.text} />
                        </Pressable>
                        <Button
                            label="Mostrar código QR"
                            variant="accent"
                            onPress={onShowQr}
                            style={styles.pay}
                        />
                    </>
                ) : (
                    <Button
                        label="Direções"
                        variant="secondary"
                        icon={Navigation}
                        onPress={openDirections}
                        style={styles.pay}
                    />
                )}
            </View>
        </BottomSheetView>
    );
}

const styles = StyleSheet.create({
    grabber: {
        alignSelf: "center",
        width: 40,
        height: 5,
        marginTop: 10,
        borderRadius: 3,
    },
    center: {
        minHeight: 360,
        alignItems: "center",
        justifyContent: "center",
    },
    loading: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    notice: {
        marginTop: 8,
    },
    body: {
        paddingHorizontal: 20,
        paddingTop: 16,
        // No safe-area inset: both native sheets already keep their content above the home
        // indicator and the navigation bar, so adding one leaves an empty strip under the buttons.
        paddingBottom: 16,
    },
    head: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
    },
    headText: {
        // Shrinks to make room for the price, so a long name wraps instead of pushing it off.
        flexGrow: 1,
        flexShrink: 1,
    },
    status: {
        marginTop: 4,
        fontSize: 14,
    },
    price: {
        flexShrink: 0,
        alignItems: "flex-end",
    },
    priceValue: {
        fontSize: 22,
        lineHeight: 28,
        letterSpacing: -0.4,
    },
    priceLabel: {
        marginTop: 2,
        fontSize: 12,
        lineHeight: 16,
    },
    tabs: {
        marginTop: 18,
    },
    panel: {
        marginTop: 16,
    },
    hidden: {
        display: "none",
    },
    menuHead: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        marginBottom: 4,
    },
    menuLabel: {
        fontSize: 13,
        lineHeight: 18,
    },
    weekLink: {
        fontSize: 14,
    },
    meal: {
        marginTop: 8,
    },
    mealTitle: {
        fontSize: 17,
        lineHeight: 22,
    },
    row: {
        paddingVertical: 12,
    },
    actions: {
        flexDirection: "row",
        gap: 10,
        marginTop: 20,
    },
    directions: {
        width: 54,
        height: 54,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    pay: {
        flex: 1,
    },
    pressed: {
        opacity: 0.7,
    },
});
