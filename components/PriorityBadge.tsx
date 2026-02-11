import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { capitalizePriority, getPriorityColor } from "../utils/styleHelpers";

interface PriorityBadgeProps {
  priority: string;
  size?: "small" | "medium" | "large";
}

export default function PriorityBadge({ priority, size = "medium" }: PriorityBadgeProps) {
  const sizeStyles = {
    small: { paddingVertical: 4, paddingHorizontal: 8, fontSize: 11 },
    medium: { paddingVertical: 6, paddingHorizontal: 12, fontSize: 12 },
    large: { paddingVertical: 8, paddingHorizontal: 16, fontSize: 14 },
  };

  const style = sizeStyles[size];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: getPriorityColor(priority),
          paddingVertical: style.paddingVertical,
          paddingHorizontal: style.paddingHorizontal,
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: style.fontSize }]}>
        {capitalizePriority(priority)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  text: {
    color: "#fff",
    fontWeight: "600",
  },
});
