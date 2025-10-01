import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, PanResponder, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');
const SWIPE_THRESHOLD = 0.25 * width;
const SWIPE_OUT_DURATION = 220;

export type DeckHandle = { swipeLeft: () => void; swipeRight: () => void };

export type DeckProps<T> = {
data: T[];
CardComponent: React.ComponentType<{ item: T }>;
renderNoMoreCards?: () => React.ReactNode;
onSwipeRight?: (item: T, nextIndex: number) => void;
onSwipeLeft?: (item: T, nextIndex: number) => void;
onWillSwipe?: (direction: 'right' | 'left', currentIndex: number, nextIndex: number) => void;
keyExtractor?: (item: T, index: number) => string;
};

function DeckInner<T>({ data, CardComponent, renderNoMoreCards, onSwipeRight, onSwipeLeft, onWillSwipe, keyExtractor }: DeckProps<T>, ref: React.Ref<DeckHandle>) {
const [index, setIndex] = useState(0);
const indexRef = useRef(0);
const position = useRef(new Animated.ValueXY()).current;
const isAnimating = useRef(false);

useEffect(() => { indexRef.current = index; }, [index]);

const panResponder = useMemo(
() =>
PanResponder.create({
onStartShouldSetPanResponder: () => true,
onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 5 || Math.abs(g.dy) > 5,
onPanResponderMove: Animated.event([null, { dx: position.x, dy: position.y }], { useNativeDriver: false }),
onPanResponderRelease: (_, g) => {
if (isAnimating.current) return;
if (g.dx > SWIPE_THRESHOLD) return forceSwipe('right');
if (g.dx < -SWIPE_THRESHOLD) return forceSwipe('left');
resetPosition();
},
onPanResponderTerminate: () => { resetPosition(); },
}),
[]
);
const prevLen = useRef(data.length);
useEffect(() => {
if (data.length !== prevLen.current && index >= data.length) {
setIndex(0);
indexRef.current = 0;
}
prevLen.current = data.length;
}, [data.length]);

const resetPosition = () => {
position.stopAnimation();
Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
};

const forceSwipe = (direction: 'right' | 'left') => {
if (isAnimating.current) return;
isAnimating.current = true;

const curIndex = indexRef.current;
const item = data[curIndex];
const nextIndex = curIndex + 1;

onWillSwipe?.(direction, curIndex, nextIndex);

const x = direction === 'right' ? width : -width;
Animated.timing(position, { toValue: { x, y: 0 }, duration: SWIPE_OUT_DURATION, useNativeDriver: true }).start(() => {
if (item !== undefined) {
direction === 'right' ? onSwipeRight?.(item, nextIndex) : onSwipeLeft?.(item, nextIndex);
}
position.setValue({ x: 0, y: 0 });
setIndex(nextIndex);
indexRef.current = nextIndex;
isAnimating.current = false;
});
};
useImperativeHandle(ref, () => ({
swipeLeft: () => forceSwipe('left'),
swipeRight: () => forceSwipe('right'),
}));

const getCardStyle = () => {
const rotate = position.x.interpolate({ inputRange: [-width * 1.5, 0, width * 1.5], outputRange: ['-45deg', '0deg', '45deg'] });
return { transform: [...position.getTranslateTransform(), { rotate }] };
};

const likeOpacity = position.x.interpolate({ inputRange: [0, width * 0.6], outputRange: [0, 1], extrapolate: 'clamp' });
const nopeOpacity = position.x.interpolate({ inputRange: [-width * 0.6, 0], outputRange: [1, 0], extrapolate: 'clamp' });

const renderCards = () => {
if (index >= data.length) return renderNoMoreCards ? renderNoMoreCards() : null;

return data
.map((item, i) => {
if (i < index) return null;
const k = keyExtractor ? keyExtractor(item, i) : String(i);
if (i === index) {
return (
<Animated.View
key={k}
style={[styles.cardTop, getCardStyle(), { zIndex: 2 }]}
{...panResponder.panHandlers}
pointerEvents="auto"
renderToHardwareTextureAndroid
shouldRasterizeIOS
>
<CardComponent item={item} />
<Animated.View style={[styles.stamp, styles.like, { opacity: likeOpacity }]}>
<Text style={styles.stampText}>LIKE</Text>
</Animated.View>
<Animated.View style={[styles.stamp, styles.nope, { opacity: nopeOpacity }]}>
<Text style={styles.stampText}>NOPE</Text>
</Animated.View>
</Animated.View>
);
}
const offset = 8 * (i - index);
const scale = 1 - Math.min(0.04 * (i - index), 0.12);
return (
<Animated.View
key={k}
style={[styles.cardStack, { top: offset, transform: [{ scale }], zIndex: 1 }]}
pointerEvents="none"
>
<CardComponent item={item} />
</Animated.View>
);
})
.reverse();
};

return <View style={{ flex: 1 }}>{renderCards()}</View>;
}
const styles = StyleSheet.create({
cardTop: { position: 'absolute', left: 0, right: 0 },
cardStack: { position: 'absolute', left: 0, right: 0 },
stamp: { position: 'absolute', top: 16, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
like: { right: 16, backgroundColor: '#e8fff1' },
nope: { left: 16, backgroundColor: '#ffe8e8' },
stampText: { fontWeight: '700', letterSpacing: 1 },
});

const Deck = forwardRef(DeckInner) as <T>(p: DeckProps<T> & { ref?: React.Ref<DeckHandle> }) => React.ReactElement;
export default Deck;
