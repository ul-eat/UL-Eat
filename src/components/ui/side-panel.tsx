import { useEffect, type ReactNode } from "react";
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import {
    GestureDetector,
    GestureHandlerRootView,
    usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
    FadeIn,
    FadeOut,
    SlideInRight,
    SlideOutRight,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { useColors } from "@/hooks/use-colors";

const DURATION = 240;
const WIDTH = 0.86;
const MAX_WIDTH = 400;
/** How far, as a share of the panel, or how fast a swipe has to go to close it. */
const CLOSE_DISTANCE = 0.3;
const CLOSE_VELOCITY = 500;

export type SidePanelProps = {
    open: boolean;
    onClose: () => void;
    /** Handles the Android back button. Defaults to `onClose`. */
    onBack?: () => void;
    /** Name of the panel for screen readers. */
    label: string;
    children: ReactNode;
};

/**
 * Panel that slides in from the right over the current screen, and closes with a swipe back to
 * the right. Render it last, and hide the
 * content behind it from screen readers while it is open. The children unmount on close.
 *
 * @example
 * <SidePanel open={open} onClose={() => setOpen(false)} label="Definições">
 *     <Text>…</Text>
 * </SidePanel>
 */
export function SidePanel({ open, onClose, onBack = onClose, label, children }: SidePanelProps) {
    const colors = useColors();
    const { width: windowWidth } = useWindowDimensions();
    const width = Math.min(windowWidth * WIDTH, MAX_WIDTH);
    const offset = useSharedValue(0);

    const swipe = usePanGesture({
        activeOffsetX: 10,
        failOffsetY: [-20, 20],
        onUpdate: (event) => {
            "worklet";
            offset.set(Math.max(0, event.translationX));
        },
        onDeactivate: (event) => {
            "worklet";
            const far = event.translationX > width * CLOSE_DISTANCE && event.velocityX > -100;
            if (!event.canceled && (far || event.velocityX > CLOSE_VELOCITY)) {
                // The closing animation carries on from where the finger left the panel.
                scheduleOnRN(onClose);
            } else {
                offset.set(withTiming(0, { duration: DURATION }));
            }
        },
    });

    const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));
    const backdropStyle = useAnimatedStyle(() => ({ opacity: 1 - offset.get() / width }));

    useEffect(() => {
        if (open) {
            offset.set(0);
        }
    }, [open, offset]);

    useEffect(() => {
        if (!open) {
            return;
        }
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            onBack();
            return true;
        });
        return () => subscription.remove();
    }, [open, onBack]);

    return (
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
            {open && (
                <Animated.View
                    key="backdrop"
                    entering={FadeIn.duration(DURATION)}
                    exiting={FadeOut.duration(DURATION)}
                    style={StyleSheet.absoluteFill}
                >
                    <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Fechar ${label.toLowerCase()}`}
                            onPress={onClose}
                            style={[StyleSheet.absoluteFill, { backgroundColor: colors.shadow }]}
                        />
                    </Animated.View>
                </Animated.View>
            )}
            {open && (
                <Animated.View
                    key="panel"
                    entering={SlideInRight.duration(DURATION)}
                    exiting={SlideOutRight.duration(DURATION)}
                    accessibilityViewIsModal
                    accessibilityLabel={label}
                    onAccessibilityEscape={onClose}
                    style={[styles.panel, { width }]}
                >
                    <GestureHandlerRootView style={styles.fill}>
                        <GestureDetector gesture={swipe}>
                            <Animated.View
                                style={[
                                    styles.content,
                                    { backgroundColor: colors.background },
                                    panelStyle,
                                ]}
                            >
                                {children}
                            </Animated.View>
                        </GestureDetector>
                    </GestureHandlerRootView>
                </Animated.View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    panel: {
        position: "absolute",
        top: 0,
        bottom: 0,
        right: 0,
    },
    fill: {
        flex: 1,
    },
    content: {
        flex: 1,
        borderTopLeftRadius: 24,
        borderBottomLeftRadius: 24,
        overflow: "hidden",
    },
});
