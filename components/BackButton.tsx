import { router } from "expo-router"; // if you're using expo-router
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function BackButton() {
  return (
    <View>
      <Pressable onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.backButtonText}>← Back</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  backButton: {
    marginBottom: 0,
    marginLeft: 0,
  },
  backButtonText: {
    fontSize: 16,
    color: "#f3f3f3ff",
    fontWeight: "600",
  },
});
