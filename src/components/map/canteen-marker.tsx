import { Marker, type LngLat } from "@maplibre/maplibre-react-native";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/theme";
import { useColors } from "@/hooks/use-colors";

import type { MapCanteen } from "./map-canteens";

const BADGE_SIZE = 48;
const STACKED_BADGE_SIZE = 32;
const PADDING = 4;
const MAX_STACKED = 3;

// Puts the center of the badge, rather than the top of the marker, on the coordinate.
const OFFSET: [number, number] = [0, -(PADDING + BADGE_SIZE / 2)];

function LogoBadge({ canteen, size }: { canteen: MapCanteen; size: number }) {
    return (
        <View style={[styles.badge, { width: size, height: size, borderRadius: size / 2 }]}>
            {canteen.logo ? (
                <Image source={canteen.logo} style={styles.logo} contentFit="contain" />
            ) : (
                <Text
                    weight="extrabold"
                    allowFontScaling={false}
                    style={[styles.initials, { fontSize: size * 0.3 }]}
                >
                    {canteen.label.slice(0, 3).toUpperCase()}
                </Text>
            )}
        </View>
    );
}

function MarkerLabel({ text, selected }: { text: string; selected?: boolean }) {
    const colors = useColors();
    return (
        <View
            style={[
                styles.label,
                { backgroundColor: selected ? colors.accent : colors.background },
            ]}
        >
            <Text
                weight="semibold"
                numberOfLines={1}
                allowFontScaling={false}
                style={[styles.labelText, { color: selected ? colors.background : colors.text }]}
            >
                {text}
            </Text>
        </View>
    );
}

export type CanteenMarkerProps = {
    canteen: MapCanteen;
    selected: boolean;
    onPress: () => void;
};

/**
 * @example
 * <CanteenMarker canteen={canteen} selected={canteen.id === selectedId} onPress={...} />
 */
export function CanteenMarker({ canteen, selected, onPress }: CanteenMarkerProps) {
    const colors = useColors();
    const { latitude, longitude } = canteen.location;

    return (
        <Marker
            id={canteen.id}
            lngLat={[longitude, latitude]}
            anchor="top"
            offset={OFFSET}
            onPress={onPress}
        >
            <View
                accessible
                accessibilityRole="button"
                accessibilityLabel={`Cantina: ${canteen.id}`}
                accessibilityState={{ selected }}
                style={styles.marker}
            >
                <View
                    style={[
                        styles.ring,
                        { backgroundColor: selected ? colors.accent : colors.lineStrong },
                    ]}
                >
                    <LogoBadge canteen={canteen} size={BADGE_SIZE - 6} />
                </View>
                <MarkerLabel text={canteen.label} selected={selected} />
            </View>
        </Marker>
    );
}

export type ClusterMarkerProps = {
    canteens: MapCanteen[];
    lngLat: LngLat;
    onPress: () => void;
};

/**
 * @example
 * <ClusterMarker canteens={cluster} lngLat={[-9.159, 38.75]} onPress={zoomIn} />
 */
export function ClusterMarker({ canteens, lngLat, onPress }: ClusterMarkerProps) {
    const colors = useColors();
    const badges = canteens
        .filter(
            (canteen, index) =>
                !canteen.logo || canteens.findIndex((item) => item.logo === canteen.logo) === index,
        )
        .slice(0, MAX_STACKED);

    return (
        <Marker
            id={canteens.map((canteen) => canteen.id).join("|")}
            lngLat={lngLat}
            anchor="top"
            offset={OFFSET}
            onPress={onPress}
        >
            <View
                accessible
                accessibilityRole="button"
                accessibilityLabel={`${canteens.length} cantinas: ${canteens.map((canteen) => canteen.label).join(", ")}`}
                accessibilityHint="Aproxima o mapa"
                style={styles.marker}
            >
                <View
                    style={[
                        styles.stack,
                        { backgroundColor: colors.surface, borderColor: colors.lineStrong },
                    ]}
                >
                    {badges.map((canteen, index) => (
                        <View
                            key={canteen.id}
                            style={
                                index > 0 && [styles.stacked, { backgroundColor: colors.surface }]
                            }
                        >
                            <LogoBadge canteen={canteen} size={STACKED_BADGE_SIZE} />
                        </View>
                    ))}
                </View>
                <MarkerLabel text={`${canteens.length} cantinas`} />
            </View>
        </Marker>
    );
}

const styles = StyleSheet.create({
    marker: {
        minWidth: BADGE_SIZE + PADDING * 2,
        alignItems: "center",
        padding: PADDING,
        gap: 3,
    },
    ring: {
        width: BADGE_SIZE,
        height: BADGE_SIZE,
        borderRadius: BADGE_SIZE / 2,
        alignItems: "center",
        justifyContent: "center",
    },
    stack: {
        height: BADGE_SIZE,
        paddingHorizontal: 7,
        borderRadius: BADGE_SIZE / 2,
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
    },
    stacked: {
        marginLeft: -8,
        padding: 2,
        borderRadius: STACKED_BADGE_SIZE / 2 + 2,
    },
    badge: {
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        backgroundColor: "#FFFFFF",
    },
    logo: {
        width: "100%",
        height: "100%",
    },
    initials: {
        color: Colors.light.text,
        includeFontPadding: false,
    },
    label: {
        paddingHorizontal: 6,
        paddingVertical: 1,
        borderRadius: 6,
    },
    labelText: {
        fontSize: 11,
        lineHeight: 15,
    },
});
