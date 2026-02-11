import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import MaintenanceRequestCard from "../../components/MaintenanceRequestCard";
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { MaintenanceRequest, Property, Tenant } from "../../types/models";


export default function LandlordMaintenanceScreen() {
  const { currentUser } = useAuth();
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([]);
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
      
      // Load all maintenance requests
      const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
      const allRequests: MaintenanceRequest[] = requestsRaw ? JSON.parse(requestsRaw) : [];

      // Load properties to filter by landlord
      const propertiesRaw = await AsyncStorage.getItem("@properties");
      const properties: Property[] = propertiesRaw ? JSON.parse(propertiesRaw) : [];
      const landlordProperties = properties.filter(p => p.landlordId === currentUser?.userId);
      
      // Load tenants to get tenant names
      const tenantsRaw = await AsyncStorage.getItem("@tenants");
      const tenants: Tenant[] = tenantsRaw ? JSON.parse(tenantsRaw) : [];

      // Filter requests for landlord's properties
      const landlordRequests = allRequests.filter(r =>
        landlordProperties.some(p => p.propertyId === r.propertyId)
      );

      setMaintenanceRequests(landlordRequests);

      // Build property map for quick lookup
      const map: Record<string, { name: string; tenantName: string }> = {};
      landlordProperties.forEach(prop => {
        const tenant = tenants.find(t => t.tenantId === prop.tenantId);
        map[prop.propertyId] = {
          name: prop.name,
          tenantName: tenant?.name || "Unknown",
        };
      });
      setPropertyMap(map);
    } catch (error) {
      console.error("Error loading maintenance requests:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getFilteredRequests = () => {
    if (activeTab === 'incomplete') {
      return maintenanceRequests.filter(r => r.status !== 'completed' && r.status !== 'cancelled');
    } else {
      return maintenanceRequests.filter(r => r.status === 'completed' || r.status === 'cancelled');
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
              <Image 
                style={{height: 40, width: 40, marginBottom: 20}} 
                source={require('../../assets/images/wrench.png')} 
              />
              <Text style={styles.emptyTitle}>
                No {activeTab === 'incomplete' ? 'Incomplete' : 'Complete'} Requests
              </Text>
              <Text style={styles.emptyText}>
                {activeTab === 'incomplete'
                  ? 'No incomplete maintenance requests for your properties.'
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
    paddingBottom: 30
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