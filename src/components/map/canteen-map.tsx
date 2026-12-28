import {
    Camera,
    Map,
    type CameraRef,
    type LngLatBounds,
    type StyleSpecification,
    type ViewStateChangeEvent,
} from "@maplibre/maplibre-react-native";
import { Info } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
    Linking,
    type NativeSyntheticEvent,
    Pressable,
    type StyleProp,
    StyleSheet,
    useWindowDimensions,
    View,
    type ViewStyle,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/text";
import { useAppColorScheme, useColors } from "@/hooks/use-colors";

import { CanteenList, useScreenReader } from "./canteen-list";
import { CanteenMarker, ClusterMarker } from "./canteen-marker";
import { clusterCanteens, zoomForSpan } from "./cluster-canteens";
import darkStyle from "./dark-style.json";
import lightStyle from "./light-style.json";
import { MapCanteens, type MapCanteen } from "./map-canteens";

// Both share the same layers and differ only in their colors.
const MAP_STYLES = {
    dark: darkStyle as unknown as StyleSpecification,
    light: lightStyle as unknown as StyleSpecification,
};
/** Shown behind the map while its tiles load. */
const MAP_BACKGROUNDS = {
    dark: darkStyle.layers[0].paint["background-color"],
    light: lightStyle.layers[0].paint["background-color"],
};

// The city canteens. Oeiras and Cruz Quebrada are a short pan away: fitting them too would
// shrink the city until most markers overlap.
const LISBON_BOUNDS: LngLatBounds = [-9.1946, 38.7076, -9.1367, 38.7515];
const PAN_BOUNDS: LngLatBounds = [-9.34, 38.66, -9.08, 38.8];
const MIN_ZOOM = 9.5;
const MAX_ZOOM = 17.5;
const SIDE_PADDING = 40;
const CLUSTER_PADDING = 56;

// Required by the licences of the tiles and the map data. Crediting OpenFreeMap is optional.
const ATTRIBUTION = [
    { label: "© OpenMapTiles", url: "https://www.openmaptiles.org/" },
    { label: "© OpenStreetMap", url: "https://www.openstreetmap.org/copyright" },
];
// OpenStreetMap's attribution guidelines let the credit fold into an (i) button after five
// seconds or once the map is used, as long as the button brings it back.
const ATTRIBUTION_TIMEOUT = 5000;

function boundsOf(canteens: MapCanteen[]): LngLatBounds {
    const longitudes = canteens.map((canteen) => canteen.location.longitude);
    const latitudes = canteens.map((canteen) => canteen.location.latitude);
    return [
        Math.min(...longitudes),
        Math.min(...latitudes),
        Math.max(...longitudes),
        Math.max(...latitudes),
    ];
}

function roundZoom(zoom: number) {
    return Math.round(zoom * 10) / 10;
}

export type CanteenMapProps = {
    selectedId?: string | null;
    onSelectCanteen: (canteenId: string) => void;
    style?: StyleProp<ViewStyle>;
};

/**
 * Light or dark with the app's theme.
 *
 * @example
 * <CanteenMap onSelectCanteen={showCanteen} style={StyleSheet.absoluteFill} />
 */
export function CanteenMap({ selectedId, onSelectCanteen, style }: CanteenMapProps) {
    const insets = useSafeAreaInsets();
    const colors = useColors();
    const scheme = useAppColorScheme();
    const { width } = useWindowDimensions();
    const screenReader = useScreenReader();
    const cameraRef = useRef<CameraRef>(null);
    const [attributionOpen, setAttributionOpen] = useState(true);
    // Stays in full for screen readers, which would otherwise lose it.
    const showAttribution = attributionOpen || screenReader;
    const [zoom, setZoom] = useState(() =>
        roundZoom(zoomForSpan(LISBON_BOUNDS[2] - LISBON_BOUNDS[0], width - SIDE_PADDING * 2)),
    );

    const clusters = clusterCanteens(MapCanteens, zoom);

    useEffect(() => {
        if (!showAttribution || screenReader) {
            return;
        }
        const timer = setTimeout(() => setAttributionOpen(false), ATTRIBUTION_TIMEOUT);
        return () => clearTimeout(timer);
    }, [showAttribution, screenReader]);

    const foldAttribution = () => setAttributionOpen(false);

    const trackZoom = (event: NativeSyntheticEvent<ViewStateChangeEvent>) => {
        setZoom(roundZoom(event.nativeEvent.zoom));
    };

    const zoomToCluster = (bounds: LngLatBounds) => {
        cameraRef.current?.fitBounds(bounds, {
            padding: {
                top: insets.top + CLUSTER_PADDING,
                right: CLUSTER_PADDING,
                bottom: insets.bottom + CLUSTER_PADDING * 2,
                left: CLUSTER_PADDING,
            },
            duration: 600,
            easing: "ease",
        });
    };

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: MAP_BACKGROUNDS[scheme] },
                style,
            ]}
        >
            <View
                // Without its own native view, hiding it would re-parent the map, which then reloads.
                collapsable={false}
                accessibilityElementsHidden={screenReader}
                importantForAccessibility={screenReader ? "no-hide-descendants" : "auto"}
                style={styles.map}
            >
                <Map
                    // A surface sits behind the app, and shows through panels opened over the map.
                    androidView="texture"
                    mapStyle={MAP_STYLES[scheme]}
                    touchRotate={false}
                    touchPitch={false}
                    attribution={false}
                    logo={false}
                    compass={false}
                    onPress={foldAttribution}
                    onRegionWillChange={(event) => {
                        if (event.nativeEvent.userInteraction) {
                            foldAttribution();
                        }
                    }}
                    onRegionIsChanging={trackZoom}
                    onRegionDidChange={trackZoom}
                    style={styles.map}
                >
                    <Camera
                        ref={cameraRef}
                        initialViewState={{
                            bounds: LISBON_BOUNDS,
                            padding: {
                                top: insets.top + 80,
                                right: SIDE_PADDING,
                                bottom: insets.bottom + 140,
                                left: SIDE_PADDING,
                            },
                        }}
                        minZoom={MIN_ZOOM}
                        maxZoom={MAX_ZOOM}
                        maxBounds={PAN_BOUNDS}
                    />
                    {clusters.map((cluster) => {
                        if (cluster.length === 1) {
                            const [canteen] = cluster;
                            return (
                                <CanteenMarker
                                    key={canteen.id}
                                    canteen={canteen}
                                    selected={canteen.id === selectedId}
                                    onPress={() => onSelectCanteen(canteen.id)}
                                />
                            );
                        }
                        const bounds = boundsOf(cluster);
                        const [west, south, east, north] = bounds;
                        return (
                            <ClusterMarker
                                key={cluster.map((canteen) => canteen.id).join("|")}
                                canteens={cluster}
                                lngLat={[(west + east) / 2, (south + north) / 2]}
                                onPress={() => zoomToCluster(bounds)}
                            />
                        );
                    })}
                </Map>
            </View>

            {showAttribution ? (
                <Animated.View
                    key="attribution"
                    entering={FadeIn.duration(200)}
                    exiting={FadeOut.duration(200)}
                    style={[
                        styles.attribution,
                        {
                            bottom: insets.bottom + 5,
                            left: insets.left + 16,
                            right: insets.right + 16,
                        },
                    ]}
                >
                    <Text style={[styles.attributionText, { color: colors.textSubtle }]}>
                        {ATTRIBUTION.map(({ label, url }, index) => (
                            <Text
                                key={url}
                                accessibilityRole="link"
                                onPress={() => Linking.openURL(url)}
                                style={[styles.attributionText, { color: colors.textSubtle }]}
                            >
                                {index > 0 ? ` ${label}` : label}
                            </Text>
                        ))}
                    </Text>
                </Animated.View>
            ) : (
                <Animated.View
                    key="attribution-button"
                    entering={FadeIn.duration(200)}
                    exiting={FadeOut.duration(200)}
                    style={[
                        styles.attributionButton,
                        { bottom: insets.bottom + 4, right: insets.right + 16 },
                    ]}
                >
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Créditos do mapa"
                        hitSlop={12}
                        onPress={() => setAttributionOpen(true)}
                    >
                        <Info size={16} color={colors.textSubtle} />
                    </Pressable>
                </Animated.View>
            )}

            {screenReader && <CanteenList top={insets.top + 68} onSelectCanteen={onSelectCanteen} />}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    attribution: {
        position: "absolute",
    },
    attributionText: {
        textAlign: "right",
        fontSize: 10,
        lineHeight: 14,
    },
    attributionButton: {
        position: "absolute",
    },
});
