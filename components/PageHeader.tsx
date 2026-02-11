import React from "react";
import { StyleSheet, Text, View } from "react-native";
import BackButton from "./BackButton";

interface PageHeaderProps {
  title?: string;
  showBackButton?: boolean;
  rightElement?: React.ReactNode;
  color?: string;
}

export default function PageHeader({
  title,
  showBackButton = true,
  rightElement,
  color,
}: PageHeaderProps) {
  return (
    <View style={styles.header}>
      {showBackButton && <BackButton />}
      <Text style={[styles.title, !showBackButton && styles.titleCentered]}>
        {title}
      </Text>
      {rightElement && <View style={styles.rightElement}>{rightElement}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#25979dff',
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f1f1f1ff",
    flex: 1,
    paddingLeft: 20,
    width: '100%',
    textAlign: "center",
    marginRight: 77,
  },
  // #6D46C9
  titleCentered: {
    textAlign: "center",
  },
  rightElement: {
    marginLeft: "auto",
  },
});
