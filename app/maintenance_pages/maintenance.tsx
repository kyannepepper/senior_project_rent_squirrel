import MaintenanceRequestCard from "@/components/MaintenanceRequestCard";
import PageHeader from "@/components/PageHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useAuth } from "../../context/AuthContext";
import { MaintenanceRequest, Property, Tenant } from "../../types/models";


export default function MaintenanceWorkerMaintenanceScreen() {
  const { currentUser } = useAuth();
  const [assignedRequests, setAssignedRequests] = useState<MaintenanceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [propertyMap, setPropertyMap] = useState<Record<string, { name: string; tenantName: string }>>({});
  const [activeTab, setActiveTab] = useState<'incomplete' | 'complete'>('incomplete');

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setIsLoading(true);

      // Get current maintenance worker
      const workersRaw = await AsyncStorage.getItem("@maintenance_workers");
      if (workersRaw && currentUser?.userId) {
        const workers = JSON.parse(workersRaw);
        const currentWorker = workers.find((w: any) => w.maintenanceId === currentUser.userId);

        if (currentWorker && currentWorker.maintenanceRequestsAssignedTo) {
          setAssignedRequests(currentWorker.maintenanceRequestsAssignedTo);

          // Load properties and tenants for mapping
          const propertiesRaw = await AsyncStorage.getItem("@properties");
          const properties: Property[] = propertiesRaw ? JSON.parse(propertiesRaw) : [];

          const tenantsRaw = await AsyncStorage.getItem("@tenants");
          const tenants: Tenant[] = tenantsRaw ? JSON.parse(tenantsRaw) : [];

          // Build property map
          const map: Record<string, { name: string; tenantName: string }> = {};
          currentWorker.maintenanceRequestsAssignedTo.forEach((request: MaintenanceRequest) => {
            const property = properties.find(p => p.propertyId === request.propertyId);
            const tenant = tenants.find(t => t.tenantId === request.tenantId);
            if (property) {
              map[request.propertyId] = {
                name: property.name,
                tenantName: tenant?.name || "Unknown",
              };
            }
          });
          setPropertyMap(map);
        }
      }
    } catch (error) {
      console.error("Error loading assigned maintenance requests:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getFilteredRequests = () => {
    if (activeTab === 'incomplete') {
      return assignedRequests.filter(r => r.status !== 'completed' && r.status !== 'cancelled');
    } else {
      return assignedRequests.filter(r => r.status === 'completed' || r.status === 'cancelled');
    }
  };

  const filteredRequests = getFilteredRequests();

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
    
      <PageHeader title="Maintenance"/>
  
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: "#f1f2f4" }}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={150}
        enableOnAndroid={true}
      >
        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <Pressable
            style={[styles.tab, activeTab === 'incomplete' && styles.activeTab]}
            onPress={() => setActiveTab('incomplete')}
          >
            <Text style={[styles.tabText, activeTab === 'incomplete' && styles.activeTabText]}>
              Incomplete
            </Text>
            {activeTab === 'incomplete' && <View style={styles.tabUnderline} />}
          </Pressable>

          <Pressable
            style={[styles.tab, activeTab === 'complete' && styles.activeTab]}
            onPress={() => setActiveTab('complete')}
          >
            <Text style={[styles.tabText, activeTab === 'complete' && styles.activeTabText]}>
              Complete
            </Text>
            {activeTab === 'complete' && <View style={styles.tabUnderline} />}
          </Pressable>
        </View>

        <View style={styles.content}>
          {isLoading ? (
            <Text style={styles.loadingText}>Loading requests...</Text>
          ) : filteredRequests.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>✓</Text>
              <Text style={styles.emptyTitle}>
                No {activeTab === 'incomplete' ? 'Incomplete' : 'Complete'} Requests
              </Text>
              <Text style={styles.emptyText}>
                {activeTab === 'incomplete'
                  ? 'All caught up! No maintenance requests assigned to you at the moment.'
                  : 'No completed maintenance requests yet.'}
              </Text>
            </View>
          ) : (
            <View style={styles.requestsList}>
              {filteredRequests.map((request) => (
                <MaintenanceRequestCard
                  key={request.id}
                  request={request}
                  propertyName={propertyMap[request.propertyId]?.name || "Unknown Property"}
                  tenantName={propertyMap[request.propertyId]?.tenantName || "Unknown"}
                  onPress={() =>
                    router.push({
                      pathname: "/landlord_pages/maintenance_details",
                      params: {
                        requestId: request.id,
                      },
                    })
                  }
                />
              ))}
            </View>
          )}
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f1f2f4",
    paddingBottom: 30,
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
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: "#25979dff",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
  },
  activeTabText: {
    color: "#25979dff",
  },
  tabUnderline: {
    position: "absolute",
    bottom: 0,
    height: 2,
    backgroundColor: "#25979dff",
  },
  content: {
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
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
  requestsList: {
    gap: 12,
  },
});