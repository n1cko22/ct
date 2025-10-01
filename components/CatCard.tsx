import React, { memo, useEffect, useMemo, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { Breed } from '../types/Breed';
import { ImageMemoryCache } from '../utils/imageCache';

const CatCardBase: React.FC<{ item: Breed }> = ({ item }) => {
  const uri = item.image?.url;
  const initiallyLoaded = ImageMemoryCache.has(uri);
  const [loaded, setLoaded] = useState(initiallyLoaded);
  const opacity = useMemo(() => new Animated.Value(initiallyLoaded ? 1 : 0), [initiallyLoaded]);

  useEffect(() => {
    // If we’ve seen this URL before, skip any fade and show instantly
    if (ImageMemoryCache.has(uri)) {
      setLoaded(true);
      opacity.setValue(1);
    } else {
      setLoaded(false);
      opacity.setValue(0);
    }
  }, [uri]);

  const onLoad = () => {
    setLoaded(true);
    ImageMemoryCache.add(uri);
    Animated.timing(opacity, { toValue: 1, duration: 100, useNativeDriver: true }).start();
  };

  return (
    <View style={styles.card}>
      {uri ? (
        <View>
          {!loaded && <View style={[styles.image, styles.placeholder]} />}
          <Animated.Image
            source={{ uri /* , cache: 'force-cache' */ }}
            style={[styles.image, { opacity }]}
            resizeMode="cover"
            onLoad={onLoad}
            onError={() => setLoaded(true)}
            fadeDuration={0}
          />
        </View>
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>Loading…</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        {!!item.origin && <Text style={styles.meta}>{item.origin}</Text>}
        {!!item.affection_level && (
          <View style={{ position: 'absolute', right: 12, top: 12 }}>
            <Text style={styles.badge}>{item.affection_level}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

function areEqual(prev: { item: Breed }, next: { item: Breed }) {
  return prev.item.id === next.item.id && prev.item.image?.id === next.item.image?.id;
}
export const CatCard = memo(CatCardBase, areEqual);

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden',
          shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  image: { width: '100%', height: 380 },
  placeholder: { backgroundColor: '#eee', position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  placeholderText: { color: '#999' },
  info: { padding: 12, minHeight: 56, justifyContent: 'center' },
  name: { fontSize: 18, fontWeight: '600' },
  meta: { color: '#777', marginTop: 4 },
  badge: { backgroundColor: '#111', color: '#fff', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
});