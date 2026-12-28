import { Image } from "expo-image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
    ScrollView,
    StyleSheet,
    View,
    type LayoutChangeEvent,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
    type ScrollViewInstance,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/text";
import { CanteenPhotos, type CanteenPhoto } from "@/constants/canteen-photos";
import { FixedColors } from "@/constants/theme";
import { useColors } from "@/hooks/use-colors";

export type CanteenCarouselProps = {
    photos?: CanteenPhoto[];
    interval?: number;
    /** Drawn over the photos and under the photo name and dots, e.g. a scrim for text on top. */
    overlay?: ReactNode;
    style?: StyleProp<ViewStyle>;
};

/**
 * Full-bleed photo carousel that pages by itself. The photo name and progress dots sit at the top,
 * below the status bar.
 *
 * @example
 * <CanteenCarousel style={StyleSheet.absoluteFill} overlay={<View style={styles.scrim} />} />
 */
export function CanteenCarousel({
    photos = CanteenPhotos,
    interval = 3000,
    overlay,
    style,
}: CanteenCarouselProps) {
    const colors = useColors();
    const insets = useSafeAreaInsets();
    const scrollRef = useRef<ScrollViewInstance>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });
    const [index, setIndex] = useState(0);
    const autoTarget = useRef<number | null>(null);
    const dragging = useRef(false);
    const positioned = useRef(false);

    const loop = photos.length > 1;
    const slides = loop ? [photos[photos.length - 1], ...photos, photos[0]] : photos;
    const firstPage = loop ? 1 : 0;
    const lastPage = slides.length - 1;

    const pageToIndex = (page: number) =>
        loop ? (page - 1 + photos.length) % photos.length : page;

    const scrollToPage = (page: number, animated: boolean) => {
        scrollRef.current?.scrollTo({ x: page * size.width, animated });
    };

    useEffect(() => {
        if (!loop || size.width === 0) {
            return;
        }
        const timeout = setTimeout(() => {
            const nextPage = index + firstPage + 1;
            autoTarget.current = nextPage;
            setIndex((index + 1) % photos.length);
            scrollRef.current?.scrollTo({ x: nextPage * size.width, animated: true });
        }, interval);
        return () => clearTimeout(timeout);
    }, [index, interval, loop, firstPage, photos.length, size.width]);

    const onLayout = (event: LayoutChangeEvent) => {
        const { width, height } = event.nativeEvent.layout;
        positioned.current = false;
        setSize({ width, height });
    };

    const onContentSizeChange = () => {
        if (!positioned.current && size.width > 0) {
            positioned.current = true;
            scrollToPage(firstPage, false);
        }
    };

    const wrapAround = (page: number) => {
        if (!loop) {
            return;
        }
        if (page === 0) {
            scrollToPage(photos.length, false);
        } else if (page === lastPage) {
            scrollToPage(1, false);
        }
    };

    const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (size.width === 0) {
            return;
        }
        const x = event.nativeEvent.contentOffset.x;
        const page = Math.min(Math.max(Math.round(x / size.width), 0), lastPage);
        const atRest = Math.abs(x - page * size.width) < 1;

        if (autoTarget.current !== null) {
            if (atRest && page === autoTarget.current) {
                autoTarget.current = null;
                wrapAround(page);
            }
            return;
        }

        const next = pageToIndex(page);
        if (next !== index) {
            setIndex(next);
        }
        if (atRest && !dragging.current) {
            wrapAround(page);
        }
    };

    const onScrollBeginDrag = () => {
        dragging.current = true;
        autoTarget.current = null;
    };

    const onScrollEndDrag = () => {
        dragging.current = false;
    };

    const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (size.width > 0) {
            wrapAround(Math.round(event.nativeEvent.contentOffset.x / size.width));
        }
    };

    if (photos.length === 0) {
        return null;
    }

    return (
        <View
            style={[styles.container, { backgroundColor: colors.fill }, style]}
            onLayout={onLayout}
        >
            {size.width > 0 && (
                <ScrollView
                    ref={scrollRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    contentOffset={{ x: firstPage * size.width, y: 0 }}
                    scrollEventThrottle={16}
                    onContentSizeChange={onContentSizeChange}
                    onScroll={onScroll}
                    onScrollBeginDrag={onScrollBeginDrag}
                    onScrollEndDrag={onScrollEndDrag}
                    onMomentumScrollEnd={onMomentumScrollEnd}
                >
                    {slides.map((photo, page) => {
                        const isClone = loop && (page === 0 || page === lastPage);
                        return (
                            <View
                                key={`${page}-${photo.name}`}
                                accessible={!isClone}
                                accessibilityElementsHidden={isClone}
                                importantForAccessibility={isClone ? "no-hide-descendants" : "auto"}
                                accessibilityRole="image"
                                accessibilityLabel={photo.name}
                                style={{ width: size.width, height: size.height }}
                            >
                                <Image
                                    source={photo.source}
                                    style={StyleSheet.absoluteFill}
                                    contentFit="cover"
                                    transition={200}
                                />
                            </View>
                        );
                    })}
                </ScrollView>
            )}

            {overlay && <View style={styles.overlay}>{overlay}</View>}

            {/* Above the overlay so it isn't darkened. Screen readers get the name from each photo. */}
            <View
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={[styles.header, { top: insets.top + 12 }]}
            >
                <View style={styles.label}>
                    <Text variant="caption" weight="semibold" style={styles.labelText}>
                        {photos[index].name}
                    </Text>
                </View>
                {photos.length > 1 && (
                    <View style={styles.dots}>
                        {photos.map((photo, dotIndex) =>
                            dotIndex === index ? (
                                <ProgressDot
                                    key={`active-${index}`}
                                    duration={interval}
                                    trackColor={FixedColors.photo.dotTrack}
                                    fillColor={FixedColors.photo.dotFill}
                                />
                            ) : (
                                <View
                                    key={photo.name}
                                    style={[
                                        styles.dot,
                                        { backgroundColor: FixedColors.photo.dotTrack },
                                    ]}
                                />
                            ),
                        )}
                    </View>
                )}
            </View>
        </View>
    );
}

type ProgressDotProps = {
    duration: number;
    trackColor: string;
    fillColor: string;
};

function ProgressDot({ duration, trackColor, fillColor }: ProgressDotProps) {
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.set(withTiming(1, { duration, easing: Easing.linear }));
    }, [duration, progress]);

    const fillStyle = useAnimatedStyle(() => ({
        width: `${progress.get() * 100}%`,
    }));

    return (
        <View style={[styles.dot, styles.dotActive, { backgroundColor: trackColor }]}>
            <Animated.View style={[styles.dotFill, { backgroundColor: fillColor }, fillStyle]} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: "hidden",
    },
    overlay: {
        ...StyleSheet.absoluteFill,
        pointerEvents: "none",
    },
    header: {
        position: "absolute",
        left: 24,
        right: 24,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        pointerEvents: "none",
    },
    label: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 14,
        backgroundColor: FixedColors.photo.labelBackground,
    },
    labelText: {
        color: FixedColors.photo.label,
    },
    dots: {
        flexDirection: "row",
        gap: 6,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    dotActive: {
        width: 24,
        overflow: "hidden",
    },
    dotFill: {
        height: "100%",
    },
});
