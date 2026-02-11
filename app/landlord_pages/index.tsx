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
import { Landlord } from "../../types/models";

export default function LandlordIndexScreen() {
  const { currentUser, logout } = useAuth();
  const [landlord, setLandlord] = useState<Landlord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingApplicationsCount, setPendingApplicationsCount] = useState<number>(0);

  useFocusEffect(
    useCallback(() => {
      loadLandlord();
    }, [])
  );

  const loadLandlord = async () => {
    try {
      const landlordsRaw = await AsyncStorage.getItem("@landlords");
      if (landlordsRaw && currentUser?.userId) {
        const landlords: Landlord[] = JSON.parse(landlordsRaw);
        const current = landlords.find(l => l.landlordId === currentUser.userId);
        setLandlord(current || null);
        // compute pending applications count for this landlord
        const propertiesRaw = await AsyncStorage.getItem("@properties");
        const properties = propertiesRaw ? JSON.parse(propertiesRaw) : [];
        const landlordPropertyIds = properties
          .filter((p: any) => p.landlordId === currentUser.userId)
          .map((p: any) => p.propertyId);

        const applicationsRaw = await AsyncStorage.getItem("@applications");
        const allApplications = applicationsRaw ? JSON.parse(applicationsRaw) : [];
        const pendingCount = allApplications.filter((app: any) =>
          landlordPropertyIds.includes(app.propertyId) && app.status === "pending"
        ).length;
        setPendingApplicationsCount(pendingCount);
      }
    } catch (error) {
      console.error("Error loading landlord:", error);
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back</Text>
        <Text style={styles.name}>{landlord?.name || "Landlord"}</Text>
      </View>
      <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menu</Text>


          {/* Contacts Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/landlord_pages/contacts")}
          >
            <View>
              <Image style={styles.menuImages} source={require('../../assets/images/contacts.png')} />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>Contacts</Text>
              <Text style={styles.buttonDescription}>
                View tenants and maintenance workers
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>

          {/* Applications Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/landlord_pages/applications_list")}
          >
            <View>
              <Image style={styles.menuImages} source={require('../../assets/images/application.png')} />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>Applications</Text>
              <Text style={styles.buttonDescription}>
                View applications for your properties
              </Text>
            </View>
            {pendingApplicationsCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{pendingApplicationsCount}</Text>
              </View>
            )}
            <Text style={styles.arrow}>›</Text>
          </Pressable>

          {/* Maintenance Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/landlord_pages/maintenance")}
          >
            <View>
              <Image style={styles.menuImages} source={require('../../assets/images/wrench.png')} />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>Maintenance</Text>
              <Text style={styles.buttonDescription}>
                Track and assign maintenance requests
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>

          {/* Properties Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/landlord_pages/properties")}
          >
            <View>
              <Image style={styles.menuImages} source={require('../../assets/images/town.png')} />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>Properties</Text>
              <Text style={styles.buttonDescription}>
                Manage your properties
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>


            {/* Settings Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/landlord_pages/landlord_settings")}
          >
            <View> 
              <Image style={styles.menuImages} source={require('../../assets/images/gear.png')} />
              {(!landlord?.payment_type || landlord?.payment_type.trim() === "") && (
                <View style={styles.actionRequiredBadge}>
                  <Text style={styles.actionRequiredText}>!</Text>
                </View>
              )}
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
    borderRadius: 5,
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
  actionRequiredBadge: {
    backgroundColor: "#f59e0b",
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    top: -6,
    right: -6,
    zIndex: 2,
  },
  actionRequiredText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  badge: {
    backgroundColor: "#ef4444",
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
    marginRight: 8,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  menuImages: {
    height: 30,
    width: 30,
  },
});
