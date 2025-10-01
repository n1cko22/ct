import React from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <Text style={{ fontSize: 64, color: "#c9c9cf" }}>04</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f6fb" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
