import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";

type PillToggleProps = {
  /** false = left (flame), true = right (star) */
  value: boolean;
  onChange?: (next: boolean) => void;
  width?: number;      // overall pill width
  height?: number;     // overall pill height
  thumbAspect?: number; // thumb width = height * thumbAspect (>=1 makes it oval)
};

const ACTIVE_PINK = "#ff4b6e";
const INACTIVE_GRAY = "#bfc3c8";
const TRACK_BG = "#e9ebee";
const THUMB_BG = "#ffffff";

export function PillToggle({
  value,
  onChange,
  width = 84,
  height = 36,
  thumbAspect = 1.35, // <-- makes the thumb oval
}: PillToggleProps) {
  const padding = 4;

  const thumbH = height - padding * 2;
  const thumbW = Math.max(thumbH, Math.round(thumbH * thumbAspect)); // ensure >= height
  const travel = Math.max(0, width - padding * 2 - thumbW);

  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: value ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 90,
    }).start();
  }, [value]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, travel],
  });

  const handlePress = () => onChange?.(!value);
  const activeIconName = value ? "star" : "flame";

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={[
        styles.track,
        { width, height, padding, borderRadius: height / 2, backgroundColor: TRACK_BG },
      ]}
    >
      {/* faint background icons on the track */}
      <View style={[styles.iconContainer, { left: padding, width: thumbW, height: thumbH }]}>
        <Ionicons name="flame" size={16} color={INACTIVE_GRAY} style={{ opacity: 0.5 }} />
      </View>
      <View style={[styles.iconContainer, { right: padding, width: thumbW, height: thumbH }]}>
        <Ionicons name="star" size={16} color={INACTIVE_GRAY} style={{ opacity: 0.5 }} />
      </View>

      <Animated.View
        style={[
          styles.thumb,
          {
            width: thumbW,
            height: thumbH,
            borderRadius: thumbH / 2,
            backgroundColor: THUMB_BG,
            transform: [{ translateX }],
          },
        ]}
        pointerEvents="none"
      >
        <View style={styles.thumbCenter}>
          <Ionicons name={activeIconName as any} size={18} color={ACTIVE_PINK} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    justifyContent: "center",
  },
  thumb: {
    position: "absolute",
    left: 4,
    top: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.06)", // subtle outline like the mock
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  thumbCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
});