import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import React from "react";
import { Animated, Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACTIVE = "#E95A7A";
const INACTIVE = "#3d3b3b";

export function PillTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 14);

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: "flex-end" }]}>
      <View style={[styles.pill, { marginBottom: bottom }]}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          // simple animation on focus
          const scale = React.useRef(new Animated.Value(isFocused ? 1.05 : 1)).current;
          React.useEffect(() => {
            Animated.spring(scale, {
              toValue: isFocused ? 1.05 : 1,
              useNativeDriver: true,
              friction: 6,
            }).start();
          }, [isFocused]);

          const Icon = () => {
            if (route.name === "index") {
              return <MaterialCommunityIcons name="paw" size={18} color={isFocused ? ACTIVE : INACTIVE} />;
            }
            if (route.name === "chats") {
              return (
                <Ionicons
                  name={isFocused ? "chatbubble" : "chatbubble-outline"}
                  size={18}
                  color={isFocused ? ACTIVE : INACTIVE}
                />
              );
            }
            return (
              <Ionicons
                name={isFocused ? "person" : "person-outline"}
                size={18}
                color={isFocused ? ACTIVE : INACTIVE}
              />
            );
          };

          return (
            <TouchableOpacity key={route.key} onPress={onPress} style={styles.tabBtn} activeOpacity={0.85}>
              <Animated.View style={{ transform: [{ scale }] }}>
                <Icon />
              </Animated.View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    height: 44,
    width: 156,
    paddingHorizontal: 25,
    backgroundColor: "white",
    justifyContent: "space-between",
    borderRadius: 999,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.10,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 12 },
      },
      android: {
        elevation: 12,
      },
    }),
  },
  tabBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
});