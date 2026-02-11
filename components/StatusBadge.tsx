import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { capitalizeStatus, getStatusColor } from "../utils/styleHelpers";

interface StatusBadgeProps {
  status: string;
  size?: "small" | "medium" | "large";
}

export default function StatusBadge({ status, size = "medium" }: StatusBadgeProps) {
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
          backgroundColor: getStatusColor(status),
          paddingVertical: style.paddingVertical,
          paddingHorizontal: style.paddingHorizontal,
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: style.fontSize }]}>
        {capitalizeStatus(status)}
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
    textTransform: "capitalize",
  },
});
