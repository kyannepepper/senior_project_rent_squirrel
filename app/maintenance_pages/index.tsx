import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { MaintenanceWorker } from "../../types/models";

export default function MaintenanceWorkerIndexScreen() {
  const { currentUser } = useAuth();
  const [worker, setWorker] = useState<MaintenanceWorker | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadWorker();
    }, [])
  );

  const loadWorker = async () => {
    try {
      const workersRaw = await AsyncStorage.getItem("@maintenance_workers");
      if (workersRaw && currentUser?.userId) {
        const workers: MaintenanceWorker[] = JSON.parse(workersRaw);
        const current = workers.find(w => w.maintenanceId === currentUser.userId);
        setWorker(current || null);
      }
    } catch (error) {
      console.error("Error loading worker:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back</Text>
        <Text style={styles.name}>{worker?.name || "Maintenance Worker"}</Text>
      </View>
      <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menu</Text>

          {/* Maintenance Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/maintenance_pages/maintenance")}
          >
            <View>
              <Image style={styles.menuImages} source={require('../../assets/images/wrench.png')} />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>My Maintenance Tasks</Text>
              <Text style={styles.buttonDescription}>
                View and complete assigned maintenance requests
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>

          {/* Settings Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/maintenance_pages/maintenance_settings")}
          >
             <View>
                <Image style={styles.menuImages} source={require('../../assets/images/gear.png')} />
              </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>Settings</Text>
              <Text style={styles.buttonDescription}>
                Manage your account settings
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        </View>
      </View>

    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f2f4",
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 32,
    backgroundColor: "#fff",
  },
  greeting: {
    fontSize: 16,
    color: "#6b7280",
    fontWeight: "500",
  },
  name: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginTop: 4,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6b7280",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  menuButton: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  buttonIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    fontSize: 24,
  },
  buttonContent: {
    flex: 1,
  },
  buttonTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  buttonDescription: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  arrow: {
    fontSize: 24,
    color: "#d1d5db",
  },
  footer: {
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  menuImages: {
    height: 30,
    width: 30,
  },
});
