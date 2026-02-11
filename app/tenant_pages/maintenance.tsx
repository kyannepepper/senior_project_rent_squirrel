import MaintenanceRequestCard from "@/components/MaintenanceRequestCard";
import PageHeader from "@/components/PageHeader";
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
import { useAuth } from "../../context/AuthContext";
import { MaintenanceRequest, Tenant } from "../../types/models";


export default function TenantMaintenanceScreen() {
  const { currentUser } = useAuth();
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tenantId, setTenantId] = useState<string>("");

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setIsLoading(true);
      // Get tenant ID from current user
      const tenantsRaw = await AsyncStorage.getItem("@tenants");
      if (tenantsRaw && currentUser?.userId) {
        const tenants: Tenant[] = JSON.parse(tenantsRaw);
        const currentTenant = tenants.find(t => t.email === currentUser.email);
        if (currentTenant) {
          setTenantId(currentTenant.tenantId);
          
          // Load maintenance requests for this tenant
          const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
          if (requestsRaw) {
            const allRequests: MaintenanceRequest[] = JSON.parse(requestsRaw);
            const tenantRequests = allRequests.filter(
              r => r.tenantId === currentTenant.tenantId
            );
            setMaintenanceRequests(tenantRequests);
          }
        }
      }
    } catch (error) {
      console.error("Error loading maintenance requests:", error);
    } finally {
      setIsLoading(false);
    }
  };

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
        <View style={styles.content}>
          <Pressable
            style={styles.addButton}
            onPress={() =>
              router.push({
                pathname: "/tenant_pages/maintenance_details",
                params: { tenantId },
              })
            }
          >
            <Text style={styles.addButtonText}>+ New Maintenance Request</Text>
          </Pressable>

          {isLoading ? (
            <Text style={styles.loadingText}>Loading requests...</Text>
          ) : maintenanceRequests.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Image 
                style={{height: 40, width: 40, marginBottom: 20}} 
                source={require('../../assets/images/wrench.png')} 
              />
              <Text style={styles.emptyTitle}>No Maintenance Requests</Text>
              <Text style={styles.emptyText}>
                You haven't submitted any maintenance requests yet.
              </Text>
            </View>
          ) : (
            <View style={styles.requestsList}>
              {maintenanceRequests.map((request) => (
                <MaintenanceRequestCard
                  key={request.id}
                  request={request}
                  propertyName=""
                  tenantName=""
                  onPress={() =>
                    router.push({
                      pathname: "/tenant_pages/maintenance_details",
                      params: {
                        requestId: request.id,
                        tenantId: request.tenantId,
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
  content: {
    padding: 20,
  },
  addButton: {
    backgroundColor: '#25979dff',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 5,
    alignItems: "center",
    marginBottom: 20,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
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
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },
  requestsList: {
    gap: 12,
  },
});