import { PillToggle } from "@/components/PillToggle";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { fetchBreedsBasic, fetchImage, vote as sendVote } from "../api/catApi";
import { CatCard } from "../components/CatCard";
import Deck, { DeckHandle } from "../components/Deck";
import type { Breed } from "../types/Breed";

const BreedCard: React.FC<{ item: Breed }> = ({ item }) => (
  <CatCard item={item} />
);

export default function DiscoverScreen() {
  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [loading, setLoading] = useState(true);
  const [isStar, setIsStar] = useState(false);
  const deckRef = useRef<DeckHandle>(null);
  const loadingIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      try {
        const list = await fetchBreedsBasic(40);
        setBreeds(list);
        ensureImageForIndex(0);
        ensureImageForIndex(1);
        ensureImageForIndex(2);
      } finally {
        setLoading(false);
      }
    })();
  }, []);
  const ensureImageForIndex = useCallback((idx: number) => {
    setBreeds((prev) => {
      const b = prev[idx];
      if (!b || b.image || !b.reference_image_id) return prev;
      const image_id = b.reference_image_id;
      if (loadingIds.current.has(image_id)) return prev;
      loadingIds.current.add(image_id);
      (async () => {
        try {
          const img = await fetchImage(image_id);
          Image.prefetch(img.url);
          setBreeds((cur) =>
            cur.map((it) =>
              it.id === b.id
                ? {
                    ...it,
                    image: {
                      id: img.id,
                      url: img.url,
                      width: img.width,
                      height: img.height,
                    },
                  }
                : it
            )
          );
        } finally {
          loadingIds.current.delete(image_id);
        }
      })();
      return prev;
    });
  }, []);

  const onRight = async (b: Breed, nextIndex?: number) => {
    if (!b.image && b.reference_image_id) {
      try {
        const img = await fetchImage(b.reference_image_id);
        Image.prefetch(img.url);
        b = {
          ...b,
          image: {
            id: img.id,
            url: img.url,
            width: img.width,
            height: img.height,
          },
        };
        setBreeds((cur) => cur.map((it) => (it.id === b.id ? b : it)));
      } catch {}
    }
    if (b.image) {
      try {
        await sendVote(b.image.id, 1);
      } catch {}
    }
    if (typeof nextIndex === "number") {
      ensureImageForIndex(nextIndex);
      ensureImageForIndex(nextIndex + 1);
    }
  };

  const onLeft = async (b: Breed, nextIndex?: number) => {
    if (!b.image && b.reference_image_id) {
      try {
        const img = await fetchImage(b.reference_image_id);
        Image.prefetch(img.url);
        b = {
          ...b,
          image: {
            id: img.id,
            url: img.url,
            width: img.width,
            height: img.height,
          },
        };
        setBreeds((cur) => cur.map((it) => (it.id === b.id ? b : it)));
      } catch {}
    }
    if (b.image) {
      try {
        await sendVote(b.image.id, -1);
      } catch {}
    }
    if (typeof nextIndex === "number") {
      ensureImageForIndex(nextIndex);
      ensureImageForIndex(nextIndex + 1);
    }
  };

  if (loading)
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flex: 1, justifyContent: "center" }}>
      <View style={styles.row}>
        <PillToggle value={isStar} onChange={setIsStar} />
      </View>
        <Deck
          ref={deckRef}
          data={breeds}
          CardComponent={BreedCard}
          renderNoMoreCards={() => (
            <View style={styles.center}>
              <Text style={{ fontSize: 18 }}>
                No more cats. Come back later 🐾
              </Text>
            </View>
          )}
          onWillSwipe={(_, cur, next) => {
            ensureImageForIndex(next);
            ensureImageForIndex(next + 1);
          }}
          onSwipeRight={(b, next) => onRight(b as Breed, next)}
          onSwipeLeft={(b, next) => onLeft(b as Breed, next)}
          keyExtractor={(b) => (b as Breed).id}
        />
      </View>
      <View style={styles.actions}>
        <Pressable
          onPress={() => deckRef.current?.swipeLeft()}
          style={[styles.actionBtn]}
        >
          <Text style={styles.actionText}>×</Text>
        </Pressable>
        <Pressable
          onPress={() => deckRef.current?.swipeRight()}
          style={[styles.actionBtn]}
        >
          <Text style={styles.actionText}>❤</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f6fb", paddingHorizontal: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  actions: {
    flexDirection: "row",
    alignSelf: "center",
    paddingVertical: 24,
    marginBottom: 134,
  },
  row: { alignItems: "center", gap: 12, marginBottom: 32 },
  actionBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    marginHorizontal: 24,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  actionText: { fontSize: 24 },
});