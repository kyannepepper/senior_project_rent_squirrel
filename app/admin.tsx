import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function AdminScreen() {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDeleteAll = async () => {
    Alert.alert(
      "Delete all app data",
      "This will permanently remove all stored data (users, landlords, tenants, properties, maintenance requests, applications, leases). This cannot be undone. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete All",
          style: "destructive",
          onPress: async () => {
            setIsProcessing(true);
            try {
              const keys = [
                "@users",
                "@landlords",
                "@tenants",
                "@properties",
                "@maintenance_workers",
                "@maintenanceRequests",
                "@applications",
                "@leases",
              ];

              // Remove the known keys
              await AsyncStorage.multiRemove(keys);

              // Also clear any other stored keys as a safety (optional)
              // await AsyncStorage.clear(); // disabled by default

              Alert.alert("Success", "All app data has been deleted.", [
                { text: "OK", onPress: () => router.replace("/") },
              ]);
            } catch (error) {
              console.error("Error deleting data:", error);
              Alert.alert("Error", "Failed to delete app data");
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Admin</Text>
      <Text style={styles.warningTitle}>Danger zone</Text>
      <Text style={styles.warningText}>
        Use this screen only for development or testing. Deleting all data will remove users, landlords, tenants, properties, maintenance workers, maintenance requests, applications, and leases.
      </Text>

      <View style={styles.buttonArea}>
        <Pressable
          style={[styles.deleteButton, isProcessing && styles.deleteButtonDisabled]}
          onPress={handleDeleteAll}
          disabled={isProcessing}
        >
          <Text style={styles.deleteButtonText}>{isProcessing ? "Deleting..." : "Delete All Data"}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginTop: 60,
    marginBottom: 12,
  },
  warningTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ef4444",
    marginTop: 8,
  },
  warningText: {
    fontSize: 14,
    color: "#374151",
    marginTop: 8,
    lineHeight: 20,
  },
  buttonArea: {
    marginTop: 32,
  },
  deleteButton: {
    backgroundColor: "#ef4444",
    paddingVertical: 14,
    borderRadius: 5,
    alignItems: "center",
  },
  deleteButtonDisabled: {
    opacity: 0.6,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
