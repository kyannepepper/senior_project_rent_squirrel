import PageHeader from "@/components/PageHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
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
import { MaintenanceWorker, Tenant } from "../../types/models";
type TabType = "tenants" | "workers";


export default function LandlordContactsScreen() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("tenants");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [maintenanceWorkers, setMaintenanceWorkers] = useState<MaintenanceWorker[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setIsLoading(true);

      // Load landlord's tenants
      const landlordsRaw = await AsyncStorage.getItem("@landlords");
      if (landlordsRaw && currentUser?.userId) {
        const landlords = JSON.parse(landlordsRaw);
        const currentLandlord = landlords.find(
          (l: any) => l.landlordId === currentUser.userId
        );

        if (currentLandlord && currentLandlord.tenants) {
          setTenants(currentLandlord.tenants);
        }

        if (currentLandlord && currentLandlord.maintenanceWorkers) {
          setMaintenanceWorkers(currentLandlord.maintenanceWorkers);
        }
      }
    } catch (error) {
      console.error("Error loading contacts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderTenantsList = () => {
    if (isLoading) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading tenants...</Text>
        </View>
      );
    }

    if (tenants.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Image style={{height: 40, width: 40, marginBottom: 20}} source={require('../../assets/images/contacts.png')} />
          <Text style={styles.emptyTitle}>No Tenants</Text>
          <Text style={styles.emptyText}>
            You don't have any tenants yet. Tenants will be added after you accept their application.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.contactsList}>
        {tenants.map((tenant) => (
          <View key={tenant.tenantId} style={styles.contactCard}>
            <View style={styles.contactHeader}>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{tenant.name}</Text>
                <Text style={styles.contactRole}>Tenant</Text>
              </View>
            </View>

            <View style={styles.contactDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Email</Text>
                <Text style={styles.detailValue}>{tenant.email}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Phone</Text>
                <Text style={styles.detailValue}>{tenant.number}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Tenant ID</Text>
                <Text style={styles.detailValue}>{tenant.tenantId}</Text>
              </View>

            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderWorkersList = () => {
    if (isLoading) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading maintenance workers...</Text>
        </View>
      );
    }

    if (maintenanceWorkers.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🔧</Text>
          <Text style={styles.emptyTitle}>No Maintenance Workers</Text>
          <Text style={styles.emptyText}>
            You don't have any maintenance workers assigned yet. To help a maintenance worker set up their account, go to settings to find your landlord ID and share that code with them.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.contactsList}>
        {maintenanceWorkers.map((worker) => (
          <View key={worker.maintenanceId} style={styles.contactCard}>
            <View style={styles.contactHeader}>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{worker.name}</Text>
                <Text style={styles.contactRole}>Maintenance Worker</Text>
              </View>
            </View>

            <View style={styles.contactDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Email</Text>
                <Text style={styles.detailValue}>{worker.email}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Phone</Text>
                <Text style={styles.detailValue}>{worker.number}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Worker ID</Text>
                <Text style={styles.detailValue}>{worker.maintenanceId}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Assigned Tasks</Text>
                <Text style={styles.detailValue}>
                  {worker.maintenanceRequestsAssignedTo?.length || 0}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <PageHeader title="Contacts" showBackButton={true} />


      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <Pressable
          style={[styles.tab, activeTab === "tenants" && styles.tabActive]}
          onPress={() => setActiveTab("tenants")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "tenants" && styles.tabTextActive,
            ]}
          >
            Tenants
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tab, activeTab === "workers" && styles.tabActive]}
          onPress={() => setActiveTab("workers")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "workers" && styles.tabTextActive,
            ]}
          >
            Maintenance Workers
          </Text>
        </Pressable>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === "tenants" ? renderTenantsList() : renderWorkersList()}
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
    paddingBottom: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: '#25979dff',
  },
  tabText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#9ca3af",
  },
  tabTextActive: {
    color: '#25979dff',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
  },
  contactsList: {
    gap: 12,
  },
  contactCard: {
    backgroundColor: "#fff",
    borderRadius: 5,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatar: {
    fontSize: 28,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  contactRole: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  contactDetails: {
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
    paddingTop: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f9fafb",
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6b7280",
  },
  detailValue: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
    flex: 1,
    textAlign: "right",
  },
});
